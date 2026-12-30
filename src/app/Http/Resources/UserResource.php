<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public static $wrap = false;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $setupsUsed = (int) data_get($this->resource, 'usage.setups_count', 0);
        $setupsLimit = (int) config('setups.limits.default');

        return [
            'id' => $this->id,
            'username' => $this->username,

            $this->mergeWhen(
                $request->user() && (
                    $request->user()->isAdmin() ||
                    $request->user()->id === $this->id
                ),
                [
                    'email' => $this->email,
                    'role' => $this->role,

                    'setupQuota' => [
                        'used' => $setupsUsed,
                        'limit' => $setupsLimit,
                        'remaining' => max(0, $setupsLimit - $setupsUsed),
                        'canCreate' => $setupsUsed < $setupsLimit,
                    ],
                ]
            ),
        ];
    }
}
