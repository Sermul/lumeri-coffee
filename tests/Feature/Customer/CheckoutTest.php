<?php

namespace Tests\Feature\Customer;

use App\Models\Address;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Services\CartService;
use App\Services\MidtransService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_succeeds_with_valid_data_decrements_stock_clears_items_and_keeps_cart(): void
    {
        $customer = User::factory()->create();
        $product = Product::factory()->create([
            'name' => 'Ethiopia Yirgacheffe',
            'price' => 150000.00,
            'stock' => 10,
        ]);

        app(CartService::class)->addItem($customer, $product->id, 2);
        $cart = $customer->cart()->firstOrFail();

        $this->mock(MidtransService::class, function ($mock) {
            $mock->shouldReceive('getOrCreateSnapToken')
                ->once()
                ->andReturnUsing(function (Order $order): string {
                    $order->snap_token = 'snap-token-checkout-001';
                    $order->save();

                    return 'snap-token-checkout-001';
                });
        });

        $response = $this->actingAs($customer)->post(route('checkout.store'), [
            'recipient_name' => 'Elena Vance',
            'phone' => '08123456789',
            'address' => 'Jl. Kopi Specialty No. 12',
            'city' => 'Jakarta',
            'postal_code' => '12345',
            'save_address' => true,
            'payment_method' => Order::PAYMENT_METHOD_MIDTRANS_SNAP,
            // Attempted tampering from frontend:
            'subtotal' => 1.00,
            'shipping_cost' => 0.00,
            'total' => 1.00,
            'payment_status' => Order::PAYMENT_STATUS_PAID,
            'order_status' => Order::ORDER_STATUS_COMPLETED,
        ]);

        $order = Order::query()->where('user_id', $customer->id)->firstOrFail();

        $response->assertRedirect(route('orders.show', $order));
        $response->assertSessionHas('success');
        $this->assertSame('snap-token-checkout-001', $order->snap_token);

        // Subtotal = 300000.00 (< 350000.00 threshold -> shipping 20000.00, total 320000.00)
        $this->assertSame('300000.00', $order->subtotal);
        $this->assertSame('20000.00', $order->shipping_cost);
        $this->assertSame('320000.00', $order->total);
        $this->assertSame(Order::PAYMENT_STATUS_PENDING, $order->payment_status);
        $this->assertSame(Order::ORDER_STATUS_PENDING, $order->order_status);

        // Snapshots saved:
        $this->assertSame('Elena Vance', $order->shipping_recipient_name);
        $this->assertSame('Jl. Kopi Specialty No. 12', $order->shipping_address);
        $this->assertDatabaseHas('order_items', [
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => 'Ethiopia Yirgacheffe',
            'price' => '150000.00',
            'quantity' => 2,
            'subtotal' => '300000.00',
        ]);

        // Stock decremented:
        $product->refresh();
        $this->assertSame(8, $product->stock);

        // Cart items cleared, reusable cart record preserved:
        $this->assertDatabaseHas('carts', ['id' => $cart->id, 'user_id' => $customer->id]);
        $this->assertSame(0, $cart->items()->count());
    }

    public function test_checkout_without_items_is_rejected(): void
    {
        $customer = User::factory()->create();

        $this->actingAs($customer)
            ->get(route('checkout.index'))
            ->assertRedirect(route('cart.index'))
            ->assertSessionHas('error');

        $this->actingAs($customer)
            ->from(route('cart.index'))
            ->post(route('checkout.store'), [
                'recipient_name' => 'Elena',
                'phone' => '081234',
                'address' => 'Street 1',
                'city' => 'Jakarta',
                'postal_code' => '12345',
                'payment_method' => Order::PAYMENT_METHOD_MIDTRANS_SNAP,
            ])
            ->assertSessionHasErrors('cart');
    }

    public function test_checkout_with_another_users_address_is_rejected(): void
    {
        $customer = User::factory()->create();
        $otherUser = User::factory()->create();
        $otherAddress = Address::factory()->create(['user_id' => $otherUser->id]);
        $product = Product::factory()->create(['stock' => 5]);

        app(CartService::class)->addItem($customer, $product->id, 1);

        $this->actingAs($customer)
            ->from(route('checkout.index'))
            ->post(route('checkout.store'), [
                'address_id' => $otherAddress->id,
                'payment_method' => Order::PAYMENT_METHOD_MIDTRANS_SNAP,
            ])
            ->assertSessionHasErrors('address_id');

        $product->refresh();
        $this->assertSame(5, $product->stock);
    }

    public function test_stock_does_not_change_when_checkout_fails_due_to_insufficient_stock(): void
    {
        $customer = User::factory()->create();
        $p1 = Product::factory()->create(['price' => 20.00, 'stock' => 5]);
        $p2 = Product::factory()->create(['price' => 30.00, 'stock' => 5]);

        $cartService = app(CartService::class);
        $cartService->addItem($customer, $p1->id, 2);
        $cartService->addItem($customer, $p2->id, 3);

        // Simulate stock dropping concurrently before checkout:
        $p2->update(['stock' => 1]);

        $this->actingAs($customer)
            ->from(route('checkout.index'))
            ->post(route('checkout.store'), [
                'recipient_name' => 'Elena',
                'phone' => '081234',
                'address' => 'Street 1',
                'city' => 'Jakarta',
                'postal_code' => '12345',
                'payment_method' => Order::PAYMENT_METHOD_MIDTRANS_SNAP,
            ])
            ->assertSessionHasErrors('cart');

        $this->assertSame(0, Order::query()->count());
        $this->assertSame(5, $p1->fresh()->stock);
        $this->assertSame(1, $p2->fresh()->stock);
    }

    public function test_checkout_preserves_order_and_stock_when_midtrans_api_fails(): void
    {
        $customer = User::factory()->create();
        $product = Product::factory()->create([
            'price' => 150000.00,
            'stock' => 10,
        ]);

        app(CartService::class)->addItem($customer, $product->id, 2);

        $this->mock(MidtransService::class, function ($mock) {
            $mock->shouldReceive('getOrCreateSnapToken')
                ->once()
                ->andThrow(new \RuntimeException('Midtrans API timeout'));
        });

        $response = $this->actingAs($customer)->post(route('checkout.store'), [
            'recipient_name' => 'Elena Vance',
            'phone' => '08123456789',
            'address' => 'Jl. Kopi Specialty No. 12',
            'city' => 'Jakarta',
            'postal_code' => '12345',
            'payment_method' => Order::PAYMENT_METHOD_MIDTRANS_SNAP,
        ]);

        $order = Order::query()->where('user_id', $customer->id)->firstOrFail();

        $response->assertRedirect(route('orders.show', $order));
        $response->assertSessionHas('error');
        $this->assertNull($order->snap_token);
        $this->assertSame(8, $product->fresh()->stock);
    }
}
