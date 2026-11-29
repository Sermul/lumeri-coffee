<?php

namespace Tests\Feature\Customer;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_can_view_profile_page(): void
    {
        $customer = User::factory()->create();

        $response = $this->actingAs($customer)->get(route('profile.show'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Profile/Show', false)
            ->where('user.email', $customer->email)
        );
    }

    public function test_customer_can_update_name_and_email(): void
    {
        $customer = User::factory()->create([
            'name' => 'Old Name',
            'email' => 'old@lumeri.test',
        ]);

        $response = $this->actingAs($customer)
            ->from(route('profile.show'))
            ->put(route('profile.update'), [
                'name' => 'New Name',
                'email' => 'new@lumeri.test',
            ]);

        $response->assertRedirect(route('profile.show'));
        $response->assertSessionHas('success');

        $customer->refresh();
        $this->assertSame('New Name', $customer->name);
        $this->assertSame('new@lumeri.test', $customer->email);
    }

    public function test_duplicate_email_is_rejected_on_profile_update(): void
    {
        User::factory()->create(['email' => 'taken@lumeri.test']);
        $customer = User::factory()->create(['email' => 'mine@lumeri.test']);

        $response = $this->actingAs($customer)
            ->from(route('profile.show'))
            ->put(route('profile.update'), [
                'name' => $customer->name,
                'email' => 'taken@lumeri.test',
            ]);

        $response->assertRedirect(route('profile.show'));
        $response->assertSessionHasErrors('email');
    }

    public function test_customer_can_update_password_with_correct_current_password(): void
    {
        $customer = User::factory()->create([
            'password' => Hash::make('OldPassword#2026'),
        ]);

        $response = $this->actingAs($customer)
            ->from(route('profile.show'))
            ->put(route('profile.update'), [
                'name' => $customer->name,
                'email' => $customer->email,
                'current_password' => 'OldPassword#2026',
                'password' => 'NewPassword#2026',
                'password_confirmation' => 'NewPassword#2026',
            ]);

        $response->assertRedirect(route('profile.show'));
        $response->assertSessionHas('success');

        $customer->refresh();
        $this->assertTrue(Hash::check('NewPassword#2026', $customer->password));
    }

    public function test_wrong_current_password_is_rejected_when_updating_password(): void
    {
        $customer = User::factory()->create([
            'password' => Hash::make('OldPassword#2026'),
        ]);

        $response = $this->actingAs($customer)
            ->from(route('profile.show'))
            ->put(route('profile.update'), [
                'name' => $customer->name,
                'email' => $customer->email,
                'current_password' => 'WrongPassword#999',
                'password' => 'NewPassword#2026',
                'password_confirmation' => 'NewPassword#2026',
            ]);

        $response->assertRedirect(route('profile.show'));
        $response->assertSessionHasErrors('current_password');
    }

    public function test_role_cannot_be_changed_via_profile_update(): void
    {
        $customer = User::factory()->create([
            'role' => User::ROLE_CUSTOMER,
        ]);

        $this->actingAs($customer)
            ->put(route('profile.update'), [
                'name' => 'Updated Name',
                'email' => $customer->email,
                'role' => User::ROLE_ADMIN,
            ])
            ->assertRedirect();

        $customer->refresh();
        $this->assertSame(User::ROLE_CUSTOMER, $customer->role);
        $this->assertFalse($customer->isAdmin());
    }
}
