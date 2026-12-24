<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for setup configurations.
 *
 * @property string $id The unique identifier for the setup configuration.
 * @property array $settings The settings of the setup configuration.
 */
#[Table(name: 'setup_configurations')]
#[Fillable([
    'tires',
    'settings',
])]
class SetupConfiguration extends Model
{
    use HasFactory;

    /**
     * The positions of the tires in the setup configuration.
     */
    public const TIRE_POSITIONS = [
        'FrontLeft',
        'FrontRight',
        'RearLeft',
        'RearRight',
    ];

    /**
     * Get the setup associated with the setup configuration.
     */
    public function setup(): BelongsTo
    {
        return $this->belongsTo(Setup::class, '_id');
    }
}
