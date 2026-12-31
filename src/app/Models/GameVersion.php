<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for game versions.
 *
 * @property string $id The ID of the game version.
 * @property int $number The auto-incrementing number associated with the game version.
 * @property string $name The name of the game version.
 * @property Carbon|null $released_at When the game version was imported.
 * @property string $setup_definition_id The setup definition associated with the game version.
 * @property bool $is_current If this is the current game version.
 */
#[Table(name: 'game_versions')]
#[Fillable([
    'number',
    'name',
    'released_at',
    'setup_definition_id',
    'is_current',
])]
class GameVersion extends Model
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
            'number' => 'integer',
            'is_current' => 'boolean',
            'released_at' => 'datetime',
        ];
    }

    /**
     * Get the setup definition associated with the game version
     */
    public function setupDefinition(): BelongsTo
    {
        return $this->belongsTo(SetupDefinition::class);
    }
}
