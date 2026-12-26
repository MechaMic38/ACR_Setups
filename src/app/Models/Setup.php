<?php

namespace App\Models;

use App\Enums\SurfaceConditionEnum;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for setups.
 *
 * @property string $id The unique identifier for the setup.
 * @property string $title The title assigned to the setup by the user that created it.
 * @property string $description The description assigned to the setup by the user that created it.
 * @property string $surface_condition The condition of the surface.
 * @property string $location_id The ID of the location associated with the setup.
 * @property string $vehicle_id The ID of the vehicle associated with the setup.
 * @property string $config_id The ID of the configuration associated with the setup.
 * @property string $user_id The ID of the user that created the setup.
 * @property string $game_version_id The game version against which the setup was originally created or last revised.
 * @property string $blueprint_id The blueprint against which the configuration was created or last revised.
 * @property bool $needs_revision Whether the setup is currently valid, or needs to be revised due to a blueprint change.
 */
#[Table(name: 'setups')]
#[Fillable([
    'title',
    'description',
    'surface_condition',
    'needs_revision',
    'location_id',
    'vehicle_id',
    'config_id',
    'user_id',
    'game_version_id',
    'blueprint_id',
])]
class Setup extends Model
{
    use HasFactory;

    /**
     * The model's default values for attributes.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'needs_revision' => false,
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'surface_condition' => SurfaceConditionEnum::class,
            'needs_revision' => 'boolean',
        ];
    }

    /**
     * Scope a query to only include publicly visible setups
     * (that don't require revision).
     */
    #[Scope]
    protected function publiclyVisible(Builder $query): Builder
    {
        return $query->where('needs_revision', false);
    }

    /**
     * Scope a query to only include setups awaiting revision.
     */
    #[Scope]
    protected function needsRevision(Builder $query): Builder
    {
        return $query->where('needs_revision', true);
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

    /**
     * Get the setup blueprint associated with the setup.
     */
    public function blueprint(): BelongsTo
    {
        return $this->belongsTo(SetupBlueprint::class, 'blueprint_id');
    }

    /**
     * Get the game version associated with the setup.
     */
    public function gameVersion(): BelongsTo
    {
        return $this->belongsTo(GameVersion::class);
    }
}
