<?php

namespace Database\Seeders;

use App\Models\Location;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class LocationSeeder extends Seeder
{
    use WithoutModelEvents;

    private $fileName = 'locations.json';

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

            // Insert the item into the database
            $location = Location::create($item);

            // Handle the banner image
            $imgAssetPath = $assetsDirectory . '/' . $item['img_banner_path'];

            if (File::exists($imgAssetPath)) {
                $imageName = $location->id . '.' . File::extension($imgAssetPath);
                $imgBannerPath = Location::STORAGE_IMG_BANNER_PATH . '/' . $imageName;
                Storage::disk('public')->put(
                    $imgBannerPath,
                    File::get($imgAssetPath)
                );
            } else {
                $imgBannerPath = null;
            }

            // Handle the background image
            $imgAssetPath = $assetsDirectory . '/' . $item['img_bg_path'];

            if (File::exists($imgAssetPath)) {
                $imageName = $location->id . '.' . File::extension($imgAssetPath);
                $imgBgPath = Location::STORAGE_IMG_BG_PATH . '/' . $imageName;
                Storage::disk('public')->put(
                    $imgBgPath,
                    File::get($imgAssetPath)
                );
            } else {
                $imgBgPath = null;
            }

            // Update the item with the image paths
            $location->update([
                'img_banner_path' => $imgBannerPath,
                'img_bg_path' => $imgBgPath,
            ]);
        }
    }
}
