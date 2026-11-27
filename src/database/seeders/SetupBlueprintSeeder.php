<?php

namespace Database\Seeders;

use App\Models\SetupBlueprint;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class SetupBlueprintSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(string $vehicleId, string $setupBlueprintPath): void
    {
        // Load from JSON file
        $jsonPath = database_path('seeders/assets/json' . '/' . $setupBlueprintPath);
        $json = File::get($jsonPath);
        $data = json_decode($json, true);

        // Cast IDs to strings
        $data['_id'] = (string) $vehicleId;

        // Insert the item into the database
        SetupBlueprint::create($data);
    }
}
