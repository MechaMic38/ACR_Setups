<?php

namespace App\Models;

use App\Enums\GameVersionImportStatusEnum;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use MongoDB\Laravel\Eloquent\Model;

/**
 * Eloquent model for game version import attempts.
 *
 * @property string $id The ID of the import.
 * @property string $status Current processing status.
 * @property string $disk Storage disk containing the archive.
 * @property string $archive_path Path to the uploaded archive.
 * @property string $original_filename Original archive filename.
 * @property int $file_size Archive size in bytes.
 * @property string|null $uploaded_by ID of the administrator who uploaded it.
 * @property array $errors Import errors.
 * @property array $warnings Import warnings.
 * @property array $stats Import statistics.
 */
#[Table(name: 'game_version_imports')]
#[Fillable([
    'status',

    'version_name',
    'version_number',

    'disk',
    'archive_path',
    'original_filename',
    'file_size',
    'uploaded_by',

    'processing_stage',
    'failed_stage',

    'started_at',
    'validated_at',
    'completed_at',
    'archive_deleted_at',

    'errors',
    'warnings',
    'stats',
])]
class GameVersionImport extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => GameVersionImportStatusEnum::class,
            'version_number' => 'integer',
            'file_size' => 'integer',

            'started_at' => 'datetime',
            'completed_at' => 'datetime',
            'validated_at' => 'datetime',
            'archive_deleted_at' => 'datetime',

            'errors' => 'array',
            'warnings' => 'array',
            'stats' => 'array',
        ];
    }
}
