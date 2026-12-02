<?php

namespace Database\Seeders;

use App\Models\GameVersion;
use App\Models\SetupDefinition;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class GameVersionSeeder extends Seeder
{
    use WithoutModelEvents;

    private $filename = 'game_version.json';

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Load the JSON file
        $jsonPath = database_path('seeders/assets/json' . '/' . $this->filename);
        $json = File::get($jsonPath);
        $data = json_decode($json, true);

        $data['number'] = 1; // Pretend its the first version for now
        $data['released_at'] = now(); // Set the release date to now
        $data['is_current'] = true; // Mark this version as the current version

        // Seed the setup definition file
        $setup_definition_id = $this->seedSetupDefinitionFile($data['setup_definition_path']);
        $data['setup_definition_id'] = $setup_definition_id;
        unset($data['setup_definition_path']); // Remove the setup definition path from the item to avoid storing it in the database

        // Insert the item into the database
        GameVersion::create($data);
    }

    /**
     * Seed the setup definition file.
     *
     * @param string $setupDefinitionPath The path to the setup definition JSON file.
     * @return string The ID of the created setup definition.
     */
    private function seedSetupDefinitionFile(string $setupDefinitionPath): string
    {
        // Load the setup definition file
        $setupDefinitionFullPath = database_path('seeders/assets/json' . '/' . $setupDefinitionPath);
        $json = File::get($setupDefinitionFullPath);
        $data = json_decode($json, true);

        // Insert the setup definition into the database and return the ID
        $setupDefinition = SetupDefinition::create($data);
        return $setupDefinition->id;
    }
}
