<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Carbon;
use Midtrans\Config as MidtransConfig;
use Midtrans\Snap;

class MidtransService
{
    public function __construct()
    {
        $this->configure();
    }

    /**
     * Configure the Midtrans SDK from Laravel services config.
     */
    public function configure(): void
    {
        MidtransConfig::$serverKey = (string) config('services.midtrans.server_key', '');
        MidtransConfig::$clientKey = (string) config('services.midtrans.client_key', '');
        MidtransConfig::$isProduction = (bool) config('services.midtrans.is_production', false);
        MidtransConfig::$isSanitized = (bool) config('services.midtrans.is_sanitized', true);
        MidtransConfig::$is3ds = (bool) config('services.midtrans.is_3ds', true);
    }

    /**
     * Create or reuse a Midtrans Snap token for the given order.
     * Should always be called AFTER the order database transaction has committed.
     */
    public function getOrCreateSnapToken(Order $order, bool $forceRefresh = false): string
    {
        if (! $forceRefresh && $this->hasValidCachedSnapToken($order)) {
            return (string) $order->snap_token;
        }

        $this->configure();

        $payload = $this->buildSnapPayload($order);
        $snapToken = $this->requestSnapToken($payload);

        $order->snap_token = $snapToken;
        $order->save();

        return $snapToken;
    }

    /**
     * Midtrans Snap tokens expire after 24 hours; treat tokens older than 23 hours as stale.
     */
    public function hasValidCachedSnapToken(Order $order): bool
    {
        if (empty($order->snap_token)) {
            return false;
        }

        if (in_array($order->payment_status, [Order::PAYMENT_STATUS_PAID, Order::PAYMENT_STATUS_REFUNDED], true)) {
            return false;
        }

        $referenceTime = $order->updated_at ?? $order->created_at;

        if (! $referenceTime instanceof Carbon) {
            return false;
        }

        return $referenceTime->gt(now()->subHours(23));
    }

    /**
     * Build the Midtrans Snap transaction payload strictly from database order records.
     *
     * @return array<string, mixed>
     */
    public function buildSnapPayload(Order $order): array
    {
        $order->loadMissing('items', 'user');

        $itemDetails = [];
        $itemsSum = 0;

        foreach ($order->items as $item) {
            $unitPrice = (int) round((float) $item->price);
            $quantity = (int) $item->quantity;
            $itemsSum += $unitPrice * $quantity;

            $itemDetails[] = [
                'id' => (string) ($item->product_id ?? $item->id),
                'price' => $unitPrice,
                'quantity' => $quantity,
                'name' => mb_substr((string) $item->product_name, 0, 50),
            ];
        }

        $shippingCost = (int) round((float) $order->shipping_cost);
        if ($shippingCost > 0) {
            $itemDetails[] = [
                'id' => 'SHIPPING',
                'price' => $shippingCost,
                'quantity' => 1,
                'name' => 'Shipping Cost',
            ];
            $itemsSum += $shippingCost;
        }

        $grossAmount = (int) round((float) $order->total);

        // Fallback if rounding/discount ever differs from sum of item_details
        if ($itemsSum !== $grossAmount) {
            $itemDetails = [[
                'id' => $order->order_number,
                'price' => $grossAmount,
                'quantity' => 1,
                'name' => mb_substr("LUMERI Order {$order->order_number}", 0, 50),
            ]];
        }

        return [
            'transaction_details' => [
                'order_id' => $order->order_number,
                'gross_amount' => $grossAmount,
            ],
            'item_details' => $itemDetails,
            'customer_details' => [
                'first_name' => $order->shipping_recipient_name,
                'email' => $order->user?->email ?? '',
                'phone' => $order->shipping_phone,
                'shipping_address' => [
                    'first_name' => $order->shipping_recipient_name,
                    'phone' => $order->shipping_phone,
                    'address' => $order->shipping_address,
                    'city' => $order->shipping_city,
                    'postal_code' => $order->shipping_postal_code,
                    'country_code' => 'IDN',
                ],
            ],
        ];
    }

    /**
     * Verify Midtrans webhook SHA-512 signature:
     * SHA512(order_id + status_code + gross_amount + ServerKey).
     */
    public function verifySignature(
        string $orderId,
        string $statusCode,
        string $grossAmount,
        string $signatureKey
    ): bool {
        $serverKey = (string) config('services.midtrans.server_key', '');

        if ($serverKey === '' || $signatureKey === '') {
            return false;
        }

        $expectedSignature = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

        return hash_equals($expectedSignature, $signatureKey);
    }

    /**
     * Ensure webhook gross_amount matches the order total stored in the database.
     */
    public function isAmountValid(Order $order, string|int|float $grossAmount): bool
    {
        if (! is_numeric($grossAmount)) {
            return false;
        }

        $expectedTotal = (int) round((float) $order->total);
        $receivedTotal = (int) round((float) $grossAmount);

        return $expectedTotal === $receivedTotal
            && abs((float) $order->total - (float) $grossAmount) < 0.01;
    }

    /**
     * Map Midtrans transaction_status & fraud_status into internal order/payment states.
     *
     * @return array{payment_status: string, should_cancel_order: bool}
     */
    public function mapTransactionStatus(string $transactionStatus, ?string $fraudStatus = null): array
    {
        return match ($transactionStatus) {
            'capture' => [
                'payment_status' => $fraudStatus === 'challenge'
                    ? Order::PAYMENT_STATUS_PENDING
                    : Order::PAYMENT_STATUS_PAID,
                'should_cancel_order' => false,
            ],
            'settlement' => [
                'payment_status' => Order::PAYMENT_STATUS_PAID,
                'should_cancel_order' => false,
            ],
            'pending' => [
                'payment_status' => Order::PAYMENT_STATUS_PENDING,
                'should_cancel_order' => false,
            ],
            'deny', 'cancel', 'expire', 'failure' => [
                'payment_status' => Order::PAYMENT_STATUS_FAILED,
                'should_cancel_order' => true,
            ],
            'refund', 'partial_refund' => [
                'payment_status' => Order::PAYMENT_STATUS_REFUNDED,
                'should_cancel_order' => false,
            ],
            default => [
                'payment_status' => Order::PAYMENT_STATUS_PENDING,
                'should_cancel_order' => false,
            ],
        };
    }

    /**
     * Call Midtrans Snap API to obtain a Snap token.
     * Extracted to a protected method for clean mocking in tests.
     *
     * @param  array<string, mixed>  $payload
     */
    protected function requestSnapToken(array $payload): string
    {
        return Snap::getSnapToken($payload);
    }
}
