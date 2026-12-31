<?php

namespace App\Http\Resources;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GameVersionImportDetailResource extends JsonResource
{
    public static $wrap = false;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'version' => $this->version_name !== null
                ? [
                    'name' => $this->version_name,
                    'number' => $this->version_number,
                ] : null,

            'fileName' => $this->original_filename,
            'fileSize' => $this->file_size,
            'archiveAvailable' => $this->hasArchiveAvailable(),
            'archiveDeletedAt' => $this->archive_deleted_at,

            'uploadedBy' => $this->uploaded_by,

            'processingStage' => $this->processing_stage,
            'failedStage' => $this->failed_stage,

            'startedAt' => $this->started_at,
            'validatedAt' => $this->validated_at,
            'completedAt' => $this->completed_at,
            'createdAt' => $this->created_at,

            'errors' => $this->errors ?? [],
            'warnings' => $this->warnings ?? [],
            'stats' => $this->stats ?? [],
        ];
    }
}
