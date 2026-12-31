<?php

namespace App\Services;

use RuntimeException;
use ZipArchive;
use Illuminate\Support\Facades\File;

class GameVersionArchiveService
{
    public function extract(string $archivePath, string $destination): string
    {
        $zip = new ZipArchive();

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
