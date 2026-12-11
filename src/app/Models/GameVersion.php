<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use MongoDB\Laravel\Eloquent\Model;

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
