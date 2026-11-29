<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CartService
{
    /**
     * Retrieve the user's active reusable cart, or create one safely under concurrency.
     */
    public function getOrCreateCart(User $user): Cart
    {
        try {
            return $user->cart()->firstOrCreate([]);
        } catch (UniqueConstraintViolationException) {
            return $user->cart()->firstOrFail();
        }
    }

    /**
     * Return cart items with product/category relations and server-calculated totals.
     *
     * @return array{
     *     cart: Cart,
     *     items: \Illuminate\Database\Eloquent\Collection<int, CartItem>,
     *     subtotal: float,
     *     shipping_cost: float,
     *     total: float,
     *     total_quantity: int
     * }
     */
    public function getCartSummary(User $user): array
    {
        $cart = $this->getOrCreateCart($user);

        $items = $cart->items()
            ->with(['product.category'])
            ->orderBy('id')
            ->get();

        $subtotal = $this->calculateSubtotalFromItems($items);
        $shippingCost = $this->calculateShippingCost($subtotal);

        return [
            'cart' => $cart,
            'items' => $items,
            'subtotal' => $subtotal,
            'shipping_cost' => $shippingCost,
            'total' => round($subtotal + $shippingCost, 2),
            'total_quantity' => (int) $items->sum('quantity'),
        ];
    }

    /**
     * Add a product to the user's cart with server-side stock validation.
     *
     * @throws ValidationException
     */
    public function addItem(User $user, int $productId, int $quantity): CartItem
    {
        if ($quantity < 1) {
            throw ValidationException::withMessages([
                'quantity' => 'Quantity must be at least 1.',
            ]);
        }

        $cart = $this->getOrCreateCart($user);

        return DB::transaction(function () use ($cart, $productId, $quantity): CartItem {
            // Lock order: Cart -> Product -> CartItem (matches CheckoutService).
            $lockedCart = Cart::query()
                ->whereKey($cart->id)
                ->lockForUpdate()
                ->firstOrFail();

            $product = Product::query()
                ->whereKey($productId)
                ->lockForUpdate()
                ->firstOrFail();

            $existingItem = $lockedCart->items()
                ->where('product_id', $product->id)
                ->lockForUpdate()
                ->first();

            $targetQuantity = $existingItem
                ? $existingItem->quantity + $quantity
                : $quantity;

            $this->assertStockAvailable($product, $targetQuantity);

            if ($existingItem) {
                $existingItem->quantity = $targetQuantity;
                $existingItem->save();

                return $existingItem;
            }

            return $lockedCart->items()->create([
                'product_id' => $product->id,
                'quantity' => $targetQuantity,
            ]);
        });
    }

    /**
     * Update a cart item's quantity after verifying ownership and available stock.
     *
     * @throws ValidationException
     */
    public function updateItemQuantity(User $user, CartItem $cartItem, int $quantity): CartItem
    {
        $this->assertOwnership($user, $cartItem);

        if ($quantity < 1) {
            throw ValidationException::withMessages([
                'quantity' => 'Quantity must be at least 1.',
            ]);
        }

        return DB::transaction(function () use ($user, $cartItem, $quantity): CartItem {
            // Lock order: Cart -> Product -> CartItem (matches CheckoutService).
            $lockedCart = Cart::query()
                ->whereKey($cartItem->cart_id)
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->firstOrFail();

            $product = Product::query()
                ->whereKey($cartItem->product_id)
                ->lockForUpdate()
                ->firstOrFail();

            $lockedItem = $lockedCart->items()
                ->whereKey($cartItem->id)
                ->lockForUpdate()
                ->firstOrFail();

            $this->assertStockAvailable($product, $quantity);

            $lockedItem->quantity = $quantity;
            $lockedItem->save();

            return $lockedItem;
        });
    }

    /**
     * Remove an item from the user's cart while preserving the reusable Cart record.
     */
    public function removeItem(User $user, CartItem $cartItem): void
    {
        $this->assertOwnership($user, $cartItem);

        $cartItem->delete();
    }

    /**
     * Calculate cart subtotal strictly from database product prices.
     */
    public function calculateSubtotal(Cart $cart): float
    {
        $items = $cart->items()->with('product')->get();

        return $this->calculateSubtotalFromItems($items);
    }

    /**
     * @param  \Illuminate\Database\Eloquent\Collection<int, CartItem>  $items
     */
    private function calculateSubtotalFromItems($items): float
    {
        $subtotal = 0.0;

        foreach ($items as $item) {
            if (! $item->product) {
                continue;
            }

            $subtotal += (float) $item->product->price * $item->quantity;
        }

        return round($subtotal, 2);
    }

    private function calculateShippingCost(float $subtotal): float
    {
        if ($subtotal <= 0.0) {
            return 0.0;
        }

        $threshold = (float) config('coffee.shipping.free_threshold', 50.00);
        $standardRate = (float) config('coffee.shipping.standard_rate', 5.00);

        return $subtotal >= $threshold ? 0.0 : $standardRate;
    }

    private function assertOwnership(User $user, CartItem $cartItem): void
    {
        $cartItem->loadMissing('cart');

        if (! $cartItem->cart || (int) $cartItem->cart->user_id !== (int) $user->id) {
            abort(403, 'Unauthorized cart item access.');
        }
    }

    /**
     * @throws ValidationException
     */
    private function assertStockAvailable(Product $product, int $requestedQuantity): void
    {
        if ($product->stock <= 0) {
            throw ValidationException::withMessages([
                'quantity' => "{$product->name} is currently out of stock.",
            ]);
        }

        if ($requestedQuantity > $product->stock) {
            throw ValidationException::withMessages([
                'quantity' => "Only {$product->stock} unit(s) of {$product->name} available in stock.",
            ]);
        }
    }
}
