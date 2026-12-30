<?php

namespace App\Services\Catalog;

use App\Http\Resources\LocationResource;
use App\Models\Location;
use App\Services\GameVersionService;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Cache;

class LocationCatalogService
{
    private const CACHE_TTL = 86400;

    public function __construct(
        private readonly GameVersionService $gameVersionService,
    ) {}

    /**
     * Retrieve the location catalog.
     */
    public function index(
        array $filters,
        bool $paginate,
        int $perPage,
        Request $request,
    ): array {
        $name = trim($filters['name'] ?? '');

        // Free-text searches are not cached.
        if ($name !== '') {
            return $this->retrieveIndex(
                $filters,
                $paginate,
                $perPage,
                $request,
            );
        }

        $versionId = $this->currentVersionId();

        $page = $paginate
            ? LengthAwarePaginator::resolveCurrentPage()
            : null;

        $parameters = [
            'surface_type' => $filters['surface_type'] ?? null,
            'paginate' => $paginate,
            'per_page' => $paginate ? $perPage : null,
            'page' => $page,
        ];

        $cacheKey = $this->cacheKey(
            $versionId,
            'index',
            $parameters,
        );

        return Cache::remember(
            $cacheKey,
            self::CACHE_TTL,
            fn () => $this->retrieveIndex(
                $filters,
                $paginate,
                $perPage,
                $request,
            ),
        );
    }

    /**
     * Retrieve an individual location.
     */
    public function show(
        string $locationId,
        Request $request,
    ): array {
        $versionId = $this->currentVersionId();

        $cacheKey = $this->cacheKey(
            $versionId,
            'show',
            ['location' => $locationId],
        );

        return Cache::remember(
            $cacheKey,
            self::CACHE_TTL,
            function () use ($locationId, $request) {
                $location = Location::query()
                    ->where(
                        (new Location)->getRouteKeyName(),
                        $locationId,
                    )
                    ->firstOrFail();

                return (new LocationResource($location))
                    ->response($request)
                    ->getData(true);
            }
        );
    }

    /**
     * Retrieve the current game version identifier.
     */
    private function currentVersionId(): string
    {
        return $this->gameVersionService->getCurrent()->id;
    }

    /**
     * Retrieve locations and serialize them.
     */
    private function retrieveIndex(
        array $filters,
        bool $paginate,
        int $perPage,
        Request $request,
    ): array {
        $locations = Location::query()
            ->when(
                $filters['name'] ?? null,
                fn ($query, $name) => $query->whereLike(
                    'name',
                    '%'.$name.'%',
                )
            )
            ->when(
                $filters['surface_type'] ?? null,
                fn ($query, $surfaceType) => $query->where(
                    'surface_type',
                    $surfaceType,
                )
            );

        $locations = $paginate
            ? $locations->paginate(
                $perPage,
                ['*'],
                'page',
                LengthAwarePaginator::resolveCurrentPage(),
            )
            : $locations->get();

        return LocationResource::collection($locations)
            ->response($request)
            ->getData(true);
    }

    /**
     * Generate a version-specific cache key.
     */
    private function cacheKey(
        string $versionId,
        string $operation,
        array $parameters,
    ): string {
        $hash = hash(
            'sha256',
            json_encode($parameters, JSON_THROW_ON_ERROR),
        );

        return "catalog:{$versionId}:locations:{$operation}:{$hash}";
    }
}
