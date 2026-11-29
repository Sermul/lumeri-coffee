<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_view_registration_page(): void
    {
        $response = $this->get(route('register'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page->component('Auth/Register', false));
    }

    public function test_user_can_register_with_valid_data_and_gets_customer_role_with_hashed_password(): void
    {
        $response = $this->post(route('register.store'), [
            'name' => 'Aurelia Customer',
            'email' => 'customer@lumeri.test',
            'password' => 'CoffeeSecret#2026',
            'password_confirmation' => 'CoffeeSecret#2026',
        ]);

        $response->assertRedirect('/');
        $this->assertAuthenticated();

        $user = User::query()->where('email', 'customer@lumeri.test')->first();

        $this->assertNotNull($user);
        $this->assertSame(User::ROLE_CUSTOMER, $user->role);
        $this->assertNotSame('CoffeeSecret#2026', $user->password);
        $this->assertTrue(Hash::check('CoffeeSecret#2026', $user->password));
    }

    public function test_registration_request_cannot_assign_admin_role(): void
    {
        $response = $this->post(route('register.store'), [
            'name' => 'Attacker User',
            'email' => 'attacker@lumeri.test',
            'password' => 'CoffeeSecret#2026',
            'password_confirmation' => 'CoffeeSecret#2026',
            'role' => User::ROLE_ADMIN,
        ]);

        $response->assertRedirect('/');

        $user = User::query()->where('email', 'attacker@lumeri.test')->firstOrFail();
        $this->assertSame(User::ROLE_CUSTOMER, $user->role);
        $this->assertFalse($user->isAdmin());
    }

    public function test_duplicate_email_is_rejected_during_registration(): void
    {
        User::factory()->create([
            'email' => 'existing@lumeri.test',
        ]);

        $response = $this->from(route('register'))->post(route('register.store'), [
            'name' => 'Duplicate User',
            'email' => 'existing@lumeri.test',
            'password' => 'CoffeeSecret#2026',
            'password_confirmation' => 'CoffeeSecret#2026',
        ]);

        $response->assertRedirect(route('register'));
        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_invalid_registration_data_is_rejected(): void
    {
        $response = $this->from(route('register'))->post(route('register.store'), [
            'name' => '',
            'email' => 'not-an-email',
            'password' => 'short',
            'password_confirmation' => 'mismatch',
        ]);

        $response->assertRedirect(route('register'));
        $response->assertSessionHasErrors(['name', 'email', 'password']);
        $this->assertGuest();
    }
}
