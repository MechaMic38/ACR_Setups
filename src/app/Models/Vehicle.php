<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for vehicles.
 *
 * @property string $id The unique identifier for the vehicle.
 * @property string $name The name of the vehicle.
 * @property string $category_id The ID of the category to which the vehicle belongs.
 * @property string $manufacturer_id The ID of the manufacturer to which the vehicle belongs.
 * @property string $img_path The path to the image for the vehicle.
 */
#[Table(name: 'vehicles')]
#[Fillable([
    'name',
    'category_id',
    'manufacturer_id',
    'setup_blueprint_id',
    'setup_presets_id',
    'img_path',
])]
class Vehicle extends Model
{
    use HasFactory;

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
    public function setupBlueprint(): BelongsTo
    {
        return $this->belongsTo(SetupBlueprint::class, 'setup_blueprint_id');
    }

    /**
     * Get the setup preset associated with the vehicle.
     */
    public function setupPreset(): BelongsTo
    {
        return $this->belongsTo(SetupPreset::class, 'setup_presets_id');
    }
}
