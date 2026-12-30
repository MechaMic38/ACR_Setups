<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for setup preset.
 *
 * @property string $id The unique identifier for the setup preset.
 * @property string $setup_blueprint_id The identifier of the setup blueprint to which the preset is tied to.
 * @property array $presets The preset variants of the setup preset.
 */
#[Table(name: 'setup_presets')]
#[Fillable([
    'setup_blueprint_id',
    'presets',
])]
class SetupPreset extends Model
{
    use HasFactory;
}
