<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_dashboard_and_revenue_only_counts_paid_orders(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        $category = Category::factory()->create();
        Product::factory()->count(2)->create(['category_id' => $category->id]);

        Order::factory()->create([
            'user_id' => $customer->id,
            'address_id' => null,
            'total' => 100.00,
            'payment_status' => Order::PAYMENT_STATUS_PAID,
        ]);
        Order::factory()->create([
            'user_id' => $customer->id,
            'address_id' => null,
            'total' => 50.00,
            'payment_status' => Order::PAYMENT_STATUS_PENDING,
        ]);
        Order::factory()->create([
            'user_id' => $customer->id,
            'address_id' => null,
            'total' => 75.00,
            'payment_status' => Order::PAYMENT_STATUS_FAILED,
        ]);
        Order::factory()->create([
            'user_id' => $customer->id,
            'address_id' => null,
            'total' => 40.00,
            'payment_status' => Order::PAYMENT_STATUS_REFUNDED,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard', false)
                ->where('stats.totalUsers', 2)
                ->where('stats.totalProducts', 2)
                ->where('stats.totalCategories', 1)
                ->where('stats.totalOrders', 4)
                ->where('stats.totalRevenue', '100.00')
            );
    }

    public function test_customer_cannot_access_admin_dashboard(): void
    {
        $customer = User::factory()->create();

        $this->actingAs($customer)
            ->get(route('admin.dashboard'))
            ->assertForbidden();
    }
}
