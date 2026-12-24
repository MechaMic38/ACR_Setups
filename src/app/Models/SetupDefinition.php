<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for setup definitions.
 *
 * @property string $id The unique identifier for the setup definition.
 * @property array $groups The groups of the setup definition.
 * @property array $settings The settings of the setup definition.
 * @property array $symmetrical_settings The symmetrical settings of the setup definition.
 */
#[Table(name: 'setup_definitions')]
#[Fillable([
    'groups',
    'settings',
    'symmetrical_settings',
])]
class SetupDefinition extends Model
{
    use HasFactory;
    //
}
