<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Roles (Spatie)
        $this->call(RolesSeeder::class);

        // 2. Catalogs
        $this->call(CatalogSeeder::class);

        // 3. Admin user
        // SEC: Password read from env; falls back to random string.
        // On first deploy, set ADMIN_DEFAULT_PASSWORD in .env and
        // change the password immediately after logging in.
        $adminPassword = env('ADMIN_DEFAULT_PASSWORD', Str::random(16));

        $admin = User::firstOrCreate(
            ['email' => 'admin@mascotas.gob.pe'],
            [
                'first_name'        => 'Admin',
                'last_name'         => 'Sistema',
                'identity_document' => '00000001',
                'email'             => 'admin@mascotas.gob.pe',
                'password'          => Hash::make($adminPassword),
                'status'            => 'ACTIVE',
            ]
        );
        $admin->assignRole('ADMIN');

        if ($admin->wasRecentlyCreated) {
            $this->command->info("Admin user created. Password: {$adminPassword}");
            $this->command->warn('⚠  Change this password immediately after first login!');
        }
    }
}
