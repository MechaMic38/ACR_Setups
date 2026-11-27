<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use MongoDB\Laravel\Eloquent\Model;
use MongoDB\Laravel\Relations\BelongsTo;

/**
 * Eloquent model for setup blueprints.
 *
 * @property int $id The unique identifier for the setup blueprint.
 * @property array $settings The settings of the setup blueprint.
 */
#[Table(name: 'setup_blueprints')]
#[Fillable([
    'settings',
    'vehicle_id',
    'valid_from',
    'valid_until',
    'hash',
])]
class SetupBlueprint extends Model
{
    /**
     * Get the vehicle associated with the setup blueprint.
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }
}
