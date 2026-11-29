<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_view_login_page(): void
    {
        $response = $this->get(route('login'));

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page->component('Auth/Login', false));
    }

    public function test_customer_can_login_with_valid_credentials_and_redirects_to_home(): void
    {
        $customer = User::factory()->create([
            'email' => 'elena@lumeri.test',
            'password' => Hash::make('CoffeeSecret#2026'),
            'role' => User::ROLE_CUSTOMER,
        ]);

        $response = $this->post(route('login.store'), [
            'email' => 'elena@lumeri.test',
            'password' => 'CoffeeSecret#2026',
        ]);

        $response->assertRedirect('/');
        $this->assertAuthenticatedAs($customer);
    }

    public function test_admin_login_redirects_to_admin_dashboard(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@lumeri.test',
            'password' => Hash::make('AdminSecret#2026'),
        ]);

        $response = $this->post(route('login.store'), [
            'email' => 'admin@lumeri.test',
            'password' => 'AdminSecret#2026',
        ]);

        $response->assertRedirect('/admin');
        $this->assertAuthenticatedAs($admin);
    }

    public function test_wrong_password_is_rejected(): void
    {
        User::factory()->create([
            'email' => 'elena@lumeri.test',
            'password' => Hash::make('CoffeeSecret#2026'),
        ]);

        $response = $this->from(route('login'))->post(route('login.store'), [
            'email' => 'elena@lumeri.test',
            'password' => 'WrongPassword#999',
        ]);

        $response->assertRedirect(route('login'));
        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_unregistered_email_is_rejected(): void
    {
        $response = $this->from(route('login'))->post(route('login.store'), [
            'email' => 'nobody@lumeri.test',
            'password' => 'CoffeeSecret#2026',
        ]);

        $response->assertRedirect(route('login'));
        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_session_is_regenerated_after_login(): void
    {
        User::factory()->create([
            'email' => 'session@lumeri.test',
            'password' => Hash::make('CoffeeSecret#2026'),
        ]);

        $this->get(route('login'));
        $oldSessionId = session()->getId();

        $this->post(route('login.store'), [
            'email' => 'session@lumeri.test',
            'password' => 'CoffeeSecret#2026',
        ]);

        $this->assertNotSame($oldSessionId, session()->getId());
    }

    public function test_login_is_rate_limited_after_five_failed_attempts(): void
    {
        User::factory()->create([
            'email' => 'ratelimit@lumeri.test',
            'password' => Hash::make('CoffeeSecret#2026'),
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->from(route('login'))->post(route('login.store'), [
                'email' => 'ratelimit@lumeri.test',
                'password' => 'WrongPassword#'.$i,
            ])->assertSessionHasErrors('email');
        }

        // 6th attempt must be throttled even with valid credentials.
        $response = $this->from(route('login'))->post(route('login.store'), [
            'email' => 'ratelimit@lumeri.test',
            'password' => 'CoffeeSecret#2026',
        ]);

        $response->assertRedirect(route('login'));
        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }
}
