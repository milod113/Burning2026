<?php

namespace App\Observers;

use App\Models\Admission;
use App\Services\LitAssignmentService;

class AdmissionObserver
{
    public function __construct(
        private readonly LitAssignmentService $litAssignmentService
    ) {
    }

    public function saved(Admission $admission): void
    {
        $previousLitId = $admission->wasRecentlyCreated
            ? null
            : ($admission->getOriginal('lit_id') ? (int) $admission->getOriginal('lit_id') : null);

        $this->litAssignmentService->syncAfterAdmissionSaved($admission, $previousLitId);
    }

    public function deleted(Admission $admission): void
    {
        $litId = $admission->lit_id ? (int) $admission->lit_id : null;

        $this->litAssignmentService->releaseIfUnused($litId);
    }
}
