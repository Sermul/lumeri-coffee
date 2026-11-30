<?php

namespace Tests\Feature\Customer;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use App\Services\MidtransService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MidtransWebhookTest extends TestCase
{
    use RefreshDatabase;

    private const TEST_SERVER_KEY = 'SB-Mid-server-test-key-for-phpunit';

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.midtrans.server_key' => self::TEST_SERVER_KEY,
            'services.midtrans.client_key' => 'SB-Mid-client-test-key-for-phpunit',
            'services.midtrans.is_production' => false,
        ]);
    }

    public function test_midtrans_service_generates_and_reuses_snap_token_without_network(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['price' => 150000.00, 'stock' => 10]);
        $order = Order::factory()->create([
            'user_id' => $user->id,
            'subtotal' => '300000.00',
            'shipping_cost' => '20000.00',
            'total' => '320000.00',
            'payment_method' => Order::PAYMENT_METHOD_MIDTRANS_SNAP,
        ]);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'price' => '150000.00',
            'quantity' => 2,
            'subtotal' => '300000.00',
        ]);

        $mockService = $this->getMockBuilder(MidtransService::class)
            ->onlyMethods(['requestSnapToken'])
            ->getMock();

        $mockService->expects($this->exactly(2))
            ->method('requestSnapToken')
            ->with($this->callback(function (array $payload) use ($order): bool {
                return ($payload['transaction_details']['order_id'] ?? null) === $order->order_number
                    && ($payload['transaction_details']['gross_amount'] ?? null) === 320000;
            }))
            ->willReturnOnConsecutiveCalls('snap-token-initial', 'snap-token-refreshed');

        // First call generates and saves snap_token
        $token1 = $mockService->getOrCreateSnapToken($order);
        $this->assertSame('snap-token-initial', $token1);
        $this->assertSame('snap-token-initial', $order->fresh()->snap_token);

        // Second call within 23h reuses cached token (requestSnapToken not called again)
        $token2 = $mockService->getOrCreateSnapToken($order->fresh());
        $this->assertSame('snap-token-initial', $token2);

        // Forced refresh (e.g. expired token) generates a new token
        $token3 = $mockService->getOrCreateSnapToken($order->fresh(), forceRefresh: true);
        $this->assertSame('snap-token-refreshed', $token3);
        $this->assertSame('snap-token-refreshed', $order->fresh()->snap_token);
    }

    public function test_webhook_rejects_invalid_signature(): void
    {
        $order = Order::factory()->create([
            'total' => '200000.00',
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'order_status' => Order::ORDER_STATUS_PENDING,
        ]);

        $response = $this->postJson(route('webhooks.midtrans'), [
            'order_id' => $order->order_number,
            'status_code' => '200',
            'gross_amount' => '200000.00',
            'signature_key' => 'invalid-signature',
            'transaction_status' => 'settlement',
            'transaction_id' => 'tx-invalid-sig',
        ]);

        $response->assertStatus(403);
        $this->assertSame(Order::PAYMENT_STATUS_PENDING, $order->fresh()->payment_status);
        $this->assertNull($order->fresh()->paid_at);
    }

    public function test_webhook_rejects_amount_mismatch(): void
    {
        $order = Order::factory()->create([
            'total' => '200000.00',
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
        ]);

        $payload = $this->signedWebhookPayload($order->order_number, '200', '1000.00', [
            'transaction_status' => 'settlement',
            'transaction_id' => 'tx-mismatch',
        ]);

        $this->postJson(route('webhooks.midtrans'), $payload)
            ->assertStatus(422);

        $this->assertSame(Order::PAYMENT_STATUS_PENDING, $order->fresh()->payment_status);
    }

    public function test_webhook_settlement_and_capture_mark_order_paid_idempotently(): void
    {
        $order = Order::factory()->create([
            'total' => '250000.00',
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'order_status' => Order::ORDER_STATUS_PENDING,
        ]);

        $settlementPayload = $this->signedWebhookPayload($order->order_number, '200', '250000.00', [
            'transaction_status' => 'settlement',
            'transaction_id' => 'tx-paid-001',
            'payment_type' => 'qris',
        ]);

        $this->postJson(route('webhooks.midtrans'), $settlementPayload)
            ->assertStatus(200);

        $order->refresh();
        $this->assertSame(Order::PAYMENT_STATUS_PAID, $order->payment_status);
        $this->assertSame('settlement', $order->midtrans_transaction_status);
        $this->assertSame('tx-paid-001', $order->midtrans_transaction_id);
        $this->assertSame('qris', $order->midtrans_payment_type);
        $this->assertNotNull($order->paid_at);
        $firstPaidAt = $order->paid_at->toIso8601String();

        // Duplicate settlement + stale pending webhook should be idempotent and never downgrade paid
        $this->postJson(route('webhooks.midtrans'), $settlementPayload)->assertStatus(200);

        $stalePending = $this->signedWebhookPayload($order->order_number, '201', '250000.00', [
            'transaction_status' => 'pending',
            'transaction_id' => 'tx-paid-001',
        ]);
        $this->postJson(route('webhooks.midtrans'), $stalePending)->assertStatus(200);

        $order->refresh();
        $this->assertSame(Order::PAYMENT_STATUS_PAID, $order->payment_status);
        $this->assertSame($firstPaidAt, $order->paid_at->toIso8601String());
    }

    public function test_webhook_pending_keeps_order_pending_without_restoring_stock(): void
    {
        $product = Product::factory()->create(['stock' => 5]);
        $order = Order::factory()->create([
            'total' => '150000.00',
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'order_status' => Order::ORDER_STATUS_PENDING,
        ]);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        $payload = $this->signedWebhookPayload($order->order_number, '201', '150000.00', [
            'transaction_status' => 'pending',
            'transaction_id' => 'tx-pending-001',
            'payment_type' => 'bank_transfer',
        ]);

        $this->postJson(route('webhooks.midtrans'), $payload)->assertStatus(200);

        $order->refresh();
        $this->assertSame(Order::PAYMENT_STATUS_PENDING, $order->payment_status);
        $this->assertSame(Order::ORDER_STATUS_PENDING, $order->order_status);
        $this->assertSame('pending', $order->midtrans_transaction_status);
        $this->assertNull($order->paid_at);
        $this->assertSame(5, $product->fresh()->stock);
    }

    public function test_webhook_expire_cancel_deny_cancels_order_and_restores_stock_once(): void
    {
        foreach (['expire', 'cancel', 'deny', 'failure'] as $status) {
            $product = Product::factory()->create(['stock' => 10]);
            $order = Order::factory()->create([
                'total' => '180000.00',
                'payment_status' => Order::PAYMENT_STATUS_PENDING,
                'order_status' => Order::ORDER_STATUS_PENDING,
            ]);
            OrderItem::factory()->create([
                'order_id' => $order->id,
                'product_id' => $product->id,
                'quantity' => 3,
            ]);

            $payload = $this->signedWebhookPayload($order->order_number, '202', '180000.00', [
                'transaction_status' => $status,
                'transaction_id' => "tx-{$status}-001",
                'payment_type' => 'bank_transfer',
            ]);

            $this->postJson(route('webhooks.midtrans'), $payload)->assertStatus(200);

            $order->refresh();
            $this->assertSame(Order::PAYMENT_STATUS_FAILED, $order->payment_status);
            $this->assertSame(Order::ORDER_STATUS_CANCELLED, $order->order_status);
            $this->assertSame($status, $order->midtrans_transaction_status);
            $this->assertSame(13, $product->fresh()->stock);

            // Duplicate notification must NOT restore stock a second time
            $this->postJson(route('webhooks.midtrans'), $payload)->assertStatus(200);
            $this->assertSame(13, $product->fresh()->stock);
        }
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function signedWebhookPayload(
        string $orderNumber,
        string $statusCode,
        string $grossAmount,
        array $overrides = []
    ): array {
        $signature = hash('sha512', $orderNumber.$statusCode.$grossAmount.self::TEST_SERVER_KEY);

        return array_merge([
            'order_id' => $orderNumber,
            'status_code' => $statusCode,
            'gross_amount' => $grossAmount,
            'signature_key' => $signature,
            'transaction_status' => 'settlement',
            'transaction_id' => 'tx-default',
            'payment_type' => 'bank_transfer',
        ], $overrides);
    }
}
