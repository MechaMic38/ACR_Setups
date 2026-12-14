<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            // GameVersionSeeder::class,
            UserSeeder::class,
            // TireSeeder::class,
            // LocationSeeder::class,
            // CategorySeeder::class,
            // ManufacturerSeeder::class,
            // VehicleSeeder::class,
        ]);
    }
}
