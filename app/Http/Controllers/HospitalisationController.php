<?php

namespace App\Http\Controllers;

use App\Models\Admission;
use App\Models\Patient;
use App\Services\LitAssignmentService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HospitalisationController extends Controller
{
    /**
     * @var array<int, string>
     */
    private const STATUS_OPTIONS = ['urgences', 'rea', 'bloc', 'sortie'];

    public function __construct(
        private readonly LitAssignmentService $litAssignmentService
    ) {
    }

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(self::STATUS_OPTIONS)],
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date', 'after_or_equal:from'],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));

        $hospitalisations = Admission::query()
            ->with([
                'patient:id,ipp,first_name,last_name,birth_date,gender',
                'lit:id,salle_id,code,status',
                'lit.salle:id,code,name',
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
                ! empty($filters['status']),
                static fn (Builder $query): Builder => $query->where('status', $filters['status'])
            )
            ->when(
                ! empty($filters['from']),
                static fn (Builder $query): Builder => $query->whereDate('admitted_at', '>=', $filters['from'])
            )
            ->when(
                ! empty($filters['to']),
                static fn (Builder $query): Builder => $query->whereDate('admitted_at', '<=', $filters['to'])
            )
            ->orderByDesc('admitted_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Admission $admission): array => $this->mapHospitalisation($admission));

        $canManage = $request->user()?->hasAnyRole(['secretaire', 'reanimateur', 'chirurgien']) ?? false;

        return Inertia::render('Hospitalisations/Index', [
            'hospitalisations' => $hospitalisations,
            'filters' => [
                'search' => $search,
                'status' => $filters['status'] ?? '',
                'from' => $filters['from'] ?? '',
                'to' => $filters['to'] ?? '',
            ],
            'statusOptions' => self::STATUS_OPTIONS,
            'canManage' => $canManage,
        ]);
    }

    public function create(Request $request): Response
    {
        $initialPatientId = (int) $request->query('patient_id', 0);

        return Inertia::render('Hospitalisations/Create', [
            'patients' => $this->patientOptions(),
            'statusOptions' => self::STATUS_OPTIONS,
            'initialPatientId' => $initialPatientId > 0 ? $initialPatientId : null,
            'availableLits' => $this->mapAvailableLits(
                $this->litAssignmentService->availableLits()
            ),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateHospitalisationData($request);
        $hospitalisation = DB::transaction(
            static fn () => Admission::query()->create($validated)
        );

        return redirect()
            ->route('hospitalisations.show', $hospitalisation)
            ->with('success', 'Hospitalisation enregistree avec succes.');
    }

    public function show1(Request $request, Admission $hospitalisation): Response
    {
        $hospitalisation->load([
            'patient:id,ipp,first_name,last_name,birth_date,gender',
            'lit:id,salle_id,code,status',
            'lit.salle:id,code,name',
        ]);
        $hospitalisation->loadCount(['fluidLogs', 'burnInjuries', 'woundPhotos']);

        $canManage = $request->user()?->hasAnyRole(['secretaire', 'reanimateur', 'chirurgien']) ?? false;
        $canSeePatient = $request->user()?->hasAnyRole(['secretaire', 'reanimateur', 'chirurgien']) ?? false;

        return Inertia::render('Hospitalisations/Show', [
            'hospitalisation' => $this->mapHospitalisation($hospitalisation, true),
            'canManage' => $canManage,
            'canSeePatient' => $canSeePatient,
        ]);
    }

    public function edit(Admission $hospitalisation): Response
    {
        $hospitalisation->load([
            'patient:id,ipp,first_name,last_name,birth_date,gender',
            'lit:id,salle_id,code,status',
            'lit.salle:id,code,name',
        ]);

        return Inertia::render('Hospitalisations/Edit', [
            'hospitalisation' => $this->mapHospitalisation($hospitalisation),
            'patients' => $this->patientOptions(),
            'statusOptions' => self::STATUS_OPTIONS,
            'availableLits' => $this->mapAvailableLits(
                $this->litAssignmentService->availableLits($hospitalisation)
            ),
        ]);
    }

    public function update(Request $request, Admission $hospitalisation): RedirectResponse
    {
        $validated = $this->validateHospitalisationData($request, $hospitalisation);
        DB::transaction(static function () use ($hospitalisation, $validated): void {
            $hospitalisation->update($validated);
        });

        return redirect()
            ->route('hospitalisations.show', $hospitalisation)
            ->with('success', 'Hospitalisation mise a jour avec succes.');
    }

    public function destroy(Admission $hospitalisation): RedirectResponse
    {
        DB::transaction(static function () use ($hospitalisation): void {
            $hospitalisation->delete();
        });

        return redirect()
            ->route('hospitalisations.index')
            ->with('success', 'Hospitalisation supprimee avec succes.');
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function patientOptions(): array
    {
        return Patient::query()
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->get(['id', 'ipp', 'first_name', 'last_name', 'birth_date'])
            ->map(static fn (Patient $patient): array => [
                'id' => $patient->id,
                'ipp' => $patient->ipp,
                'full_name' => trim(sprintf('%s %s', $patient->last_name, $patient->first_name)),
                'birth_date' => $patient->birth_date?->toDateString(),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function validateHospitalisationData(Request $request, ?Admission $hospitalisation = null): array
    {
        return $request->validate([
            'patient_id' => ['required', 'exists:patients,id'],
            'lit_id' => [
                'required',
                'integer',
                'exists:lits,id',
                function (string $attribute, mixed $value, \Closure $fail) use ($hospitalisation): void {
                    $litId = (int) $value;

                    if (! $this->litAssignmentService->isAssignable($litId, $hospitalisation)) {
                        $fail('Le lit selectionne n est pas disponible.');
                    }
                },
            ],
            'visit_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('admissions', 'visit_number')->ignore($hospitalisation?->id),
            ],
            'weight_kg' => ['required', 'numeric', 'between:0,999.99'],
            'height_cm' => ['required', 'integer', 'between:30,300'],
            'burn_occurred_at' => ['required', 'date'],
            'admitted_at' => ['required', 'date', 'after_or_equal:burn_occurred_at'],
            'tbsa_percentage' => ['required', 'numeric', 'between:0,100'],
            'inhalation_injury' => ['sometimes', 'boolean'],
            'status' => ['required', Rule::in(self::STATUS_OPTIONS)],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapHospitalisation(Admission $admission, bool $withCounts = false): array
    {
        return [
            'id' => $admission->id,
            'visit_number' => $admission->visit_number,
            'status' => $admission->status->value,
            'admitted_at' => $admission->admitted_at?->toIso8601String(),
            'burn_occurred_at' => $admission->burn_occurred_at?->toIso8601String(),
            'days_since_burn' => $admission->days_since_burn,
            'weight_kg' => (float) $admission->weight_kg,
            'height_cm' => $admission->height_cm,
            'tbsa_percentage' => (float) $admission->tbsa_percentage,
            'inhalation_injury' => (bool) $admission->inhalation_injury,
            'lit' => $admission->lit ? [
                'id' => $admission->lit->id,
                'code' => $admission->lit->code,
                'status' => $admission->lit->status,
                'salle' => [
                    'id' => $admission->lit->salle?->id,
                    'code' => $admission->lit->salle?->code,
                    'name' => $admission->lit->salle?->name,
                ],
            ] : null,
            'patient' => [
                'id' => $admission->patient?->id,
                'ipp' => $admission->patient?->ipp,
                'first_name' => $admission->patient?->first_name,
                'last_name' => $admission->patient?->last_name,
                'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
                'birth_date' => $admission->patient?->birth_date?->toDateString(),
                'gender' => $admission->patient?->gender,
            ],
            'counts' => $withCounts ? [
                'fluid_logs' => (int) ($admission->fluid_logs_count ?? 0),
                'burn_injuries' => (int) ($admission->burn_injuries_count ?? 0),
                'wound_photos' => (int) ($admission->wound_photos_count ?? 0),
            ] : null,
        ];
    }

    /**
     * @param  \Illuminate\Support\Collection<int, \App\Models\Lit>  $lits
     * @return array<int, array<string, mixed>>
     */
    private function mapAvailableLits(\Illuminate\Support\Collection $lits): array
    {
        return $lits
            ->map(static fn (\App\Models\Lit $lit): array => [
                'id' => $lit->id,
                'code' => $lit->code,
                'status' => $lit->status,
                'salle' => [
                    'id' => $lit->salle?->id,
                    'code' => $lit->salle?->code,
                    'name' => $lit->salle?->name,
                ],
            ])
            ->values()
            ->all();
    }




public function show(Request $request, Admission $hospitalisation): Response
{
    $hospitalisation->load([
        // Patient + bed
        'patient:id,ipp,first_name,last_name,birth_date,gender',
        'lit:id,salle_id,code,status',
        'lit.salle:id,code,name',

        // HasOne
        'initialAssessment',
        'treatmentPlan',
        'burnAnamnese',

        // HasMany
        'burnInjuries',
        'fluidLogs',
        'woundPhotos',
        'respiratoryAssessments',

        // ✅ Observations + user
        'observations.user:id,name',
    ]);

    $hospitalisation->loadCount([
        'fluidLogs',
        'burnInjuries',
        'woundPhotos',
        'respiratoryAssessments',
        'observations',
    ]);

    $user = $request->user();

    $canManage = $user?->hasAnyRole(['secretaire', 'reanimateur', 'chirurgien']) ?? false;
    $canSeePatient = $user?->hasAnyRole(['secretaire', 'reanimateur', 'chirurgien']) ?? false;

    return Inertia::render('Hospitalisations/Show', [
        'hospitalisation' => $this->mapAdmissionForShow($hospitalisation),
        'canManage' => $canManage,
        'canSeePatient' => $canSeePatient,
    ]);
}

private function mapAdmissionForShow(Admission $a): array
{
    // Observations ordered
    $observations = $a->observations
        ->sortByDesc(fn ($o) => $o->observed_at ?? $o->created_at)
        ->values();

    // Counts by category
    $observationCountsByCategory = $observations
        ->groupBy(fn ($o) => $o->category ?? 'Non catégorisé')
        ->map(fn ($group) => $group->count())
        ->toArray();

    $criticalCount = $observations->where('is_critical', true)->count();

    // Evolution notes counts
    $evolutionNotes = $observations->where('category', 'evolution')->values();
    $evolutionTotal = $evolutionNotes->count();
    $evolutionCritical = $evolutionNotes->where('is_critical', true)->count();

    return [
        'id' => $a->id,
        'visit_number' => $a->visit_number,

        // enum safe
        'status' => $a->status?->value,

        'tbsa_percentage' => $a->tbsa_percentage,
        'weight_kg' => $a->weight_kg,
        'height_cm' => $a->height_cm,
        'burn_occurred_at' => optional($a->burn_occurred_at)?->toISOString(),
        'admitted_at' => optional($a->admitted_at)?->toISOString(),
        'days_since_burn' => $a->days_since_burn,
        'inhalation_injury' => $a->inhalation_injury,

        // Initial evaluation fields (admissions table)
        'glasgow_score' => $a->glasgow_score,
        'general_state' => $a->general_state,
        'systolic_bp' => $a->systolic_bp,
        'diastolic_bp' => $a->diastolic_bp,
        'heart_rate' => $a->heart_rate,
        'resp_rate' => $a->resp_rate,
        'temperature' => $a->temperature,
        'spo2' => $a->spo2,
        'pain_eva' => $a->pain_eva,
        'psychological_state' => $a->psychological_state,

        // Respiratory fields (admissions table)
        'airway_burn_signs' => $a->airway_burn_signs,
        'soot_in_nostrils_or_mouth' => $a->soot_in_nostrils_or_mouth,
        'hoarseness_or_dysphonia' => $a->hoarseness_or_dysphonia,
        'dyspnea' => $a->dyspnea,
        'oxygen_therapy_needed' => $a->oxygen_therapy_needed,
        'oxygen_flow_lpm' => $a->oxygen_flow_lpm,
        'sooty_sputum_or_hemoptysis' => $a->sooty_sputum_or_hemoptysis,
        'abg_ph' => $a->abg_ph,
        'abg_pco2' => $a->abg_pco2,
        'abg_po2' => $a->abg_po2,
        'abg_hco3' => $a->abg_hco3,
        'chest_xray_results' => $a->chest_xray_results,

        // Patient
        'patient' => $a->patient ? [
            'id' => $a->patient->id,
            'ipp' => $a->patient->ipp,
            'first_name' => $a->patient->first_name,
            'last_name' => $a->patient->last_name,
            'birth_date' => optional($a->patient->birth_date)?->format('Y-m-d'),
            'gender' => $a->patient->gender,
        ] : null,

        // Lit
        'lit' => $a->lit ? [
            'id' => $a->lit->id,
            'code' => $a->lit->code,
            'status' => $a->lit->status,
            'salle' => $a->lit->salle ? [
                'id' => $a->lit->salle->id,
                'code' => $a->lit->salle->code,
                'name' => $a->lit->salle->name,
            ] : null,
        ] : null,

        // Counts
        'counts' => [
            'fluid_logs' => $a->fluid_logs_count ?? 0,
            'burn_injuries' => $a->burn_injuries_count ?? 0,
            'wound_photos' => $a->wound_photos_count ?? 0,
            'respiratory_assessments' => $a->respiratory_assessments_count ?? 0,

            // observations
            'observations_total' => $a->observations_count ?? 0,
            'observations_critical' => $criticalCount,
            'observations_by_category' => $observationCountsByCategory,

            // evolution notes
            'observations_evolution_total' => $evolutionTotal,
            'observations_evolution_critical' => $evolutionCritical,
        ],

        // Observations list (structured + evolution fields)
        'observations' => $observations->map(fn ($o) => [
            'id' => $o->id,
            'category' => $o->category,
            'observed_at' => optional($o->observed_at)?->toISOString(),
            'is_critical' => $o->is_critical,

            // standard note (still useful as summary)
            'note' => $o->note,

            // ✅ evolution structured fields
            'clinical_evaluation' => $o->clinical_evaluation,
            'vitals' => $o->vitals,
            'treatment_changes' => $o->treatment_changes,
            'doctor_comment' => $o->doctor_comment,

            'user' => $o->user ? [
                'id' => $o->user->id,
                'name' => $o->user->name,
            ] : null,
        ])->toArray(),

        // HasOne modules
        'treatment_plan' => $a->treatmentPlan,
        'burn_anamnese' => $a->burnAnamnese,
        'initial_assessment' => $a->initialAssessment,
    ];
}





}
