<?php

namespace Database\Seeders;

use App\Models\SetupBlueprint;
use App\Models\SetupPreset;
use App\Models\Vehicle;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class VehicleSeeder extends Seeder
{
    use WithoutModelEvents;

    private $fileName = 'vehicles.json';

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Load from JSON file
        $jsonPath = database_path('seeders/assets/json' . '/' . $this->fileName);
        $json = File::get($jsonPath);
        $data = json_decode($json, true);

        // Directory where the images are stored
        $assetsDirectory = database_path('seeders/assets');

        // Process and insert data into the database
        foreach ($data as $item) {
            // Cast IDs to strings
            $item['_id'] = (string) $item['_id'];
            $item['category_id'] = (string) $item['category_id'];
            $item['manufacturer_id'] = (string) $item['manufacturer_id'];

            // Seed the setup blueprint file
            $setupBlueprintId = $this->seedSetupBlueprint(
                $item['_id'],
                $item['setup_blueprint_path']
            );
            $item['setup_blueprint_id'] = $setupBlueprintId;
            unset($item['setup_blueprint_path']);

            // Seed the setup presets file
            $setupPresetsId = $this->seedSetupPresets(
                $item['_id'],
                $setupBlueprintId,
                $item['setup_presets_path']
            );
            $item['setup_presets_id'] = $setupPresetsId;
            unset($item['setup_presets_path']);

            // Insert the item into the database
            $vehicle = Vehicle::create($item);

            // Handle the image
            $imgAssetPath = $assetsDirectory . '/' . $item['img_path'];

            if (File::exists($imgAssetPath)) {
                $imageName = $vehicle->id . '.' . File::extension($imgAssetPath);
                $imgPath = Vehicle::STORAGE_IMG_PATH . '/' . $imageName;
                Storage::disk('public')->put(
                    $imgPath,
                    File::get($imgAssetPath)
                );
            } else {
                $imgPath = null;
            }

            // Update the item with the image path
            $vehicle->update([
                'img_path' => $imgPath,
            ]);
        }
    }

    /**
     * Seed the setup blueprint.
     *
     * @param string $vehicleId The ID of the vehicle.
     * @param string $setupBlueprintPath The path to the setup blueprint JSON file.
     * @return string The ID of the created setup blueprint.
     */
    private function seedSetupBlueprint(string $vehicleId, string $setupBlueprintPath): string
    {
        // Load from JSON file
        $jsonPath = database_path('seeders/assets/json' . '/' . $setupBlueprintPath);
        $json = File::get($jsonPath);
        $data = json_decode($json, true);

        $data['vehicle_id'] = $vehicleId;

        // Insert the setup blueprint into the database and return the ID
        $setupBlueprint = SetupBlueprint::create($data);
        return $setupBlueprint->id;
    }

    /**
     * Seed the setup blueprint.
     *
     * @param string $vehicleId The ID of the vehicle.
     * @param string $setupBlueprintId The ID of the setup blueprint.
     * @param string $setupPresetsPath The path to the setup blueprint JSON file.
     * @return string The ID of the created setup blueprint.
     */
    private function seedSetupPresets(string $vehicleId, string $setupBlueprintId, string $setupPresetsPath): string
    {
        // Load from JSON file
        $jsonPath = database_path('seeders/assets/json' . '/' . $setupPresetsPath);
        $json = File::get($jsonPath);
        $data = json_decode($json, true);

        $data['vehicle_id'] = $vehicleId;
        $data['setup_blueprint_id'] = $setupBlueprintId;

        // Insert the setup blueprint into the database and return the ID
        $setupBlueprint = SetupPreset::create($data);
        return $setupBlueprint->id;
    }
}
