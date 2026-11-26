<?php

namespace App\Models;

use App\Enums\SurfaceConditionEnum;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use MongoDB\Laravel\Eloquent\Model;
use MongoDB\Laravel\Relations\BelongsTo;
use MongoDB\Laravel\Relations\HasOne;

/**
 * Eloquent model for setups.
 *
 * @property int $id The unique identifier for the setup.
 * @property string $surface_condition The condition of the surface.
 * @property int $location_id The ID of the location associated with the setup.
 * @property int $vehicle_id The ID of the vehicle associated with the setup.
 * @property int $config_id The ID of the configuration associated with the setup.
 * @property int $user_id The ID of the user that created the setup.
 */
#[Table(name: 'setups')]
#[Fillable([
    'surface_condition',
    'location_id',
    'vehicle_id',
    'config_id',
    'user_id',
])]
class Setup extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'surface_condition' => SurfaceConditionEnum::class,
        ];
    }

    /**
     * Get the user that created the setup.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the location associated with the setup.
     */
    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    /**
     * Get the vehicle associated with the setup.
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    /**
     * Get the setup configuration associated with the setup.
     */
    public function configuration(): HasOne
    {
        return $this->hasOne(SetupConfiguration::class, '_id', '_id');
    }
}
