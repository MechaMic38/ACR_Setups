<?php

namespace App\Models;

use App\Enums\SurfaceTypeEnum;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for locations.
 *
 * @property string $id The unique identifier for the location.
 * @property string $name The name of the location.
 * @property string $country The country where the location is situated.
 * @property string $surface_type The type of surface at the location (e.g., asphalt, gravel).
 * @property string $preset_surface_type The surface type used to load the correct preset (e.g., asphalt, gravel).
 * @property array $tyre_compound_ids The tyre compounds available at the location.
 * @property string $img_bg_path The path to the background image for the location.
 * @property string $img_banner_path The path to the banner image for the location.
 */
#[Table(name: 'locations')]
#[Fillable([
    'name',
    'description',
    'country',
    'surface_type',
    'preset_surface_type',
    'tire_compound_ids',
    'img_bg_path',
    'img_banner_path',
])]
class Location extends Model
{
    use HasFactory;

    /**
     * The path to the storage folder for location banner images.
     */
    public const STORAGE_IMG_BANNER_PATH = 'images/locations_banner';

    /**
     * The path to the storage folder for location background images.
     */
    public const STORAGE_IMG_BG_PATH = 'images/locations_bg';

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'surface_type' => SurfaceTypeEnum::class,
        ];
    }
}
