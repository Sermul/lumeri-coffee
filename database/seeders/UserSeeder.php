<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Seed demo admin and customer accounts.
     * Admin accounts are created exclusively via seeder, never public registration.
     */
    public function run(): void
    {
        $admin = User::query()->firstOrNew(['email' => 'admin@aureliaroastery.test']);
        $admin->name = 'Aurelia Admin';
        $admin->password = Hash::make('AdminCoffee#2026');
        $admin->email_verified_at = now();
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $customers = [
            [
                'name' => 'Elena Vance',
                'email' => 'elena@aureliaroastery.test',
                'password' => 'CustomerCoffee#2026',
            ],
            [
                'name' => 'Marcus Chen',
                'email' => 'marcus@aureliaroastery.test',
                'password' => 'CustomerCoffee#2026',
            ],
        ];

        foreach ($customers as $data) {
            $customer = User::query()->firstOrNew(['email' => $data['email']]);
            $customer->name = $data['name'];
            $customer->password = Hash::make($data['password']);
            $customer->email_verified_at = now();
            $customer->role = User::ROLE_CUSTOMER;
            $customer->save();
        }
    }
}
