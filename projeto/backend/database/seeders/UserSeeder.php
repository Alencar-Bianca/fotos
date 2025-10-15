<?php

namespace Database\Seeders;

use App\Enums\UserRolesEnum;
use App\Models\User;
use App\Models\UserRole;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::factory(10)->create()->each(function ($user) {
            $userRole = UserRole::factory()->create(['role' => UserRolesEnum::CLIENT, 'user_id' => $user->id]);
            $user->role()->save($userRole);
        });

        $admin = User::factory()
            ->create([
                'name' => 'admin',
                'email' => 'admin@gmail.com',
            ]);
        UserRole::factory()->create(['user_id' => $admin->id, 'role' => UserRolesEnum::ADMIN]);
    }
}
