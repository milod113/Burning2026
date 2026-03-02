<?php

namespace App\Services;

use App\Enums\AdmissionStatus;
use App\Models\Admission;
use App\Models\Lit;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

class LitAssignmentService
{
    /**
     * @var array<int, string>
     */
    private const UNAVAILABLE_LIT_STATUSES = ['maintenance', 'hors_service'];

    public function isAssignable(int $litId, ?Admission $contextAdmission = null): bool
    {
        $lit = Lit::query()->find($litId);

        if (! $lit) {
            return false;
        }

        if (
            $contextAdmission
            && $contextAdmission->lit_id !== null
            && (int) $contextAdmission->lit_id === $litId
        ) {
            return true;
        }

        if (! $lit->is_active) {
            return false;
        }

        if (in_array($lit->status, self::UNAVAILABLE_LIT_STATUSES, true)) {
            return false;
        }

        return ! Admission::query()
            ->where('lit_id', $litId)
            ->where('status', '!=', AdmissionStatus::Sortie->value)
            ->when(
                $contextAdmission?->id,
                static fn (Builder $query): Builder => $query->where('id', '!=', $contextAdmission->id)
            )
            ->exists();
    }

    /**
     * @return Collection<int, Lit>
     */
    public function availableLits(
        ?Admission $contextAdmission = null,
        ?int $salleId = null,
        string $search = ''
    ): Collection {
        $search = trim($search);
        $contextAdmissionId = $contextAdmission?->id;
        $currentLitId = $contextAdmission?->lit_id ? (int) $contextAdmission->lit_id : null;

        $occupiedLitIds = Admission::query()
            ->whereNotNull('lit_id')
            ->where('status', '!=', AdmissionStatus::Sortie->value)
            ->when(
                $contextAdmissionId,
                static fn (Builder $query): Builder => $query->where('id', '!=', $contextAdmissionId)
            )
            ->pluck('lit_id')
            ->map(static fn (mixed $litId): int => (int) $litId)
            ->unique()
            ->values()
            ->all();

        return Lit::query()
            ->with('salle:id,code,name')
            ->where('is_active', true)
            ->when(
                $salleId && $salleId > 0,
                static fn (Builder $query): Builder => $query->where('salle_id', $salleId)
            )
            ->when($search !== '', function (Builder $query) use ($search): void {
                $likeSearch = sprintf('%%%s%%', $search);

                $query->where(function (Builder $scopedQuery) use ($likeSearch): void {
                    $scopedQuery
                        ->where('code', 'like', $likeSearch)
                        ->orWhereHas('salle', function (Builder $salleQuery) use ($likeSearch): void {
                            $salleQuery
                                ->where('code', 'like', $likeSearch)
                                ->orWhere('name', 'like', $likeSearch);
                        });
                });
            })
            ->where(function (Builder $query) use ($occupiedLitIds, $currentLitId): void {
                $query->where(function (Builder $availableQuery) use ($occupiedLitIds): void {
                    $availableQuery
                        ->whereNotIn('status', self::UNAVAILABLE_LIT_STATUSES);

                    if ($occupiedLitIds !== []) {
                        $availableQuery->whereNotIn('id', $occupiedLitIds);
                    }
                });

                if ($currentLitId !== null) {
                    $query->orWhere('id', $currentLitId);
                }
            })
            ->orderBy('salle_id')
            ->orderBy('code')
            ->get();
    }

    public function syncAfterAdmissionSaved(Admission $admission, ?int $previousLitId = null): void
    {
        $currentLitId = $admission->lit_id ? (int) $admission->lit_id : null;

        if ($previousLitId !== null && $previousLitId !== $currentLitId) {
            $this->releaseIfUnused($previousLitId);
        }

        if ($currentLitId === null) {
            return;
        }

        if ($this->isActiveAdmission($admission)) {
            Lit::query()
                ->whereKey($currentLitId)
                ->where('is_active', true)
                ->whereNotIn('status', self::UNAVAILABLE_LIT_STATUSES)
                ->update([
                    'status' => 'occupe',
                ]);

            return;
        }

        $this->releaseIfUnused($currentLitId);
    }

    public function releaseIfUnused(?int $litId): void
    {
        if ($litId === null) {
            return;
        }

        $hasActiveAdmissions = Admission::query()
            ->where('lit_id', $litId)
            ->where('status', '!=', AdmissionStatus::Sortie->value)
            ->exists();

        if (! $hasActiveAdmissions) {
            Lit::query()
                ->whereKey($litId)
                ->where('status', 'occupe')
                ->update([
                    'status' => 'disponible',
                ]);
        }
    }

    private function isActiveAdmission(Admission $admission): bool
    {
        $status = $admission->status instanceof AdmissionStatus
            ? $admission->status->value
            : (string) $admission->status;

        return $status !== AdmissionStatus::Sortie->value;
    }
}
