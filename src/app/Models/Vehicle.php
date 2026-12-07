<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use MongoDB\Laravel\Eloquent\Model;
use MongoDB\Laravel\Relations\BelongsTo;
use MongoDB\Laravel\Relations\HasOne;

/**
 * Eloquent model for vehicles.
 *
 * @property int $id The unique identifier for the vehicle.
 * @property string $name The name of the vehicle.
 * @property int $category_id The ID of the category to which the vehicle belongs.
 * @property int $manufacturer_id The ID of the manufacturer to which the vehicle belongs.
 * @property string $img_path The path to the image for the vehicle.
 */
#[Table(name: 'vehicles')]
#[Fillable([
    'name',
    'category_id',
    'manufacturer_id',
    'setup_blueprint_id',
    'setup_presets_id',
    'img_path'
])]
class Vehicle extends Model
{
    /**
     * The path to the storage folder for vehicle images.
     */
    public const STORAGE_IMG_PATH = 'images/vehicles';

    /**
     * Get the category that the vehicle belongs to.
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Get the manufacturer that the vehicle belongs to.
     */
    public function manufacturer(): BelongsTo
    {
        return $this->belongsTo(Manufacturer::class);
    }

    /**
     * Get the setup blueprint associated with the vehicle.
     */
    public function setupBlueprint(): HasOne
    {
        return $this->hasOne(SetupBlueprint::class);
    }

    /**
     * Get the setup preset associated with the vehicle.
     */
    public function setupPreset(): HasOne
    {
        return $this->hasOne(SetupPreset::class);
    }
}
