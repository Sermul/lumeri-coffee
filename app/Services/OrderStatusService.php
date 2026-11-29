<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderStatusService
{
    /**
     * Allowed order_status transitions (excluding no-op self-transition).
     *
     * @var array<string, list<string>>
     */
    private const ORDER_TRANSITIONS = [
        Order::ORDER_STATUS_PENDING => [
            Order::ORDER_STATUS_PROCESSING,
            Order::ORDER_STATUS_CANCELLED,
        ],
        Order::ORDER_STATUS_PROCESSING => [
            Order::ORDER_STATUS_SHIPPED,
            Order::ORDER_STATUS_CANCELLED,
        ],
        Order::ORDER_STATUS_SHIPPED => [
            Order::ORDER_STATUS_COMPLETED,
        ],
        Order::ORDER_STATUS_COMPLETED => [],
        Order::ORDER_STATUS_CANCELLED => [],
    ];

    /**
     * Allowed payment_status transitions (excluding no-op self-transition).
     *
     * @var array<string, list<string>>
     */
    private const PAYMENT_TRANSITIONS = [
        Order::PAYMENT_STATUS_PENDING => [
            Order::PAYMENT_STATUS_PAID,
            Order::PAYMENT_STATUS_FAILED,
        ],
        Order::PAYMENT_STATUS_PAID => [
            Order::PAYMENT_STATUS_REFUNDED,
        ],
        Order::PAYMENT_STATUS_FAILED => [
            Order::PAYMENT_STATUS_PENDING,
            Order::PAYMENT_STATUS_PAID,
        ],
        Order::PAYMENT_STATUS_REFUNDED => [],
    ];

    /**
     * Update an order's order_status and/or payment_status atomically as an admin.
     * Restores product stock exactly once when transitioning into 'cancelled'.
     *
     * @throws ValidationException
     */
    public function updateStatus(Order $order, ?string $newOrderStatus, ?string $newPaymentStatus): Order
    {
        return DB::transaction(function () use ($order, $newOrderStatus, $newPaymentStatus): Order {
            $lockedOrder = Order::query()
                ->whereKey($order->id)
                ->lockForUpdate()
                ->firstOrFail();

            $currentOrderStatus = $lockedOrder->order_status;
            $currentPaymentStatus = $lockedOrder->payment_status;

            $targetOrderStatus = $newOrderStatus ?? $currentOrderStatus;
            $targetPaymentStatus = $newPaymentStatus ?? $currentPaymentStatus;

            $this->assertValidOrderTransition($currentOrderStatus, $targetOrderStatus);
            $this->assertValidPaymentTransition($currentPaymentStatus, $targetPaymentStatus);
            $this->assertCrossFieldConsistency($targetOrderStatus, $targetPaymentStatus, $currentPaymentStatus);

            $isCancellingNow = $currentOrderStatus !== Order::ORDER_STATUS_CANCELLED
                && $targetOrderStatus === Order::ORDER_STATUS_CANCELLED;

            if ($isCancellingNow) {
                $this->restoreStockForOrder($lockedOrder);
            }

            $lockedOrder->order_status = $targetOrderStatus;
            $lockedOrder->payment_status = $targetPaymentStatus;
            $lockedOrder->save();

            return $lockedOrder->load('items');
        });
    }

    /**
     * @throws ValidationException
     */
    private function assertValidOrderTransition(string $current, string $target): void
    {
        if ($current === $target) {
            return;
        }

        $allowed = self::ORDER_TRANSITIONS[$current] ?? [];

        if (! in_array($target, $allowed, true)) {
            throw ValidationException::withMessages([
                'order_status' => "Cannot transition order status from '{$current}' to '{$target}'.",
            ]);
        }
    }

    /**
     * @throws ValidationException
     */
    private function assertValidPaymentTransition(string $current, string $target): void
    {
        if ($current === $target) {
            return;
        }

        $allowed = self::PAYMENT_TRANSITIONS[$current] ?? [];

        if (! in_array($target, $allowed, true)) {
            throw ValidationException::withMessages([
                'payment_status' => "Cannot transition payment status from '{$current}' to '{$target}'.",
            ]);
        }
    }

    /**
     * @throws ValidationException
     */
    private function assertCrossFieldConsistency(
        string $targetOrderStatus,
        string $targetPaymentStatus,
        string $currentPaymentStatus
    ): void {
        $requiresPaid = [
            Order::ORDER_STATUS_PROCESSING,
            Order::ORDER_STATUS_SHIPPED,
            Order::ORDER_STATUS_COMPLETED,
        ];

        if (in_array($targetOrderStatus, $requiresPaid, true) && $targetPaymentStatus !== Order::PAYMENT_STATUS_PAID) {
            throw ValidationException::withMessages([
                'order_status' => "Order status cannot be '{$targetOrderStatus}' unless payment status is 'paid'.",
            ]);
        }

        if (
            $targetOrderStatus === Order::ORDER_STATUS_CANCELLED
            && $targetPaymentStatus === Order::PAYMENT_STATUS_PAID
            && $currentPaymentStatus !== Order::PAYMENT_STATUS_PAID
        ) {
            throw ValidationException::withMessages([
                'payment_status' => "Cancelled orders cannot be marked as 'paid'.",
            ]);
        }
    }

    /**
     * Restore product stock atomically in ascending product ID order.
     * Safely ignores order items whose product_id is null.
     */
    private function restoreStockForOrder(Order $order): void
    {
        $items = $order->items()
            ->whereNotNull('product_id')
            ->orderBy('product_id')
            ->get();

        $productIds = $items
            ->pluck('product_id')
            ->unique()
            ->sort()
            ->values();

        if ($productIds->isEmpty()) {
            return;
        }

        $products = Product::query()
            ->whereIn('id', $productIds)
            ->orderBy('id')
            ->lockForUpdate()
            ->get()
            ->keyBy('id');

        foreach ($items as $item) {
            /** @var Product|null $product */
            $product = $products->get($item->product_id);

            if ($product) {
                $product->increment('stock', $item->quantity);
            }
        }
    }
}
