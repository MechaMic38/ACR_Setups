<?php

namespace App\Services\Catalog;

use App\Http\Resources\VehicleResource;
use App\Models\Vehicle;
use App\Services\GameVersionService;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Cache;

class VehicleCatalogService
{
    private const CACHE_TTL = 86400;

    public function __construct(
        private readonly GameVersionService $gameVersionService,
    ) {}

    /**
     * Retrieve the vehicle catalog.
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

        $parameters = [
            'category_id' => $filters['category_id'] ?? null,
            'manufacturer_id' => $filters['manufacturer_id'] ?? null,
            'paginate' => $paginate,
            'per_page' => $paginate ? $perPage : null,
            'page' => $paginate
                ? LengthAwarePaginator::resolveCurrentPage()
                : null,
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
     * Retrieve an individual vehicle.
     */
    public function show(string $vehicleId, Request $request): array
    {
        $versionId = $this->currentVersionId();

        $cacheKey = $this->cacheKey(
            $versionId,
            'show',
            ['vehicle' => $vehicleId],
        );

        return Cache::remember(
            $cacheKey,
            self::CACHE_TTL,
            function () use ($vehicleId, $request) {
                $vehicle = Vehicle::query()
                    ->with(['category', 'manufacturer'])
                    ->where(
                        (new Vehicle)->getRouteKeyName(),
                        $vehicleId,
                    )
                    ->firstOrFail();

                return (new VehicleResource($vehicle))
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
        // Adapt to the accessor exposed by your GameVersionService.
        return (string) $this->gameVersionService->getCurrent()->id;
    }

    private function retrieveIndex(
        array $filters,
        bool $paginate,
        int $perPage,
        Request $request,
    ): array {
        $vehicles = Vehicle::query()
            ->with(['category', 'manufacturer'])
            ->when(
                $filters['name'] ?? null,
                fn ($query, $name) => $query->whereLike(
                    'name',
                    "%{$name}%"
                )
            )
            ->when(
                $filters['category_id'] ?? null,
                fn ($query, $categoryId) => $query->where(
                    'category_id',
                    $categoryId
                )
            )
            ->when(
                $filters['manufacturer_id'] ?? null,
                fn ($query, $manufacturerId) => $query->where(
                    'manufacturer_id',
                    $manufacturerId
                )
            )
            ->orderBy('name');

        $vehicles = $paginate
            ? $vehicles->paginate($perPage)
            : $vehicles->get();

        return VehicleResource::collection($vehicles)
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

        return "catalog:{$versionId}:vehicles:{$operation}:{$hash}";
    }
}
