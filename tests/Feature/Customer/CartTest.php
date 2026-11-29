<?php

namespace Tests\Feature\Customer;

use App\Models\Product;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_view_cart_and_add_update_and_remove_items(): void
    {
        $customer = User::factory()->create();
        $product = Product::factory()->create(['price' => 24.00, 'stock' => 10]);

        $this->actingAs($customer)
            ->from(route('shop.index'))
            ->post(route('cart.items.store'), [
                'product_id' => $product->id,
                'quantity' => 2,
            ])
            ->assertRedirect(route('shop.index'))
            ->assertSessionHas('success');

        $this->actingAs($customer)
            ->get(route('cart.index'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Cart/Index', false)
                ->where('summary.subtotal', 48)
                ->where('summary.total_quantity', 2)
            );

        $cartItem = $customer->cart()->firstOrFail()->items()->firstOrFail();

        $this->actingAs($customer)
            ->from(route('cart.index'))
            ->put(route('cart.items.update', $cartItem), ['quantity' => 3])
            ->assertRedirect(route('cart.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseHas('cart_items', [
            'id' => $cartItem->id,
            'quantity' => 3,
        ]);

        $this->actingAs($customer)
            ->from(route('cart.index'))
            ->delete(route('cart.items.destroy', $cartItem))
            ->assertRedirect(route('cart.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('cart_items', ['id' => $cartItem->id]);
    }

    public function test_adding_or_updating_quantity_exceeding_stock_is_rejected(): void
    {
        $customer = User::factory()->create();
        $product = Product::factory()->create(['stock' => 2]);

        $this->actingAs($customer)
            ->from(route('shop.index'))
            ->post(route('cart.items.store'), [
                'product_id' => $product->id,
                'quantity' => 5,
            ])
            ->assertRedirect(route('shop.index'))
            ->assertSessionHasErrors('quantity');
    }

    public function test_out_of_stock_or_non_existent_product_is_rejected(): void
    {
        $customer = User::factory()->create();
        $outOfStock = Product::factory()->create(['stock' => 0]);

        $this->actingAs($customer)
            ->from(route('shop.index'))
            ->post(route('cart.items.store'), [
                'product_id' => $outOfStock->id,
                'quantity' => 1,
            ])
            ->assertSessionHasErrors('quantity');

        $this->actingAs($customer)
            ->from(route('shop.index'))
            ->post(route('cart.items.store'), [
                'product_id' => 999999,
                'quantity' => 1,
            ])
            ->assertSessionHasErrors('product_id');
    }

    public function test_customer_cannot_modify_another_users_cart_item(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $product = Product::factory()->create(['stock' => 10]);

        $item = app(CartService::class)->addItem($owner, $product->id, 1);

        $this->actingAs($otherUser)
            ->put(route('cart.items.update', $item), ['quantity' => 2])
            ->assertForbidden();

        $this->actingAs($otherUser)
            ->delete(route('cart.items.destroy', $item))
            ->assertForbidden();
    }

    public function test_cart_uses_database_price_and_ignores_frontend_price_input(): void
    {
        $customer = User::factory()->create();
        $product = Product::factory()->create(['price' => 200000.00, 'stock' => 10]);

        $this->actingAs($customer)
            ->post(route('cart.items.store'), [
                'product_id' => $product->id,
                'quantity' => 2,
                'price' => 0.01,
            ])
            ->assertRedirect();

        $this->actingAs($customer)
            ->get(route('cart.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('summary.subtotal', 400000)
                ->where('summary.shipping_cost', 0)
                ->where('summary.total', 400000)
            );
    }
}
