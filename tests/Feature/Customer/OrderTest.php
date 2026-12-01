<?php

namespace Tests\Feature\Customer;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use App\Services\MidtransService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_only_sees_own_orders_and_can_view_order_detail(): void
    {
        config([
            'services.midtrans.server_key' => 'SB-Mid-server-secret-should-not-leak',
            'services.midtrans.client_key' => 'SB-Mid-client-public-key',
            'services.midtrans.is_production' => false,
        ]);

        $customer = User::factory()->create();
        $otherUser = User::factory()->create();

        $myOrder = Order::factory()->create([
            'user_id' => $customer->id,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'order_status' => Order::ORDER_STATUS_PENDING,
        ]);
        $otherOrder = Order::factory()->create(['user_id' => $otherUser->id]);

        $this->mock(MidtransService::class, function ($mock) {
            $mock->shouldReceive('getOrCreateSnapToken')
                ->once()
                ->andReturn('snap-token-123');
        });

        $this->actingAs($customer)
            ->get(route('orders.index'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Orders/Index', false)
                ->has('orders.data', 1)
                ->where('orders.data.0.order_number', $myOrder->order_number)
                ->missing('orders.data.0.snap_token')
            );

        $response = $this->actingAs($customer)
            ->get(route('orders.show', $myOrder))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Orders/Show', false)
                ->where('order.order_number', $myOrder->order_number)
                ->where('canPay', true)
                ->where('snapToken', 'snap-token-123')
                ->where('midtransClientKey', 'SB-Mid-client-public-key')
                ->where('midtransConfigured', true)
                ->where('midtransIsProduction', false)
            );

        $this->assertStringNotContainsString(
            'SB-Mid-server-secret-should-not-leak',
            $response->getContent()
        );

        $this->actingAs($customer)
            ->get(route('orders.show', $otherOrder))
            ->assertForbidden();
    }

    public function test_customer_cannot_refresh_snap_token_on_another_users_order(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $owner->id,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'order_status' => Order::ORDER_STATUS_PENDING,
            'snap_token' => 'existing-token',
        ]);

        $this->actingAs($otherUser)
            ->post(route('orders.snap-token', $order))
            ->assertForbidden();

        $this->assertSame('existing-token', $order->fresh()->snap_token);
    }

    public function test_customer_can_refresh_snap_token_without_creating_duplicate_order_or_reducing_stock(): void
    {
        $customer = User::factory()->create();
        $product = Product::factory()->create(['stock' => 7]);
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'order_status' => Order::ORDER_STATUS_PENDING,
            'snap_token' => 'expired-token',
        ]);
        OrderItem::factory()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => 2,
        ]);

        $this->mock(MidtransService::class, function ($mock) {
            $mock->shouldReceive('getOrCreateSnapToken')
                ->once()
                ->with(\Mockery::on(fn (Order $arg) => $arg->is($arg)), true)
                ->andReturnUsing(function (Order $targetOrder): string {
                    $targetOrder->snap_token = 'fresh-snap-token';
                    $targetOrder->save();

                    return 'fresh-snap-token';
                });
        });

        $this->actingAs($customer)
            ->postJson(route('orders.snap-token', $order))
            ->assertStatus(200)
            ->assertJson(['snapToken' => 'fresh-snap-token']);

        $this->assertSame(1, Order::query()->where('user_id', $customer->id)->count());
        $this->assertSame('fresh-snap-token', $order->fresh()->snap_token);
        $this->assertSame(7, $product->fresh()->stock);
    }

    public function test_cancelled_completed_paid_or_refunded_orders_cannot_generate_snap_token(): void
    {
        $customer = User::factory()->create();

        $cancelled = Order::factory()->create([
            'user_id' => $customer->id,
            'order_status' => Order::ORDER_STATUS_CANCELLED,
            'payment_status' => Order::PAYMENT_STATUS_FAILED,
        ]);

        $completed = Order::factory()->create([
            'user_id' => $customer->id,
            'order_status' => Order::ORDER_STATUS_COMPLETED,
            'payment_status' => Order::PAYMENT_STATUS_PAID,
        ]);

        $paid = Order::factory()->create([
            'user_id' => $customer->id,
            'order_status' => Order::ORDER_STATUS_PENDING,
            'payment_status' => Order::PAYMENT_STATUS_PAID,
        ]);

        $refunded = Order::factory()->create([
            'user_id' => $customer->id,
            'order_status' => Order::ORDER_STATUS_PENDING,
            'payment_status' => Order::PAYMENT_STATUS_REFUNDED,
        ]);

        foreach ([$cancelled, $completed, $paid, $refunded] as $order) {
            $this->actingAs($customer)
                ->from(route('orders.show', $order))
                ->post(route('orders.snap-token', $order))
                ->assertSessionHasErrors('payment');

            $this->actingAs($customer)
                ->get(route('orders.show', $order))
                ->assertStatus(200)
                ->assertInertia(fn (Assert $page) => $page
                    ->where('canPay', false)
                    ->where('snapToken', null)
                );
        }
    }

    public function test_order_detail_handles_missing_midtrans_keys_gracefully(): void
    {
        $customer = User::factory()->create();
        $order = Order::factory()->create([
            'user_id' => $customer->id,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
            'order_status' => Order::ORDER_STATUS_PENDING,
            'snap_token' => null,
        ]);

        // Case 1: Both Client Key and Server Key are empty
        config([
            'services.midtrans.client_key' => '',
            'services.midtrans.server_key' => '',
        ]);

        $this->actingAs($customer)
            ->get(route('orders.show', $order))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Orders/Show', false)
                ->where('canPay', true)
                ->where('snapToken', null)
                ->where('midtransClientKey', '')
                ->where('midtransConfigured', false)
                ->where('paymentError', 'Midtrans payment configuration is not available yet.')
            );

        // Case 2: Client Key set, Server Key empty
        config([
            'services.midtrans.client_key' => 'SB-Mid-client-only',
            'services.midtrans.server_key' => '',
        ]);

        $this->actingAs($customer)
            ->get(route('orders.show', $order))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Orders/Show', false)
                ->where('canPay', true)
                ->where('midtransConfigured', false)
                ->where('paymentError', 'Midtrans payment configuration is not available yet.')
            );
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
