<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use MongoDB\Laravel\Eloquent\Model;
use MongoDB\Laravel\Relations\BelongsTo;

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
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_current' => 'boolean',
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
