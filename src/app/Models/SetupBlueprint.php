<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for setup blueprints.
 *
 * @property string $id The unique identifier for the setup blueprint.
 * @property array $settings The settings of the setup blueprint.
 * @property int $valid_from The number of the game version from which it is valid.
 * @property int $valid_until The number of the game version from which it's not valid anymore.
 * @property string $hash The settings of the setup blueprint.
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
    use HasFactory;

    /**
     * Get the vehicle associated with the setup blueprint.
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }
}
