<?php

namespace App\Http\Controllers;

use App\Enums\BurnDegree;
use App\Models\Admission;
use App\Services\ResuscitationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BurnCareController extends Controller
{
    /**
     * @var array<int, string>
     */
    private const STATUS_OPTIONS = ['urgences', 'rea', 'bloc', 'sortie'];

    /**
     * @var array<int, string>
     */
    private const DEGREE_OPTIONS = ['1st', '2nd_superficial', '2nd_deep', '3rd'];

    /**
     * @var array<int, string>
     */
    private const DEGREE_OPTIONS_WITH_DONOR = ['1st', '2nd_superficial', '2nd_deep', '3rd', 'donor'];

    /**
     * @var array<int, string>
     */
    private const RESPIRATORY_SEVERITY_OPTIONS = ['stable', 'surveillance', 'critique'];

    public function burnsIndex(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(self::STATUS_OPTIONS)],
            'degree' => ['nullable', Rule::in(self::DEGREE_OPTIONS)],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));
        $status = (string) ($filters['status'] ?? '');
        $degree = (string) ($filters['degree'] ?? '');

        $admissions = Admission::query()
            ->with([
                'patient:id,ipp,first_name,last_name',
                'burnInjuries:id,admission_id,body_part,degree,surface_area',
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
                $degree !== '',
                static fn (Builder $query): Builder => $query->whereHas(
                    'burnInjuries',
                    static fn (Builder $burnQuery): Builder => $burnQuery->where('degree', $degree)
                )
            )
            ->orderByDesc('admitted_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Admission $admission): array => $this->mapBurnAdmission($admission));

        return Inertia::render('Brulures/Index', [
            'admissions' => $admissions,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'degree' => $degree,
            ],
            'statusOptions' => self::STATUS_OPTIONS,
            'degreeOptions' => self::DEGREE_OPTIONS,
        ]);
    }

    public function showBurnMap(Admission $hospitalisation): Response
    {
        $hospitalisation->load([
            'patient:id,ipp,first_name,last_name',
            'burnInjuries:id,admission_id,body_part,degree,surface_area',
        ]);

        $zones = $hospitalisation->burnInjuries
            ->sortBy('body_part')
            ->values()
            ->map(fn ($injury): array => [
                'body_part' => $injury->body_part,
                'degree' => $this->normalizeDegree($injury->degree),
                'surface_area' => (float) $injury->surface_area,
            ])
            ->all();

        return Inertia::render('Brulures/Show', [
            'hospitalisation' => [
                'id' => $hospitalisation->id,
                'visit_number' => $hospitalisation->visit_number,
                'status' => $hospitalisation->status->value,
                'tbsa_percentage' => (float) $hospitalisation->tbsa_percentage,
                'inhalation_injury' => (bool) $hospitalisation->inhalation_injury,
                'patient' => [
                    'id' => $hospitalisation->patient?->id,
                    'ipp' => $hospitalisation->patient?->ipp,
                    'full_name' => trim(sprintf('%s %s', $hospitalisation->patient?->last_name, $hospitalisation->patient?->first_name)),
                ],
                'classification' => $this->buildClassification($hospitalisation),
            ],
            'zones' => $zones,
            'degreeOptions' => self::DEGREE_OPTIONS_WITH_DONOR,
        ]);
    }

    public function updateBurnMap(Request $request, Admission $hospitalisation): RedirectResponse
    {
        $validated = $request->validate([
            'zones' => ['nullable', 'array'],
            'zones.*.body_part' => ['required', 'string', 'max:120', 'distinct'],
            'zones.*.degree' => ['required', Rule::in(self::DEGREE_OPTIONS_WITH_DONOR)],
            'zones.*.surface_area' => ['required', 'numeric', 'between:0,100'],
        ]);

        $zones = collect($validated['zones'] ?? [])
            ->map(static fn (array $zone): array => [
                'body_part' => (string) $zone['body_part'],
                'degree' => (string) $zone['degree'],
                'surface_area' => round((float) $zone['surface_area'], 2),
            ])
            ->unique('body_part')
            ->values();

        $persistableZones = $zones
            ->filter(
                static fn (array $zone): bool => in_array($zone['degree'], self::DEGREE_OPTIONS, true)
            )
            ->values();

        $tbsaPercentage = round((float) $persistableZones->sum('surface_area'), 2);
        $tbsaPercentage = max(0, min(100, $tbsaPercentage));

        DB::transaction(function () use ($hospitalisation, $persistableZones, $tbsaPercentage): void {
            $hospitalisation->burnInjuries()->delete();

            if ($persistableZones->isNotEmpty()) {
                $hospitalisation->burnInjuries()->createMany($persistableZones->all());
            }

            $hospitalisation->update([
                'tbsa_percentage' => $tbsaPercentage,
            ]);
        });

        return redirect()
            ->route('modules.brulures.show', $hospitalisation)
            ->with('success', 'Cartographie des brulures mise a jour.');
    }

    public function classifications(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(self::STATUS_OPTIONS)],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));
        $status = (string) ($filters['status'] ?? '');

        $admissions = Admission::query()
            ->with([
                'patient:id,ipp,first_name,last_name',
                'burnInjuries:id,admission_id,body_part,degree,surface_area',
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
            ->orderByDesc('admitted_at')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Admission $admission): array => $this->mapBurnAdmission($admission));

        return Inertia::render('Brulures/Classifications', [
            'admissions' => $admissions,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
            'statusOptions' => self::STATUS_OPTIONS,
        ]);
    }

    public function evaluationInitiale(Request $request, ResuscitationService $resuscitationService): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(self::STATUS_OPTIONS)],
            'admission_id' => ['nullable', 'integer'],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));
        $status = (string) ($filters['status'] ?? '');
        $requestedAdmissionId = (int) ($filters['admission_id'] ?? 0);

        $admissions = Admission::query()
            ->with('patient:id,ipp,first_name,last_name')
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
            ->orderByDesc('admitted_at')
            ->paginate(20)
            ->withQueryString();

        $list = $admissions->getCollection()
            ->map(fn (Admission $admission): array => [
                'id' => $admission->id,
                'visit_number' => $admission->visit_number,
                'status' => $admission->status->value,
                'tbsa_percentage' => (float) $admission->tbsa_percentage,
                'inhalation_injury' => (bool) $admission->inhalation_injury,
                'patient' => [
                    'ipp' => $admission->patient?->ipp,
                    'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
                ],
            ])
            ->values();

        $selectedAdmissionId = $requestedAdmissionId > 0
            ? $requestedAdmissionId
            : (int) ($list->first()['id'] ?? 0);

        $selectedAdmission = null;

        if ($selectedAdmissionId > 0) {
            $selectedAdmission = Admission::query()
                ->with('patient:id,ipp,first_name,last_name')
                ->find($selectedAdmissionId);
        }

        return Inertia::render('Brulures/EvaluationInitiale', [
            'admissions' => [
                ...$admissions->toArray(),
                'data' => $list->all(),
            ],
            'filters' => [
                'search' => $search,
                'status' => $status,
                'admission_id' => $selectedAdmission?->id,
            ],
            'statusOptions' => self::STATUS_OPTIONS,
            'selectedAdmission' => $selectedAdmission
                ? $this->mapEvaluationAdmission($selectedAdmission, $resuscitationService)
                : null,
        ]);
    }

    public function photosInitiales(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(self::STATUS_OPTIONS)],
            'admission_id' => ['nullable', 'integer'],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));
        $status = (string) ($filters['status'] ?? '');
        $requestedAdmissionId = (int) ($filters['admission_id'] ?? 0);

        $admissions = Admission::query()
            ->with([
                'patient:id,ipp,first_name,last_name',
                'burnInjuries:id,admission_id,body_part,degree,surface_area',
                'woundPhotos' => fn ($query) => $query->orderByDesc('taken_at'),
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
            ->orderByDesc('admitted_at')
            ->paginate(20)
            ->withQueryString();

        $list = $admissions->getCollection()
            ->map(fn (Admission $admission): array => [
                'id' => $admission->id,
                'visit_number' => $admission->visit_number,
                'status' => $admission->status->value,
                'tbsa_percentage' => (float) $admission->tbsa_percentage,
                'patient' => [
                    'ipp' => $admission->patient?->ipp,
                    'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
                ],
                'has_j0_photo' => $admission->woundPhotos->contains(
                    static fn ($photo): bool => $photo->stage->value === 'J0_initial'
                ),
                'body_parts_count' => $admission->burnInjuries->count(),
            ])
            ->values();

        $selectedAdmissionId = $requestedAdmissionId > 0
            ? $requestedAdmissionId
            : (int) ($list->first()['id'] ?? 0);

        $selectedAdmission = null;

        if ($selectedAdmissionId > 0) {
            $selectedAdmission = Admission::query()
                ->with([
                    'patient:id,ipp,first_name,last_name',
                    'burnInjuries:id,admission_id,body_part,degree,surface_area',
                    'woundPhotos' => fn ($query) => $query->orderByDesc('taken_at'),
                ])
                ->find($selectedAdmissionId);
        }

        $canUpload = $request->user()?->hasAnyRole(['chirurgien', 'infirmier']) ?? false;

        return Inertia::render('Brulures/PhotosInitiales', [
            'admissions' => [
                ...$admissions->toArray(),
                'data' => $list->all(),
            ],
            'filters' => [
                'search' => $search,
                'status' => $status,
                'admission_id' => $selectedAdmission?->id,
            ],
            'statusOptions' => self::STATUS_OPTIONS,
            'selectedAdmission' => $selectedAdmission
                ? $this->mapPhotosAdmission($selectedAdmission)
                : null,
            'canUpload' => $canUpload,
        ]);
    }

  public function evaluationRespiratoire(Request $request): Response
{
    $filters = $request->validate([
        'search' => ['nullable', 'string', 'max:100'],
        'status' => ['nullable', Rule::in(self::STATUS_OPTIONS)],
        'admission_id' => ['nullable', 'integer'],
    ]);

    $search = trim((string) ($filters['search'] ?? ''));
    $status = (string) ($filters['status'] ?? '');
    $requestedAdmissionId = (int) ($filters['admission_id'] ?? 0);

    $admissions = Admission::query()
        ->with([
            'patient:id,ipp,first_name,last_name',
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
        ->orderByDesc('admitted_at')
        ->paginate(20)
        ->withQueryString();

    $list = $admissions->getCollection()
        ->map(static fn (Admission $admission): array => [
            'id' => $admission->id,
            'visit_number' => $admission->visit_number,
            'status' => $admission->status->value,
            'inhalation_injury' => (bool) $admission->inhalation_injury,
            'patient' => [
                'ipp' => $admission->patient?->ipp,
                'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
            ],

            // (optionnel) mini résumé respiratoire pour badge/list
            'respiratoire' => [
                'airway_burn_signs' => (bool) ($admission->airway_burn_signs ?? false),
                'oxygen_therapy_needed' => (bool) ($admission->oxygen_therapy_needed ?? false),
                'spo2' => $admission->spo2 ?? null,
            ],
        ])
        ->values();

    $selectedAdmissionId = $requestedAdmissionId > 0
        ? $requestedAdmissionId
        : (int) ($list->first()['id'] ?? 0);

    $selectedAdmission = null;

    if ($selectedAdmissionId > 0) {
        $selectedAdmission = Admission::query()
            ->with(['patient:id,ipp,first_name,last_name'])
            ->find($selectedAdmissionId);
    }

    return Inertia::render('Brulures/EvaluationRespiratoire', [
        'admissions' => [
            ...$admissions->toArray(),
            'data' => $list->all(),
        ],
        'filters' => [
            'search' => $search,
            'status' => $status,
            'admission_id' => $selectedAdmission?->id,
        ],
        'statusOptions' => self::STATUS_OPTIONS,

        // ✅ plus besoin de severityOptions si tu supprimes severity du front
        // 'severityOptions' => self::RESPIRATORY_SEVERITY_OPTIONS,

        'selectedAdmission' => $selectedAdmission ? [
            'id' => $selectedAdmission->id,
            'visit_number' => $selectedAdmission->visit_number,
            'status' => $selectedAdmission->status->value,
            'inhalation_injury' => (bool) $selectedAdmission->inhalation_injury,
            'patient' => [
                'ipp' => $selectedAdmission->patient?->ipp,
                'full_name' => trim(sprintf('%s %s', $selectedAdmission->patient?->last_name, $selectedAdmission->patient?->first_name)),
            ],

            // ✅ champs respiratoires (sur admissions)
            'airway_burn_signs' => (bool) ($selectedAdmission->airway_burn_signs ?? false),
            'soot_in_nostrils_or_mouth' => (bool) ($selectedAdmission->soot_in_nostrils_or_mouth ?? false),
            'hoarseness_or_dysphonia' => (bool) ($selectedAdmission->hoarseness_or_dysphonia ?? false),
            'dyspnea' => (bool) ($selectedAdmission->dyspnea ?? false),
            'oxygen_therapy_needed' => (bool) ($selectedAdmission->oxygen_therapy_needed ?? false),
            'oxygen_flow_lpm' => $selectedAdmission->oxygen_flow_lpm,
            'sooty_sputum_or_hemoptysis' => (bool) ($selectedAdmission->sooty_sputum_or_hemoptysis ?? false),

            'abg_ph' => $selectedAdmission->abg_ph,
            'abg_pco2' => $selectedAdmission->abg_pco2,
            'abg_po2' => $selectedAdmission->abg_po2,
            'abg_hco3' => $selectedAdmission->abg_hco3,

            'chest_xray_results' => $selectedAdmission->chest_xray_results,
        ] : null,
    ]);
}


    public function storeRespiratoryAssessment(Request $request, Admission $hospitalisation): RedirectResponse
    {
        $validated = $request->validate([
            'recorded_at' => ['required', 'date'],
            'airway_edema' => ['nullable', 'boolean'],
            'soot_exposure' => ['nullable', 'boolean'],
            'hoarseness' => ['nullable', 'boolean'],
            'stridor' => ['nullable', 'boolean'],
            'respiratory_rate' => ['nullable', 'integer', 'between:0,80'],
            'spo2_percentage' => ['nullable', 'numeric', 'between:0,100'],
            'carboxyhemoglobin_percentage' => ['nullable', 'numeric', 'between:0,100'],
            'pao2_fio2_ratio' => ['nullable', 'numeric', 'between:0,1000'],
            'intubation_recommended' => ['nullable', 'boolean'],
            'severity' => ['required', Rule::in(self::RESPIRATORY_SEVERITY_OPTIONS)],
            'notes' => ['nullable', 'string', 'max:5000'],
            'set_inhalation_injury' => ['nullable', 'boolean'],
        ]);

        $hospitalisation->respiratoryAssessments()->create([
            'recorded_at' => $validated['recorded_at'],
            'airway_edema' => $request->boolean('airway_edema'),
            'soot_exposure' => $request->boolean('soot_exposure'),
            'hoarseness' => $request->boolean('hoarseness'),
            'stridor' => $request->boolean('stridor'),
            'respiratory_rate' => $validated['respiratory_rate'] ?? null,
            'spo2_percentage' => $validated['spo2_percentage'] ?? null,
            'carboxyhemoglobin_percentage' => $validated['carboxyhemoglobin_percentage'] ?? null,
            'pao2_fio2_ratio' => $validated['pao2_fio2_ratio'] ?? null,
            'intubation_recommended' => $request->boolean('intubation_recommended'),
            'severity' => $validated['severity'],
            'notes' => $validated['notes'] ?? null,
        ]);

        if ($request->boolean('set_inhalation_injury')) {
            $hospitalisation->update([
                'inhalation_injury' => true,
            ]);
        }

        return redirect()
            ->route('modules.evaluation-respiratoire', [
                'admission_id' => $hospitalisation->id,
            ])
            ->with('success', 'Evaluation respiratoire enregistree.');
    }
public function updateEvaluationRespiratoire(Request $request, Admission $hospitalisation): RedirectResponse
{
    $validated = $request->validate([
        'airway_burn_signs' => ['nullable', 'boolean'],
        'soot_in_nostrils_or_mouth' => ['nullable', 'boolean'],
        'hoarseness_or_dysphonia' => ['nullable', 'boolean'],
        'dyspnea' => ['nullable', 'boolean'],
        'oxygen_therapy_needed' => ['nullable', 'boolean'],
        'oxygen_flow_lpm' => ['nullable', 'integer', 'min:0', 'max:50'],
        'sooty_sputum_or_hemoptysis' => ['nullable', 'boolean'],

        'abg_ph' => ['nullable', 'numeric', 'min:6.5', 'max:8.0'],
        'abg_pco2' => ['nullable', 'integer', 'min:0', 'max:200'],
        'abg_po2' => ['nullable', 'integer', 'min:0', 'max:600'],
        'abg_hco3' => ['nullable', 'numeric', 'min:0', 'max:80'],

        'chest_xray_results' => ['nullable', 'string', 'max:5000'],
    ]);

    // Normaliser les booleans
    $validated['airway_burn_signs'] = $request->boolean('airway_burn_signs');
    $validated['soot_in_nostrils_or_mouth'] = $request->boolean('soot_in_nostrils_or_mouth');
    $validated['hoarseness_or_dysphonia'] = $request->boolean('hoarseness_or_dysphonia');
    $validated['dyspnea'] = $request->boolean('dyspnea');
    $validated['oxygen_therapy_needed'] = $request->boolean('oxygen_therapy_needed');
    $validated['sooty_sputum_or_hemoptysis'] = $request->boolean('sooty_sputum_or_hemoptysis');

    if (! $validated['oxygen_therapy_needed']) {
        $validated['oxygen_flow_lpm'] = null;
    }

    $hospitalisation->update($validated);

    return redirect()
        ->route('modules.evaluation-respiratoire', [
            'admission_id' => $hospitalisation->id,
        ])
        ->with('success', 'Evaluation respiratoire mise a jour.');
}

  public function updateEvaluationInitiale(Request $request, Admission $hospitalisation): RedirectResponse
{
    $validated = $request->validate([
        'weight_kg' => ['required', 'numeric', 'between:0,999.99'],
        'height_cm' => ['required', 'integer', 'between:30,300'],
        'burn_occurred_at' => ['required', 'date'],
        'admitted_at' => ['required', 'date', 'after_or_equal:burn_occurred_at'],
        'tbsa_percentage' => ['required', 'numeric', 'between:0,100'],
        'inhalation_injury' => ['nullable', 'boolean'],
        'status' => ['required', Rule::in(self::STATUS_OPTIONS)],

        // ✅ Nouveaux champs "Évaluation initiale"
        'glasgow_score' => ['nullable', 'integer', 'min:0', 'max:15'],
        'general_state' => ['nullable', 'string', 'max:255'],

        // Tension artérielle (mmHg)
        'systolic_bp' => ['nullable', 'integer', 'min:0', 'max:400'],
        'diastolic_bp' => ['nullable', 'integer', 'min:0', 'max:300'],

        // Signes vitaux
        'heart_rate' => ['nullable', 'integer', 'min:0', 'max:300'],   // bpm
        'resp_rate' => ['nullable', 'integer', 'min:0', 'max:120'],    // resp/min
        'temperature' => ['nullable', 'numeric', 'min:25', 'max:45'],  // °C
        'spo2' => ['nullable', 'integer', 'min:0', 'max:100'],         // %

        // Douleur / Psycho
        'pain_eva' => ['nullable', 'integer', 'min:0', 'max:10'],       // 0-10
        'psychological_state' => ['nullable', 'string', 'max:255'],
    ]);

    // normalise le checkbox/boolean
    $validated['inhalation_injury'] = $request->boolean('inhalation_injury');

    $hospitalisation->update($validated);

    return redirect()
        ->route('modules.evaluation-initiale', [
            'admission_id' => $hospitalisation->id,
        ])
        ->with('success', 'Evaluation initiale mise a jour.');
}


    /**
     * @return array<string, mixed>
     */
    private function mapBurnAdmission(Admission $admission): array
    {
        $highestDegree = $this->getHighestDegree($admission->burnInjuries);
        $classification = $this->buildClassification($admission);

        return [
            'id' => $admission->id,
            'visit_number' => $admission->visit_number,
            'status' => $admission->status->value,
            'tbsa_percentage' => (float) $admission->tbsa_percentage,
            'inhalation_injury' => (bool) $admission->inhalation_injury,
            'patient' => [
                'ipp' => $admission->patient?->ipp,
                'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
            ],
            'injuries_count' => $admission->burnInjuries->count(),
            'highest_degree' => $highestDegree,
            'highest_degree_label' => $highestDegree ? $this->degreeLabel($highestDegree) : 'Non renseigne',
            'classification' => $classification,
        ];
    }

    /**
     * @return array{label: string, tone: string, rationale: string}
     */
    private function buildClassification(Admission $admission): array
    {
        $highestDegree = $this->getHighestDegree($admission->burnInjuries);
        $tbsa = (float) $admission->tbsa_percentage;
        $inhalation = (bool) $admission->inhalation_injury;

        $level = 'mineure';

        if (
            $inhalation
            || $tbsa >= 40
            || ($highestDegree === BurnDegree::Third->value && $tbsa >= 20)
        ) {
            $level = 'critique';
        } elseif ($tbsa >= 20 || $highestDegree === BurnDegree::Third->value) {
            $level = 'severe';
        } elseif ($tbsa >= 10 || $highestDegree === BurnDegree::SecondDeep->value) {
            $level = 'moderee';
        }

        $rationale = [];

        if ($tbsa > 0) {
            $rationale[] = sprintf('TBSA %.2f%%', $tbsa);
        }

        if ($highestDegree) {
            $rationale[] = sprintf('Degre max %s', $this->degreeLabel($highestDegree));
        }

        if ($inhalation) {
            $rationale[] = 'Atteinte inhalatoire';
        }

        return [
            'label' => strtoupper($level),
            'tone' => $level,
            'rationale' => implode(' | ', $rationale),
        ];
    }

    /**
     * @param  Collection<int, mixed>  $injuries
     */
    private function getHighestDegree(Collection $injuries): ?string
    {
        $weights = [
            BurnDegree::First->value => 1,
            BurnDegree::SecondSuperficial->value => 2,
            BurnDegree::SecondDeep->value => 3,
            BurnDegree::Third->value => 4,
        ];

        $selectedDegree = null;
        $selectedWeight = 0;

        foreach ($injuries as $injury) {
            $degree = $this->normalizeDegree($injury->degree);
            $weight = $weights[$degree] ?? 0;

            if ($weight > $selectedWeight) {
                $selectedWeight = $weight;
                $selectedDegree = $degree;
            }
        }

        return $selectedDegree;
    }

    /**
     * @return array<string, mixed>
     */
    private function mapEvaluationAdmission(Admission $admission, ResuscitationService $resuscitationService): array
    {
        $parkland = $resuscitationService->calculateParkland($admission);
        $first8hDeadline = $admission->burn_occurred_at?->copy()->addHours(8);

        return [
            'id' => $admission->id,
            'visit_number' => $admission->visit_number,
            'status' => $admission->status->value,
            'weight_kg' => (float) $admission->weight_kg,
            'height_cm' => $admission->height_cm,
            'burn_occurred_at' => $admission->burn_occurred_at?->toIso8601String(),
            'admitted_at' => $admission->admitted_at?->toIso8601String(),
            'tbsa_percentage' => (float) $admission->tbsa_percentage,
            'inhalation_injury' => (bool) $admission->inhalation_injury,
            'patient' => [
                'ipp' => $admission->patient?->ipp,
                'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
            ],
            'parkland' => [
                'total_24h' => (float) $parkland['total_24h'],
                'first_8h' => (float) $parkland['first_8h'],
                'next_16h' => (float) $parkland['next_16h'],
            ],
            'first_8h_deadline' => $first8hDeadline?->toIso8601String(),
            'minutes_until_first_8h_end' => $first8hDeadline
                ? now()->diffInMinutes($first8hDeadline, false)
                : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapPhotosAdmission(Admission $admission): array
    {
        return [
            'id' => $admission->id,
            'visit_number' => $admission->visit_number,
            'status' => $admission->status->value,
            'tbsa_percentage' => (float) $admission->tbsa_percentage,
            'patient' => [
                'ipp' => $admission->patient?->ipp,
                'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
            ],
            'body_parts' => $admission->burnInjuries
                ->pluck('body_part')
                ->unique()
                ->values()
                ->all(),
            'wound_photos' => $admission->woundPhotos
                ->map(static fn ($photo): array => [
                    'id' => $photo->id,
                    'body_part' => $photo->body_part,
                    'stage' => $photo->stage->value,
                    'image_url' => route('wound-photos.show', $photo->id),
                    'image_path' => $photo->image_path,
                    'notes' => $photo->notes,
                    'taken_at' => $photo->taken_at?->toIso8601String(),
                ])
                ->values()
                ->all(),
            'has_j0_photo' => $admission->woundPhotos->contains(
                static fn ($photo): bool => $photo->stage->value === 'J0_initial'
            ),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function mapLatestRespiratoryAssessment(Admission $admission): ?array
    {
        $latest = $admission->respiratoryAssessments->first();

        if (! $latest) {
            return null;
        }

        return [
            'recorded_at' => $latest->recorded_at?->toIso8601String(),
            'severity' => $latest->severity,
            'intubation_recommended' => (bool) $latest->intubation_recommended,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapRespiratoryAdmission(Admission $admission): array
    {
        return [
            'id' => $admission->id,
            'visit_number' => $admission->visit_number,
            'status' => $admission->status->value,
            'inhalation_injury' => (bool) $admission->inhalation_injury,
            'patient' => [
                'ipp' => $admission->patient?->ipp,
                'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
            ],
            'assessments' => $admission->respiratoryAssessments
                ->map(static fn ($assessment): array => [
                    'id' => $assessment->id,
                    'recorded_at' => $assessment->recorded_at?->toIso8601String(),
                    'airway_edema' => (bool) $assessment->airway_edema,
                    'soot_exposure' => (bool) $assessment->soot_exposure,
                    'hoarseness' => (bool) $assessment->hoarseness,
                    'stridor' => (bool) $assessment->stridor,
                    'respiratory_rate' => $assessment->respiratory_rate,
                    'spo2_percentage' => $assessment->spo2_percentage !== null ? (float) $assessment->spo2_percentage : null,
                    'carboxyhemoglobin_percentage' => $assessment->carboxyhemoglobin_percentage !== null
                        ? (float) $assessment->carboxyhemoglobin_percentage
                        : null,
                    'pao2_fio2_ratio' => $assessment->pao2_fio2_ratio !== null ? (float) $assessment->pao2_fio2_ratio : null,
                    'intubation_recommended' => (bool) $assessment->intubation_recommended,
                    'severity' => $assessment->severity,
                    'notes' => $assessment->notes,
                ])
                ->values()
                ->all(),
        ];
    }

    private function normalizeDegree(BurnDegree|string|null $degree): string
    {
        if ($degree instanceof BurnDegree) {
            return $degree->value;
        }

        return (string) $degree;
    }

    private function degreeLabel(string $degree): string
    {
        return match ($degree) {
            BurnDegree::First->value => '1er degre',
            BurnDegree::SecondSuperficial->value => '2eme superficiel',
            BurnDegree::SecondDeep->value => '2eme profond',
            BurnDegree::Third->value => '3eme degre',
            default => $degree,
        };
    }


public function planTraitement(Request $request): \Inertia\Response
{
    $filters = $request->validate([
        'search' => ['nullable', 'string', 'max:100'],
        'status' => ['nullable', Rule::in(self::STATUS_OPTIONS)],
        'admission_id' => ['nullable', 'integer'],
    ]);

    $search = trim((string) ($filters['search'] ?? ''));
    $status = (string) ($filters['status'] ?? '');
    $requestedAdmissionId = (int) ($filters['admission_id'] ?? 0);

    $admissions = Admission::query()
        ->with(['patient:id,ipp,first_name,last_name'])
        ->when($search !== '', function (Builder $query) use ($search): void {
            $likeSearch = sprintf('%%%s%%', $search);

            $query->where(function (Builder $q) use ($likeSearch): void {
                $q->where('visit_number', 'like', $likeSearch)
                  ->orWhereHas('patient', function (Builder $pq) use ($likeSearch): void {
                      $pq->where('ipp', 'like', $likeSearch)
                         ->orWhere('first_name', 'like', $likeSearch)
                         ->orWhere('last_name', 'like', $likeSearch);
                  });
            });
        })
        ->when($status !== '', static fn (Builder $q): Builder => $q->where('status', $status))
        ->orderByDesc('admitted_at')
        ->paginate(20)
        ->withQueryString();

    $list = $admissions->getCollection()->map(fn (Admission $a) => [
        'id' => $a->id,
        'visit_number' => $a->visit_number,
        'status' => $a->status->value,
        'patient' => [
            'ipp' => $a->patient?->ipp,
            'full_name' => trim(sprintf('%s %s', $a->patient?->last_name, $a->patient?->first_name)),
        ],
        'has_plan' => $a->treatmentPlan()->exists(),
    ])->values();

    $selectedAdmissionId = $requestedAdmissionId > 0 ? $requestedAdmissionId : (int) ($list->first()['id'] ?? 0);

    $selected = null;
    if ($selectedAdmissionId > 0) {
        $selected = Admission::query()
            ->with([
                'patient:id,ipp,first_name,last_name',
                'treatmentPlan',
                'treatmentPlan.painMedications',
                'treatmentPlan.burnCareOrders',
            ])
            ->find($selectedAdmissionId);
    }

    return Inertia::render('Brulures/PlanTraitement', [
        'admissions' => [
            ...$admissions->toArray(),
            'data' => $list->all(),
        ],
        'filters' => [
            'search' => $search,
            'status' => $status,
            'admission_id' => $selected?->id,
        ],
        'statusOptions' => self::STATUS_OPTIONS,
        'selectedAdmission' => $selected ? $this->mapTreatmentPlanAdmission($selected) : null,
    ]);
}
private function mapTreatmentPlanAdmission(Admission $admission): array
{
    $plan = $admission->treatmentPlan;

    return [
        'id' => $admission->id,
        'visit_number' => $admission->visit_number,
        'status' => $admission->status->value,
        'patient' => [
            'ipp' => $admission->patient?->ipp,
            'full_name' => trim(sprintf('%s %s', $admission->patient?->last_name, $admission->patient?->first_name)),
        ],
        'plan' => $plan ? [
            'id' => $plan->id,
            'planned_at' => $plan->planned_at?->toIso8601String(),
            'parkland_total_24h_ml' => $plan->parkland_total_24h_ml,
            'parkland_first_8h_ml' => $plan->parkland_first_8h_ml,
            'parkland_next_16h_ml' => $plan->parkland_next_16h_ml,
            'initial_infusion_rate_mlh' => $plan->initial_infusion_rate_mlh,
            'urine_output_target_mlh' => $plan->urine_output_target_mlh,
            'fluid_notes' => $plan->fluid_notes,
            'pain_medications' => $plan->painMedications->map(fn ($m) => [
                'id' => $m->id,
                'name' => $m->name,
                'dose' => $m->dose,
                'frequency' => $m->frequency,
                'route' => $m->route,
                'is_sedation' => (bool) $m->is_sedation,
                'notes' => $m->notes,
            ])->values()->all(),
            'burn_care_orders' => $plan->burnCareOrders->map(fn ($o) => [
                'id' => $o->id,
                'debridement_needed' => (bool) $o->debridement_needed,
                'debridement_method' => $o->debridement_method,
                'dressing_type' => $o->dressing_type,
                'dressing_change_frequency' => $o->dressing_change_frequency,
                'antibiotic_cream' => $o->antibiotic_cream,
                'skin_graft_considered' => (bool) $o->skin_graft_considered,
                'notes' => $o->notes,
            ])->values()->all(),
        ] : null,
    ];
}
public function updatePlanTraitement(Request $request, Admission $hospitalisation): RedirectResponse
{
    $validated = $request->validate([
        'planned_at' => ['nullable', 'date'],

        'parkland_total_24h_ml' => ['nullable', 'numeric', 'min:0'],
        'parkland_first_8h_ml' => ['nullable', 'numeric', 'min:0'],
        'parkland_next_16h_ml' => ['nullable', 'numeric', 'min:0'],
        'initial_infusion_rate_mlh' => ['nullable', 'numeric', 'min:0'],
        'urine_output_target_mlh' => ['nullable', 'numeric', 'min:0'],
        'fluid_notes' => ['nullable', 'string', 'max:5000'],

        'pain_medications' => ['array'],
        'pain_medications.*.name' => ['required', 'string', 'max:120'],
        'pain_medications.*.dose' => ['nullable', 'string', 'max:80'],
        'pain_medications.*.frequency' => ['nullable', 'string', 'max:80'],
        'pain_medications.*.route' => ['nullable', 'string', 'max:50'],
        'pain_medications.*.is_sedation' => ['nullable', 'boolean'],
        'pain_medications.*.notes' => ['nullable', 'string', 'max:5000'],

        'burn_care_orders' => ['array'],
        'burn_care_orders.*.debridement_needed' => ['nullable', 'boolean'],
        'burn_care_orders.*.debridement_method' => ['nullable', 'string', 'max:50'],
        'burn_care_orders.*.dressing_type' => ['nullable', 'string', 'max:120'],
        'burn_care_orders.*.dressing_change_frequency' => ['nullable', 'string', 'max:120'],
        'burn_care_orders.*.antibiotic_cream' => ['nullable', 'string', 'max:120'],
        'burn_care_orders.*.skin_graft_considered' => ['nullable', 'boolean'],
        'burn_care_orders.*.notes' => ['nullable', 'string', 'max:5000'],
    ]);

    \DB::transaction(function () use ($hospitalisation, $validated): void {
        $plan = $hospitalisation->treatmentPlan()->updateOrCreate(
            ['admission_id' => $hospitalisation->id],
            [
                'planned_at' => $validated['planned_at'] ?? null,
                'parkland_total_24h_ml' => $validated['parkland_total_24h_ml'] ?? null,
                'parkland_first_8h_ml' => $validated['parkland_first_8h_ml'] ?? null,
                'parkland_next_16h_ml' => $validated['parkland_next_16h_ml'] ?? null,
                'initial_infusion_rate_mlh' => $validated['initial_infusion_rate_mlh'] ?? null,
                'urine_output_target_mlh' => $validated['urine_output_target_mlh'] ?? null,
                'fluid_notes' => $validated['fluid_notes'] ?? null,
            ]
        );

        // reset + recreate (simple et fiable)
        $plan->painMedications()->delete();
        foreach (($validated['pain_medications'] ?? []) as $i => $med) {
            $plan->painMedications()->create([
                'name' => $med['name'],
                'dose' => $med['dose'] ?? null,
                'frequency' => $med['frequency'] ?? null,
                'route' => $med['route'] ?? null,
                'is_sedation' => (bool) \Illuminate\Http\Request::capture()->boolean("pain_medications.$i.is_sedation"),
                'notes' => $med['notes'] ?? null,
                'sort_order' => $i,
            ]);
        }

        $plan->burnCareOrders()->delete();
        foreach (($validated['burn_care_orders'] ?? []) as $i => $order) {
            $plan->burnCareOrders()->create([
                'debridement_needed' => (bool) \Illuminate\Http\Request::capture()->boolean("burn_care_orders.$i.debridement_needed"),
                'debridement_method' => $order['debridement_method'] ?? null,
                'dressing_type' => $order['dressing_type'] ?? null,
                'dressing_change_frequency' => $order['dressing_change_frequency'] ?? null,
                'antibiotic_cream' => $order['antibiotic_cream'] ?? null,
                'skin_graft_considered' => (bool) \Illuminate\Http\Request::capture()->boolean("burn_care_orders.$i.skin_graft_considered"),
                'notes' => $order['notes'] ?? null,
                'sort_order' => $i,
            ]);
        }
    });

    return redirect()
        ->route('modules.plan-traitement', ['admission_id' => $hospitalisation->id])
        ->with('success', 'Plan de traitement mis a jour.');
}





public function updateAnamneseBrulure(Request $request, Admission $hospitalisation): RedirectResponse
{
    $validated = $request->validate([
        'accident_at' => ['nullable', 'date'],
        'accident_place' => ['nullable', 'string', 'max:80'],
        'burn_cause' => ['nullable', 'string', 'max:60'],
        'responsible_agent' => ['nullable', 'string', 'max:120'],
        'exposure_duration' => ['nullable', 'string', 'max:60'],
        'loss_of_consciousness' => ['nullable', 'boolean'],

        'first_aid_cooling' => ['nullable', 'boolean'],
        'first_aid_antiseptics' => ['nullable', 'boolean'],
        'first_aid_emergency_dressing' => ['nullable', 'boolean'],
        'first_aid_other' => ['nullable', 'string', 'max:5000'],
        'first_aid_notes' => ['nullable', 'string', 'max:5000'],
    ]);

    $hospitalisation->burnAnamnese()->updateOrCreate(
        ['admission_id' => $hospitalisation->id],
        [
            ...$validated,
            'loss_of_consciousness' => $request->boolean('loss_of_consciousness'),
            'first_aid_cooling' => $request->boolean('first_aid_cooling'),
            'first_aid_antiseptics' => $request->boolean('first_aid_antiseptics'),
            'first_aid_emergency_dressing' => $request->boolean('first_aid_emergency_dressing'),
        ]
    );

    return redirect()
        ->route('modules.anamnese-brulure', ['admission_id' => $hospitalisation->id])
        ->with('success', 'Anamnese brulure mise a jour.');
}


public function anamneseBrulure(Request $request): Response
{
    $filters = $request->validate([
        'search' => ['nullable', 'string', 'max:100'],
        'status' => ['nullable', Rule::in(self::STATUS_OPTIONS)],
        'admission_id' => ['nullable', 'integer'],
    ]);

    $search = trim((string) ($filters['search'] ?? ''));
    $status = (string) ($filters['status'] ?? '');
    $requestedAdmissionId = (int) ($filters['admission_id'] ?? 0);

    $admissions = Admission::query()
        ->with(['patient:id,ipp,first_name,last_name', 'burnAnamnese'])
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
        ->when($status !== '', static fn (Builder $q): Builder => $q->where('status', $status))
        ->orderByDesc('admitted_at')
        ->paginate(20)
        ->withQueryString();

    $list = $admissions->getCollection()
        ->map(fn (Admission $a): array => [
            'id' => $a->id,
            'visit_number' => $a->visit_number,
            'status' => $a->status->value,
            'patient' => [
                'ipp' => $a->patient?->ipp,
                'full_name' => trim(sprintf('%s %s', $a->patient?->last_name, $a->patient?->first_name)),
            ],
            'has_anamnese' => (bool) $a->burnAnamnese,
        ])
        ->values();

    $selectedAdmissionId = $requestedAdmissionId > 0
        ? $requestedAdmissionId
        : (int) ($list->first()['id'] ?? 0);

    $selectedAdmission = $selectedAdmissionId > 0
        ? Admission::query()
            ->with(['patient:id,ipp,first_name,last_name', 'burnAnamnese'])
            ->find($selectedAdmissionId)
        : null;

    return Inertia::render('Brulures/AnamneseBrulure', [
        'admissions' => [
            ...$admissions->toArray(),
            'data' => $list->all(),
        ],
        'filters' => [
            'search' => $search,
            'status' => $status,
            'admission_id' => $selectedAdmission?->id,
        ],
        'statusOptions' => self::STATUS_OPTIONS,
        'selectedAdmission' => $selectedAdmission ? [
            'id' => $selectedAdmission->id,
            'visit_number' => $selectedAdmission->visit_number,
            'status' => $selectedAdmission->status->value,
            'patient' => [
                'ipp' => $selectedAdmission->patient?->ipp,
                'full_name' => trim(sprintf('%s %s', $selectedAdmission->patient?->last_name, $selectedAdmission->patient?->first_name)),
            ],
            'anamnesis' => $selectedAdmission->burnAnamnese ? [
                'accident_at' => $selectedAdmission->burnAnamnese->accident_at?->toIso8601String(),
                'accident_place' => $selectedAdmission->burnAnamnese->accident_place,
                'burn_cause' => $selectedAdmission->burnAnamnese->burn_cause,
                'responsible_agent' => $selectedAdmission->burnAnamnese->responsible_agent,
                'exposure_duration' => $selectedAdmission->burnAnamnese->exposure_duration,
                'loss_of_consciousness' => (bool) $selectedAdmission->burnAnamnese->loss_of_consciousness,
                'first_aid_cooling' => (bool) $selectedAdmission->burnAnamnese->first_aid_cooling,
                'first_aid_antiseptics' => (bool) $selectedAdmission->burnAnamnese->first_aid_antiseptics,
                'first_aid_emergency_dressing' => (bool) $selectedAdmission->burnAnamnese->first_aid_emergency_dressing,
                'first_aid_other' => $selectedAdmission->burnAnamnese->first_aid_other,
                'first_aid_notes' => $selectedAdmission->burnAnamnese->first_aid_notes,
            ] : null,
        ] : null,
    ]);
}





}
