<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use MongoDB\Laravel\Eloquent\Model;
use MongoDB\Laravel\Relations\HasMany;

/**
 * Eloquent model for categories.
 *
 * @property int $id The unique identifier for the category.
 * @property string $name The name of the category.
 */
#[Table(name: 'categories')]
#[Fillable([
    'name',
])]
class Category extends Model
{
    /**
     * The path to the storage folder for category images.
     */
    public const STORAGE_IMG_PATG = 'images/categories';

    /**
     * Get the vehicles associated with the category.
     */
    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class);
    }
}
