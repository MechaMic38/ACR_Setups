<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for manufacturers.
 *
 * @property string $id The unique identifier for the manufacturer.
 * @property string $name The name of the manufacturer.
 * @property string $img_path The path to the manufacturer image in the storage.
 */
#[Table(name: 'manufacturers')]
#[Fillable([
    'name',
    'img_path',
])]
class Manufacturer extends Model
{
    use HasFactory;

    /**
     * The path to the storage folder for category images.
     */
    public const STORAGE_IMG_PATH = 'images/manufacturers';

    /**
     * Get the vehicles associated with the manufacturer.
     */
    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class);
    }
}
