<?php

namespace Tests\Feature\Customer;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_only_sees_own_orders_and_can_view_order_detail(): void
    {
        $customer = User::factory()->create();
        $otherUser = User::factory()->create();

        $myOrder = Order::factory()->create(['user_id' => $customer->id]);
        $otherOrder = Order::factory()->create(['user_id' => $otherUser->id]);

        $this->actingAs($customer)
            ->get(route('orders.index'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Orders/Index', false)
                ->has('orders.data', 1)
                ->where('orders.data.0.order_number', $myOrder->order_number)
            );

        $this->actingAs($customer)
            ->get(route('orders.show', $myOrder))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Orders/Show', false)
                ->where('order.order_number', $myOrder->order_number)
                ->where('isSimulatedPayment', true)
            );

        $this->actingAs($customer)
            ->get(route('orders.show', $otherOrder))
            ->assertForbidden();
    }

    public function test_customer_cannot_simulate_payment_on_another_users_order(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $owner->id,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
        ]);

        $this->actingAs($otherUser)
            ->post(route('orders.simulate-payment', $order), ['result' => Order::PAYMENT_STATUS_PAID])
            ->assertForbidden();

        $this->assertSame(Order::PAYMENT_STATUS_PENDING, $order->fresh()->payment_status);
    }

    public function test_simulated_payment_can_mark_order_paid_or_failed(): void
    {
        $customer = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'order_status' => Order::ORDER_STATUS_PENDING,
        ]);

        // First simulate failed -> flash key 'error'
        $this->actingAs($customer)
            ->from(route('orders.show', $order))
            ->post(route('orders.simulate-payment', $order), ['result' => Order::PAYMENT_STATUS_FAILED])
            ->assertRedirect(route('orders.show', $order))
            ->assertSessionHas('error');

        $this->assertSame(Order::PAYMENT_STATUS_FAILED, $order->fresh()->payment_status);

        // Retry simulate paid -> flash key 'success'
        $this->actingAs($customer)
            ->from(route('orders.show', $order))
            ->post(route('orders.simulate-payment', $order), ['result' => Order::PAYMENT_STATUS_PAID])
            ->assertRedirect(route('orders.show', $order))
            ->assertSessionHas('success');

        $this->assertSame(Order::PAYMENT_STATUS_PAID, $order->fresh()->payment_status);
    }

    public function test_cancelled_completed_paid_or_refunded_orders_cannot_be_simulated_again(): void
    {
        $customer = User::factory()->create();

        $cancelled = Order::factory()->create([
            'user_id' => $customer->id,
            'order_status' => Order::ORDER_STATUS_CANCELLED,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
        ]);

        $completed = Order::factory()->create([
            'user_id' => $customer->id,
            'order_status' => Order::ORDER_STATUS_COMPLETED,
            'payment_status' => Order::PAYMENT_STATUS_PAID,
        ]);

        $refunded = Order::factory()->create([
            'user_id' => $customer->id,
            'order_status' => Order::ORDER_STATUS_PENDING,
            'payment_status' => Order::PAYMENT_STATUS_REFUNDED,
        ]);

        foreach ([$cancelled, $completed, $refunded] as $order) {
            $this->actingAs($customer)
                ->from(route('orders.show', $order))
                ->post(route('orders.simulate-payment', $order), ['result' => Order::PAYMENT_STATUS_PAID])
                ->assertSessionHasErrors('payment');
        }
    }

    public function test_customer_cannot_update_order_status_directly(): void
    {
        $customer = User::factory()->create();
        $order = Order::factory()->create(['user_id' => $customer->id]);

        $this->actingAs($customer)
            ->patch(route('admin.orders.update-status', $order), [
                'order_status' => Order::ORDER_STATUS_COMPLETED,
            ])
            ->assertForbidden();
    }
}
