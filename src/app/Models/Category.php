<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for categories.
 *
 * @property string $id The unique identifier for the category.
 * @property string $name The name of the category.
 */
#[Table(name: 'categories')]
#[Fillable([
    'name',
])]
class Category extends Model
{
    use HasFactory;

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
