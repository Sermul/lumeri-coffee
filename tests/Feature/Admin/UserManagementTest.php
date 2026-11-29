<?php

namespace Tests\Feature\Admin;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_users_and_user_detail_with_orders(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        Order::factory()->create(['user_id' => $customer->id, 'address_id' => null]);

        $this->actingAs($admin)
            ->get(route('admin.users.index'))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Users/Index', false)
                ->has('users.data', 2)
            );

        $this->actingAs($admin)
            ->get(route('admin.users.show', $customer))
            ->assertStatus(200)
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Users/Show', false)
                ->where('targetUser.id', $customer->id)
                ->has('orders.data', 1)
            );
    }

    public function test_admin_can_promote_customer_and_demote_other_admin(): void
    {
        $primaryAdmin = User::factory()->admin()->create();
        $user = User::factory()->create(['role' => User::ROLE_CUSTOMER]);

        $this->actingAs($primaryAdmin)
            ->from(route('admin.users.index'))
            ->patch(route('admin.users.update-role', $user), [
                'role' => User::ROLE_ADMIN,
            ])
            ->assertSessionHas('success');

        $this->assertSame(User::ROLE_ADMIN, $user->fresh()->role);

        $this->actingAs($primaryAdmin)
            ->from(route('admin.users.index'))
            ->patch(route('admin.users.update-role', $user), [
                'role' => User::ROLE_CUSTOMER,
            ])
            ->assertSessionHas('success');

        $this->assertSame(User::ROLE_CUSTOMER, $user->fresh()->role);
    }

    public function test_admin_cannot_demote_self_and_last_admin_cannot_be_demoted(): void
    {
        $onlyAdmin = User::factory()->admin()->create();

        $this->actingAs($onlyAdmin)
            ->from(route('admin.users.index'))
            ->patch(route('admin.users.update-role', $onlyAdmin), [
                'role' => User::ROLE_CUSTOMER,
            ])
            ->assertSessionHasErrors('role');

        $this->assertSame(User::ROLE_ADMIN, $onlyAdmin->fresh()->role);
    }
}
