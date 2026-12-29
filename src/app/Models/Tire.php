<?php

namespace App\Models;

use App\Enums\SurfaceConditionEnum;
use App\Enums\SurfaceTypeEnum;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Casts\AsEnumCollection;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for tires.
 *
 * @property string $id The unique identifier for the tire.
 * @property string $name The name of the tire.
 * @property string $description A brief description of the tire.
 * @property string $type The ideal surface type for the tire (e.g., asphalt, gravel).
 * @property Collection<int, SurfaceConditionEnum> $surface_conditions The surface conditions suitable for the tire (e.g., dry, wet, mixed).
 */
#[Table(name: 'tires')]
#[Fillable([
    'name',
    'description',
    'type',
    'surface_conditions',
])]
class Tire extends Model
{
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => SurfaceTypeEnum::class,
            'surface_conditions' => AsEnumCollection::of(SurfaceConditionEnum::class),
        ];
    }
}
