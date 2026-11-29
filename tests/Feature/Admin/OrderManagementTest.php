<?php

namespace Tests\Feature\Admin;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrderManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_orders_and_order_detail(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $order = Order::factory()->create(['user_id' => $customer->id]);

        $this->actingAs($admin)
            ->get(route('admin.orders.index'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Orders/Index', false)
                ->has('orders.data', 1)
            );

        $this->actingAs($admin)
            ->get(route('admin.orders.show', $order))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Orders/Show', false)
                ->where('order.id', $order->id)
            );
    }

    public function test_admin_can_update_order_status_following_valid_transitions(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'payment_status' => Order::PAYMENT_STATUS_PAID,
            'order_status' => Order::ORDER_STATUS_PENDING,
        ]);

        $this->actingAs($admin)
            ->from(route('admin.orders.show', $order))
            ->patch(route('admin.orders.update-status', $order), [
                'order_status' => Order::ORDER_STATUS_PROCESSING,
            ])
            ->assertRedirect(route('admin.orders.show', $order))
            ->assertSessionHas('success');

        $this->assertSame(Order::ORDER_STATUS_PROCESSING, $order->fresh()->order_status);
    }

    public function test_invalid_order_status_transition_is_rejected(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'order_status' => Order::ORDER_STATUS_PENDING,
        ]);

        // Cannot process unpaid order
        $this->actingAs($admin)
            ->from(route('admin.orders.show', $order))
            ->patch(route('admin.orders.update-status', $order), [
                'order_status' => Order::ORDER_STATUS_PROCESSING,
            ])
            ->assertSessionHasErrors('order_status');
    }

    public function test_cancelling_order_restores_stock_once_and_blocks_further_order_status_changes(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $product = Product::factory()->create(['stock' => 10]);

        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'payment_status' => Order::PAYMENT_STATUS_PAID,
            'order_status' => Order::ORDER_STATUS_PROCESSING,
        ]);

        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'price' => $product->price,
            'quantity' => 3,
            'subtotal' => (float) $product->price * 3,
        ]);

        // Cancel paid order -> stock restored from 10 to 13
        $this->actingAs($admin)
            ->from(route('admin.orders.show', $order))
            ->patch(route('admin.orders.update-status', $order), [
                'order_status' => Order::ORDER_STATUS_CANCELLED,
            ])
            ->assertSessionHas('success');

        $this->assertSame(13, $product->fresh()->stock);

        // Refund afterwards is allowed and does NOT restore stock again
        $this->actingAs($admin)
            ->from(route('admin.orders.show', $order))
            ->patch(route('admin.orders.update-status', $order), [
                'payment_status' => Order::PAYMENT_STATUS_REFUNDED,
            ])
            ->assertSessionHas('success');

        $this->assertSame(13, $product->fresh()->stock);
        $this->assertSame(Order::PAYMENT_STATUS_REFUNDED, $order->fresh()->payment_status);

        // Terminal state cannot transition back to processing
        $this->actingAs($admin)
            ->from(route('admin.orders.show', $order))
            ->patch(route('admin.orders.update-status', $order), [
                'order_status' => Order::ORDER_STATUS_PROCESSING,
            ])
            ->assertSessionHasErrors('order_status');
    }
}
