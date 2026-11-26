<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class CategorySeeder extends Seeder
{
    use WithoutModelEvents;

    private $filename = 'categories.json';

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Load the JSON file
        $jsonPath = database_path('seeders/assets/json' . '/' . $this->filename);
        $json = File::get($jsonPath);
        $data = json_decode($json, true);

        foreach ($data as $item) {
            // Cast IDs to strings
            $item['_id'] = (string) $item['_id'];

            // Insert the item into the collection
            Category::create($item);
        }
    }
}
