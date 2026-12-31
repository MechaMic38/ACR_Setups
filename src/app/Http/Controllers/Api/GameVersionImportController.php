<?php

namespace App\Http\Controllers\Api;

use App\Enums\GameVersionImportStatusEnum;
use App\Exceptions\GameVersionImportException;
use App\Http\Controllers\Controller;
use App\Models\GameVersionImport;
use App\Services\GameVersionArchiveService;
use App\Services\GameVersionImportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class GameVersionImportController extends Controller
{
    private const DISK = 'game_imports';

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => [
                'nullable',
                'in:pending,processing,validated,completed,failed',
            ],
            'per_page' => [
                'nullable',
                'integer',
                'min:5',
                'max:50',
            ],
        ]);

        $imports = GameVersionImport::query()
            ->when(
                $validated['status'] ?? null,
                fn ($query, $status) => $query->where('status', $status)
            )
            ->orderBy('created_at', 'desc')
            ->paginate($validated['per_page'] ?? 10);

        $paginated = $imports->toArray();

        $paginated['data'] = $imports->getCollection()
            ->map(fn (GameVersionImport $import) => $this->importData($import))
            ->values()
            ->all();

        return response()->json([
            'data' => $paginated,
        ]);
    }

    public function show(GameVersionImport $import): JsonResponse
    {
        return response()->json([
            'data' => array_merge(
                $this->importData($import),
                [
                    'errors' => $import->errors ?? [],
                    'warnings' => $import->warnings ?? [],
                    'stats' => $import->stats ?? [],
                ],
            ),
        ]);
    }

    private function importData(GameVersionImport $import): array
    {
        $status = $import->status instanceof GameVersionImportStatusEnum
            ? $import->status->value
            : $import->status;

        return [
            'id' => (string) $import->getKey(),

            'status' => $status,

            'filename' => $import->original_filename,
            'file_size' => $import->file_size,
            'archive_available' => ! empty($import->archive_path),

            'archive_deleted_at' => $import->archive_deleted_at,

            'version' => $import->version_name !== null
                ? [
                    'name' => $import->version_name,
                    'number' => $import->version_number,
                ]
                : null,

            'processing_stage' => $import->processing_stage,
            'failed_stage' => $import->failed_stage,

            'uploaded_by' => $import->uploaded_by,

            'started_at' => $import->started_at,
            'validated_at' => $import->validated_at,
            'completed_at' => $import->completed_at,

            'created_at' => $import->created_at,
        ];
    }

    /**
     * Upload a game version archive.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'archive' => [
                'required',
                'file',
                'mimes:zip',
                'max:102400', // 100 MB
            ],
        ]);

        $file = $validated['archive'];

        $id = (string) Str::uuid();

        $directory = "imports/{$id}";

        $path = Storage::disk(self::DISK)->putFileAs(
            $directory,
            $file,
            'archive.zip',
        );

        if (! $path) {
            return response()->json([
                'message' => 'Unable to store the uploaded archive.',
            ], 500);
        }

        try {
            $import = GameVersionImport::create([
                'status' => GameVersionImportStatusEnum::PENDING,
                'version_name' => null,
                'version_number' => null,

                'disk' => self::DISK,
                'archive_path' => $path,
                'original_filename' => $file->getClientOriginalName(),
                'file_size' => $file->getSize(),
                'uploaded_by' => (string) $request->user()->getKey(),

                'processing_stage' => null,
                'failed_stage' => null,

                'validated_at' => null,
                'archive_deleted_at' => null,

                'errors' => [],
                'warnings' => [],
                'stats' => [],
            ]);
        } catch (Throwable $e) {
            // Avoid leaving an orphaned archive.
            Storage::disk(self::DISK)->delete($path);

            throw $e;
        }

        return response()->json([
            'message' => 'Game version archive uploaded successfully.',
            'data' => [
                'id' => $import->id,
                'status' => $import->status,
                'filename' => $import->original_filename,
                'file_size' => $import->file_size,
                'created_at' => $import->created_at,
            ],
        ], 201);
    }

    /**
     * Validate an uploaded game version archive.
     */
    public function dryRun(
        GameVersionImport $import,
        GameVersionArchiveService $archiveService,
        GameVersionImportService $importService,
    ): JsonResponse {
        $claimed = GameVersionImport::query()
            ->whereKey($import->getKey())
            ->whereIn('status', [
                GameVersionImportStatusEnum::PENDING->value,
                GameVersionImportStatusEnum::FAILED->value,
            ])
            ->whereNotNull('archive_path')
            ->update([
                'status' => GameVersionImportStatusEnum::PROCESSING,
                'processing_stage' => 'validation',
                'failed_stage' => null,

                'started_at' => now(),
                'validated_at' => null,
                'completed_at' => null,

                'version_name' => null,
                'version_number' => null,

                'errors' => [],
                'warnings' => [],
                'stats' => [],
            ]);

        if ($claimed !== 1) {
            return response()->json([
                'message' => 'This import is already being processed or cannot be processed.',
            ], 409);
        }

        $import->refresh();

        $workspace = storage_path(
            "app/temp/game-version-imports/{$import->id}"
        );

        try {
            $result = $this->withExtractedArchive(
                $import,
                $archiveService,
                fn (string $path) => $importService->import(
                    path: $path,
                    dryRun: true,
                ),
            );

            // 4. Store the results.
            $import->update([
                'status' => GameVersionImportStatusEnum::VALIDATED,
                'processing_stage' => null,
                'failed_stage' => null,

                'version_name' => $result->name,
                'version_number' => $result->number,

                'warnings' => $result->warnings,
                'stats' => $result->stats,

                'validated_at' => now(),
                'completed_at' => now(),
            ]);

            return response()->json([
                'message' => 'Game version validated successfully.',
                'data' => [
                    'id' => $import->id,
                    'status' => $import->status->value,
                    'validated_at' => $import->validated_at,
                    'version' => [
                        'name' => $result->name,
                        'number' => $result->number,
                    ],
                    'warnings' => $result->warnings,
                    'stats' => $result->stats,
                ],
            ]);

        } catch (GameVersionImportException $e) {
            $import->update([
                'status' => GameVersionImportStatusEnum::FAILED,
                'processing_stage' => null,
                'failed_stage' => 'validation',
                'errors' => $e->errors,
                'completed_at' => now(),
            ]);

            return response()->json([
                'message' => 'Game version validation failed.',
                'data' => [
                    'id' => $import->id,
                    'status' => $import->status->value,
                    'errors' => $e->errors,
                ],
            ], 422);

        } catch (Throwable $e) {
            report($e);

            $import->update([
                'status' => GameVersionImportStatusEnum::FAILED,
                'processing_stage' => null,
                'failed_stage' => 'validation',
                'errors' => ['An unexpected error occurred during validation.'],
                'completed_at' => now(),
            ]);

            return response()->json([
                'message' => 'Unable to process the game version archive.',
            ], 500);

        } finally {
            File::deleteDirectory($workspace);
        }
    }

    /**
     * Execute a previously validated game version import.
     */
    public function run(
        GameVersionImport $import,
        GameVersionArchiveService $archiveService,
        GameVersionImportService $importService,
    ): JsonResponse {
        // A validated import must have a resolved version.
        if (
            blank($import->version_name) ||
            $import->version_number === null
        ) {
            return response()->json([
                'message' => 'This import has not been successfully validated.',
            ], 409);
        }

        // Atomically claim the import.
        $claimed = GameVersionImport::query()
            ->whereKey($import->getKey())
            ->where('status', GameVersionImportStatusEnum::VALIDATED->value)
            ->whereNotNull('archive_path')
            ->whereNotNull('validated_at')
            ->update([
                'status' => GameVersionImportStatusEnum::PROCESSING,
                'processing_stage' => 'import',
                'failed_stage' => null,

                'started_at' => now(),
                'completed_at' => null,

                'errors' => [],
            ]);

        if ($claimed !== 1) {
            return response()->json([
                'message' => 'This import is already being processed or cannot be executed.',
            ], 409);
        }

        $import->refresh();

        try {
            // 1. Download, extract and execute the actual import.
            $result = $this->withExtractedArchive(
                $import,
                $archiveService,
                fn (string $path) => $importService->import(
                    path: $path,
                    number: $import->version_number,
                    dryRun: false,
                ),
            );

            // 2. Save the import results.
            $import->update([
                'status' => GameVersionImportStatusEnum::COMPLETED,
                'processing_stage' => null,
                'failed_stage' => null,

                'version_name' => $result->name,
                'version_number' => $result->number,

                'warnings' => $result->warnings,
                'stats' => $result->stats,
                'errors' => [],

                'completed_at' => now(),
            ]);

            return response()->json([
                'message' => 'Game version imported successfully.',
                'data' => [
                    'id' => $import->id,
                    'status' => GameVersionImportStatusEnum::COMPLETED->value,
                    'version' => [
                        'name' => $result->name,
                        'number' => $result->number,
                    ],
                    'warnings' => $result->warnings,
                    'stats' => $result->stats,
                    'completed_at' => $import->completed_at,
                ],
            ]);

        } catch (GameVersionImportException $e) {
            $import->update([
                'status' => GameVersionImportStatusEnum::FAILED,
                'processing_stage' => null,
                'failed_stage' => 'import',
                'errors' => $e->errors,
                'completed_at' => now(),
            ]);

            return response()->json([
                'message' => 'Game version import failed.',
                'data' => [
                    'id' => $import->id,
                    'status' => GameVersionImportStatusEnum::FAILED->value,
                    'errors' => $e->errors,
                ],
            ], 422);

        } catch (Throwable $e) {
            report($e);

            $import->update([
                'status' => GameVersionImportStatusEnum::FAILED,
                'processing_stage' => null,
                'failed_stage' => 'import',
                'errors' => [
                    'An unexpected error occurred during the import.',
                ],
                'completed_at' => now(),
            ]);

            return response()->json([
                'message' => 'Unable to import the game version.',
            ], 500);
        }
    }

    public function destroyArchive(
        GameVersionImport $import,
    ): JsonResponse {
        $status = $import->status instanceof GameVersionImportStatusEnum
            ? $import->status
            : GameVersionImportStatusEnum::from($import->status);

        if ($status === GameVersionImportStatusEnum::PROCESSING) {
            return response()->json([
                'message' => 'Cannot delete an archive while its import is processing.',
            ], 409);
        }

        if (! in_array($status, [
            GameVersionImportStatusEnum::COMPLETED,
            GameVersionImportStatusEnum::FAILED,
        ], true)) {
            return response()->json([
                'message' => 'Only completed or failed imports can have their archives deleted.',
            ], 409);
        }

        if (! $import->archive_path) {
            return response()->json([
                'message' => 'The archive has already been deleted.',
            ], 409);
        }

        $disk = Storage::disk($import->disk);

        $exists = $disk->exists($import->archive_path);

        if ($exists && ! $disk->delete($import->archive_path)) {
            return response()->json([
                'message' => 'Unable to delete the archive.',
            ], 500);
        }

        $import->update([
            'archive_path' => null,
            'archive_deleted_at' => now(),
        ]);

        return response()->json([
            'message' => 'Archive deleted successfully.',
            'data' => $this->importData($import->fresh()),
        ]);
    }

    /**
     * Download and extract an import archive, then execute a callback.
     *
     * The temporary workspace is automatically deleted afterward.
     */
    private function withExtractedArchive(
        GameVersionImport $import,
        GameVersionArchiveService $archiveService,
        callable $callback,
    ): mixed {
        $workspace = storage_path(
            "app/temp/game-version-imports/{$import->getKey()}"
        );

        try {
            File::ensureDirectoryExists($workspace);

            // 1. Download the archive.
            $archivePath = "{$workspace}/archive.zip";

            $stream = Storage::disk($import->disk)
                ->readStream($import->archive_path);

            if (! is_resource($stream)) {
                throw new \RuntimeException(
                    'Unable to retrieve the uploaded archive.'
                );
            }

            try {
                $output = fopen($archivePath, 'wb');

                if (! is_resource($output)) {
                    throw new \RuntimeException(
                        'Unable to create the local archive.'
                    );
                }

                try {
                    if (stream_copy_to_stream($stream, $output) === false) {
                        throw new \RuntimeException(
                            'Unable to download the archive.'
                        );
                    }
                } finally {
                    fclose($output);
                }
            } finally {
                fclose($stream);
            }

            // 2. Extract the archive.
            $extractedPath = $archiveService->extract(
                archivePath: $archivePath,
                destination: "{$workspace}/extracted",
            );

            // 3. Execute the requested operation.
            return $callback($extractedPath);

        } finally {
            File::deleteDirectory($workspace);
        }
    }
}
