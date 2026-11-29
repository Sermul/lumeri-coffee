<?php

namespace App\Services;

use App\Models\Address;
use App\Models\Cart;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutService
{
    /**
     * Execute an atomic checkout inside a PostgreSQL transaction.
     * Locks the user's cart and product rows in consistent order to prevent
     * double checkout and stock race conditions.
     *
     * @param  array{
     *     address_id?: int|null,
     *     recipient_name?: string|null,
     *     phone?: string|null,
     *     address?: string|null,
     *     city?: string|null,
     *     postal_code?: string|null,
     *     save_address?: bool|null,
     *     payment_method: string
     * }  $payload
     *
     * @throws ValidationException
     */
    public function checkout(User $user, array $payload): Order
    {
        return DB::transaction(function () use ($user, $payload): Order {
            // Lock the user's cart row to serialize concurrent checkout requests.
            $cart = Cart::query()
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $cart) {
                throw ValidationException::withMessages([
                    'cart' => 'Your cart is empty.',
                ]);
            }

            $cartItems = $cart->items()
                ->orderBy('product_id')
                ->lockForUpdate()
                ->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => 'Your cart is empty.',
                ]);
            }

            $productIds = $cartItems
                ->pluck('product_id')
                ->unique()
                ->sort()
                ->values();

            // Lock products in ascending ID order to prevent deadlocks.
            $products = Product::query()
                ->whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotal = 0.0;
            $preparedItems = [];

            foreach ($cartItems as $cartItem) {
                /** @var Product|null $product */
                $product = $products->get($cartItem->product_id);

                if (! $product) {
                    throw ValidationException::withMessages([
                        'cart' => 'One or more products in your cart are no longer available.',
                    ]);
                }

                if ($cartItem->quantity < 1) {
                    throw ValidationException::withMessages([
                        'cart' => "Invalid quantity for {$product->name}.",
                    ]);
                }

                if ($product->stock < $cartItem->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => "Insufficient stock for {$product->name}. Available: {$product->stock}.",
                    ]);
                }

                $unitPrice = round((float) $product->price, 2);
                $lineSubtotal = round($unitPrice * $cartItem->quantity, 2);
                $subtotal = round($subtotal + $lineSubtotal, 2);

                $preparedItems[] = [
                    'product' => $product,
                    'product_name' => $product->name,
                    'price' => $unitPrice,
                    'quantity' => $cartItem->quantity,
                    'subtotal' => $lineSubtotal,
                ];
            }

            $shippingData = $this->resolveShippingSnapshot($user, $payload);
            $shippingCost = $this->calculateShippingCost($subtotal);
            $total = round($subtotal + $shippingCost, 2);

            $order = new Order;
            $order->user_id = $user->id;
            $order->address_id = $shippingData['address_id'];
            $order->order_number = $this->generateUniqueOrderNumber();
            $order->shipping_recipient_name = $shippingData['recipient_name'];
            $order->shipping_phone = $shippingData['phone'];
            $order->shipping_address = $shippingData['address'];
            $order->shipping_city = $shippingData['city'];
            $order->shipping_postal_code = $shippingData['postal_code'];
            $order->subtotal = number_format($subtotal, 2, '.', '');
            $order->shipping_cost = number_format($shippingCost, 2, '.', '');
            $order->total = number_format($total, 2, '.', '');
            $order->payment_method = $payload['payment_method'];
            $order->payment_status = Order::PAYMENT_STATUS_PENDING;
            $order->order_status = Order::ORDER_STATUS_PENDING;
            $order->save();

            foreach ($preparedItems as $item) {
                /** @var Product $product */
                $product = $item['product'];

                $order->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $item['product_name'],
                    'price' => number_format($item['price'], 2, '.', ''),
                    'quantity' => $item['quantity'],
                    'subtotal' => number_format($item['subtotal'], 2, '.', ''),
                ]);

                $product->decrement('stock', $item['quantity']);
            }

            // Empty cart items while preserving the reusable cart record.
            $cart->items()->delete();

            return $order->load('items');
        });
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array{
     *     address_id: int|null,
     *     recipient_name: string,
     *     phone: string,
     *     address: string,
     *     city: string,
     *     postal_code: string
     * }
     *
     * @throws ValidationException
     */
    private function resolveShippingSnapshot(User $user, array $payload): array
    {
        if (! empty($payload['address_id'])) {
            /** @var Address|null $savedAddress */
            $savedAddress = $user->addresses()
                ->whereKey((int) $payload['address_id'])
                ->first();

            if (! $savedAddress) {
                throw ValidationException::withMessages([
                    'address_id' => 'Selected shipping address was not found.',
                ]);
            }

            return [
                'address_id' => $savedAddress->id,
                'recipient_name' => $savedAddress->recipient_name,
                'phone' => $savedAddress->phone,
                'address' => $savedAddress->address,
                'city' => $savedAddress->city,
                'postal_code' => $savedAddress->postal_code,
            ];
        }

        $addressData = [
            'recipient_name' => (string) $payload['recipient_name'],
            'phone' => (string) $payload['phone'],
            'address' => (string) $payload['address'],
            'city' => (string) $payload['city'],
            'postal_code' => (string) $payload['postal_code'],
        ];

        $savedAddressId = null;

        if (! empty($payload['save_address'])) {
            $created = $user->addresses()->create($addressData);
            $savedAddressId = $created->id;
        }

        return [
            'address_id' => $savedAddressId,
            ...$addressData,
        ];
    }

    private function calculateShippingCost(float $subtotal): float
    {
        $threshold = (float) config('coffee.shipping.free_threshold', 50.00);
        $standardRate = (float) config('coffee.shipping.standard_rate', 5.00);

        return $subtotal >= $threshold ? 0.00 : round($standardRate, 2);
    }

    private function generateUniqueOrderNumber(): string
    {
        do {
            $orderNumber = 'LUM-'.now()->format('Ymd').'-'.Str::upper(Str::random(6));
        } while (Order::query()->where('order_number', $orderNumber)->exists());

        return $orderNumber;
    }
}
