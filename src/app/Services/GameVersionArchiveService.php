<?php

namespace App\Services;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use ZipArchive;

class GameVersionArchiveService
{
    /**
     * Download and extract an archive, execute a callback,
     * and automatically clean up the temporary workspace.
     *
     * @param  string  $disk  The storage disk from which to retrieve the archive.
     * @param  string  $archivePath  The path to the archive file.
     * @param  callable  $callback  Callback that receives the path to the extracted archive folder.
     */
    public function withExtractedArchive(
        string $disk,
        string $archivePath,
        callable $callback,
    ): mixed {
        $workspace = storage_path(
            'app/temp/game-version-imports/'.Str::uuid()
        );

        try {
            File::ensureDirectoryExists($workspace);

            $localArchive = "{$workspace}/archive.zip";

            $this->download($disk, $archivePath, $localArchive);

            $extractedPath = $this->extract(
                archivePath: $localArchive,
                destination: "{$workspace}/extracted",
            );

            return $callback($extractedPath);

        } finally {
            File::deleteDirectory($workspace);
        }
    }

    /**
     * Download an archive from a storage disk to local storage.
     *
     * @param  string  $disk  The storage disk from which to retrieve the archive.
     * @param  string  $archivePath  The path to the archive file.
     * @param  string  $destination  The destination path on the local storage.
     */
    private function download(
        string $disk,
        string $archivePath,
        string $destination,
    ): void {
        $stream = Storage::disk($disk)->readStream($archivePath);

        if (! is_resource($stream)) {
            throw new RuntimeException(
                'Unable to retrieve the uploaded archive.'
            );
        }

        try {
            $output = fopen($destination, 'wb');

            if (! is_resource($output)) {
                throw new RuntimeException(
                    'Unable to create the local archive.'
                );
            }

            try {
                if (stream_copy_to_stream($stream, $output) === false) {
                    throw new RuntimeException(
                        'Unable to download the archive.'
                    );
                }
            } finally {
                fclose($output);
            }
        } finally {
            fclose($stream);
        }
    }

    /**
     * Extract a ZIP archive into a destination directory.
     *
     * @param  string  $archivePath  The path to the archive file.
     * @param  string  $destination  The destination path on the local storage.
     * @return string Path to the extracted archive files.
     */
    public function extract(string $archivePath, string $destination): string
    {
        $zip = new ZipArchive;

        if ($zip->open($archivePath) !== true) {
            throw new RuntimeException('Unable to open the ZIP archive.');
        }

        try {
            File::ensureDirectoryExists($destination);

            $root = realpath($destination);

            if ($root === false) {
                throw new RuntimeException('Unable to create extraction directory.');
            }

            for ($i = 0; $i < $zip->numFiles; $i++) {
                $name = $zip->getNameIndex($i);

                if ($name === false) {
                    throw new RuntimeException('Invalid archive entry.');
                }

                // Normalize separators and reject unsafe paths.
                $name = str_replace('\\', '/', $name);

                if (
                    str_starts_with($name, '/') ||
                    preg_match('/^[a-zA-Z]:/', $name) ||
                    preg_match('#(^|/)\.\.?(/|$)#', $name)
                ) {
                    throw new RuntimeException(
                        "Unsafe archive entry: {$name}"
                    );
                }

                $target = $root.DIRECTORY_SEPARATOR
                    .str_replace('/', DIRECTORY_SEPARATOR, $name);

                // Ensure the destination remains inside the workspace.
                $parent = dirname($target);

                File::ensureDirectoryExists($parent);

                $realParent = realpath($parent);

                if (
                    $realParent === false ||
                    ! str_starts_with(
                        $realParent.DIRECTORY_SEPARATOR,
                        $root.DIRECTORY_SEPARATOR
                    )
                    && $realParent !== $root
                ) {
                    throw new RuntimeException(
                        "Invalid extraction destination: {$name}"
                    );
                }

                if (str_ends_with($name, '/')) {
                    File::ensureDirectoryExists($target);

                    continue;
                }

                $contents = $zip->getStream($zip->getNameIndex($i));

                if ($contents === false) {
                    throw new RuntimeException(
                        "Unable to read archive entry: {$name}"
                    );
                }

                try {
                    $output = fopen($target, 'wb');

                    if ($output === false) {
                        throw new RuntimeException(
                            "Unable to write archive entry: {$name}"
                        );
                    }

                    try {
                        if (stream_copy_to_stream($contents, $output) === false) {
                            throw new RuntimeException(
                                "Unable to extract archive entry: {$name}"
                            );
                        }
                    } finally {
                        fclose($output);
                    }
                } finally {
                    fclose($contents);
                }
            }

        } finally {
            $zip->close();
        }

        // Support archives with either a root folder or direct json/ and images/.
        $nestedDirectories = glob($destination.'/*/json');

        if (
            ! is_dir($destination.'/json') &&
            count($nestedDirectories ?: []) === 1
        ) {
            $destination = dirname($nestedDirectories[0]);
        }

        if (! is_dir($destination.'/json')) {
            throw new RuntimeException(
                'Invalid archive structure: missing json/ directory.'
            );
        }

        return $destination;
    }
}
