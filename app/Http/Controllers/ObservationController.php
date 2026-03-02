<?php

namespace App\Http\Controllers;

use App\Events\CriticalVitalSign;
use App\Models\Admission;
use App\Models\Observation;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ObservationController extends Controller
{
    /**
     * @var array<int, string>
     */
    private const STATUS_OPTIONS = ['urgences', 'rea', 'bloc', 'sortie'];

    /**
     * @var array<int, string>
     */
    private const CATEGORY_OPTIONS = ['medicale', 'infirmiere', 'chirurgicale', 'transmission','evolution'];



public function index(Request $request): Response
{
    $filters = $request->validate([
        'search' => ['nullable', 'string', 'max:100'],
        'status' => ['nullable', Rule::in(self::STATUS_OPTIONS)],
        'category' => ['nullable', Rule::in(self::CATEGORY_OPTIONS)],
        'critical' => ['nullable', Rule::in(['0', '1'])],
        'admission_id' => ['nullable', 'integer'],
    ]);

    $search = trim((string) ($filters['search'] ?? ''));
    $status = (string) ($filters['status'] ?? '');
    $category = (string) ($filters['category'] ?? '');
    $critical = (string) ($filters['critical'] ?? '');
    $requestedAdmissionId = (int) ($filters['admission_id'] ?? 0);

    // Left list (light query)
    $admissions = Admission::query()
        ->with([
            'patient:id,ipp,first_name,last_name',
            'observations' => fn ($query) => $query
                ->select('id', 'admission_id', 'is_critical', 'category', 'observed_at')
                ->latest('observed_at')
                ->limit(20),
        ])
        ->when($search !== '', function (Builder $query) use ($search): void {
            $likeSearch = sprintf('%%%s%%', $search);

            $query->where(function (Builder $scopedQuery) use ($likeSearch): void {
                $scopedQuery
                    ->where('visit_number', 'like', $likeSearch)
                    ->orWhereHas('patient', function (Builder $patientQuery) use ($likeSearch): void {
                        $patientQuery
                            ->where('ipp', 'like', $likeSearch)
                            ->orWhere('first_name', 'like', $likeSearch)
                            ->orWhere('last_name', 'like', $likeSearch);
                    });
            });
        })
        ->when(
            $status !== '',
            static fn (Builder $query): Builder => $query->where('status', $status)
        )
        ->when(
            $category !== '',
            static fn (Builder $query): Builder => $query->whereHas(
                'observations',
                static fn (Builder $observationQuery): Builder => $observationQuery->where('category', $category)
            )
        )
        ->when(
            $critical !== '',
            static fn (Builder $query): Builder => $query->whereHas(
                'observations',
                static fn (Builder $observationQuery): Builder => $observationQuery->where('is_critical', $critical === '1')
            )
        )
        ->orderByDesc('admitted_at')
        ->paginate(20)
        ->withQueryString();

    $list = $admissions->getCollection()
        ->map(fn (Admission $admission): array => [
            'id' => $admission->id,
            'visit_number' => $admission->visit_number,
            'status' => $admission->status->value,
            'patient' => [
                'ipp' => $admission->patient?->ipp,
                'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
            ],
            'observations_count' => $admission->observations->count(),
            'critical_count' => $admission->observations->where('is_critical', true)->count(),
            'latest_observed_at' => $admission->observations->first()?->observed_at?->toIso8601String(),
        ])
        ->values();

    $selectedAdmissionId = $requestedAdmissionId > 0
        ? $requestedAdmissionId
        : (int) ($list->first()['id'] ?? 0);

    $selectedAdmission = null;

    // Right panel (needs full obs fields including new ones)
    if ($selectedAdmissionId > 0) {
        $selectedAdmission = Admission::query()
            ->with([
                'patient:id,ipp,first_name,last_name',
                'observations' => fn ($query) => $query
                    ->select([
                        'id',
                        'admission_id',
                        'user_id',
                        'category',
                        'observed_at',
                        'is_critical',
                        'note',

                        // ✅ NEW FIELDS (Option B)
                        'clinical_evaluation',
                        'vitals',
                        'treatment_changes',
                        'doctor_comment',

                        'created_at',
                    ])
                    ->with('user:id,name,role')
                    ->latest('observed_at')
                    ->limit(100),
            ])
            ->find($selectedAdmissionId);
    }

    return Inertia::render('Observations/Index', [
        'admissions' => [
            ...$admissions->toArray(),
            'data' => $list->all(),
        ],
        'filters' => [
            'search' => $search,
            'status' => $status,
            'category' => $category,
            'critical' => $critical,
            'admission_id' => $selectedAdmission?->id,
        ],
        'statusOptions' => self::STATUS_OPTIONS,
        'categoryOptions' => self::CATEGORY_OPTIONS,
        'selectedAdmission' => $selectedAdmission ? $this->mapSelectedAdmission($selectedAdmission) : null,
    ]);
}




public function store(Request $request, Admission $hospitalisation): RedirectResponse
{
    $validated = $request->validate([
        'category' => ['required', Rule::in(self::CATEGORY_OPTIONS)],
        'observed_at' => ['required', 'date'],
        'is_critical' => ['nullable', 'boolean'],

        // ✅ note becomes optional if category = evolution
        'note' => ['nullable', 'string', 'max:5000'],

        // ✅ new fields
        'clinical_evaluation' => ['nullable', 'string', 'max:10000'],
        'vitals' => ['nullable', 'string', 'max:2000'],
        'treatment_changes' => ['nullable', 'string', 'max:10000'],
        'doctor_comment' => ['nullable', 'string', 'max:10000'],
    ]);

    // ✅ If not evolution => require note
    if (($validated['category'] ?? null) !== 'evolution' && empty($validated['note'])) {
        return back()
            ->withErrors(['note' => 'Le champ note est obligatoire pour cette catégorie.'])
            ->withInput();
    }

    // ✅ If evolution and note empty, build a short summary (optional)
    $noteSummary = $validated['note'] ?? null;
    if (($validated['category'] ?? null) === 'evolution' && !$noteSummary) {
        $parts = array_filter([
            $validated['clinical_evaluation'] ?? null,
            $validated['vitals'] ?? null,
            $validated['treatment_changes'] ?? null,
            $validated['doctor_comment'] ?? null,
        ]);

        $noteSummary = $parts ? mb_substr(implode(' | ', $parts), 0, 5000) : null;
    }

    $observation = $hospitalisation->observations()->create([
        'user_id' => $request->user()?->id,
        'category' => $validated['category'],
        'observed_at' => $validated['observed_at'],
        'is_critical' => $request->boolean('is_critical'),

        // ✅ note (summary or normal note)
        'note' => $noteSummary,

        // ✅ new fields saved
        'clinical_evaluation' => $validated['clinical_evaluation'] ?? null,
        'vitals' => $validated['vitals'] ?? null,
        'treatment_changes' => $validated['treatment_changes'] ?? null,
        'doctor_comment' => $validated['doctor_comment'] ?? null,
    ]);

    if ($observation->is_critical) {
        CriticalVitalSign::dispatch(
            $hospitalisation->id,
            'Observation critique signalee',
            [
                'visit_number' => $hospitalisation->visit_number,
                'category' => $observation->category,
                'observed_at' => $observation->observed_at?->toIso8601String(),
            ]
        );
    }

    return redirect()
        ->route('modules.observations', ['admission_id' => $hospitalisation->id])
        ->with('success', 'Observation enregistrée avec succès.');
}


    /**
     * @return array<string, mixed>
     */
  private function mapSelectedAdmission(Admission $admission): array
{
    return [
        'id' => $admission->id,
        'visit_number' => $admission->visit_number,
        'status' => $admission->status->value,
        'patient' => [
            'ipp' => $admission->patient?->ipp,
            'full_name' => trim(sprintf(
                '%s %s',
                $admission->patient?->last_name,
                $admission->patient?->first_name
            )),
        ],
        'observations' => $admission->observations
            ->map(static fn (Observation $observation): array => [
                'id' => $observation->id,
                'category' => $observation->category,
                'observed_at' => $observation->observed_at?->toIso8601String(),
                'is_critical' => (bool) $observation->is_critical,

                // ✅ always keep note for non-evolution, and as fallback
                'note' => $observation->note,

                // ✅ NEW FIELDS (Option B: evolution)
                'clinical_evaluation' => $observation->clinical_evaluation,
                'vitals' => $observation->vitals,
                'treatment_changes' => $observation->treatment_changes,
                'doctor_comment' => $observation->doctor_comment,

                'author' => [
                    'name' => $observation->user?->name ?? 'N/A',
                    // role may be enum or string depending on your User model
                    'role' => is_object($observation->user?->role)
                        ? ($observation->user->role?->value)
                        : ($observation->user?->role),
                ],
            ])
            ->values()
            ->all(),
    ];
}

}
