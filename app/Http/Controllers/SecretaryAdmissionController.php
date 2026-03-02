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

class SecretaryAdmissionController extends Controller
{
    /**
     * @var array<int, string>
     */
    private const STATUS_OPTIONS = ['urgences', 'rea', 'bloc', 'sortie'];

    /**
     * @var array<int, string>
     */
    private const GENDER_OPTIONS = ['homme', 'femme', 'autre'];

    public function __construct(
        private readonly LitAssignmentService $litAssignmentService
    ) {
    }
public function create(): Response
{
    return Inertia::render('Secretariat/AdmissionCreate', [
        'statusOptions' => self::STATUS_OPTIONS,
        'genderOptions' => self::GENDER_OPTIONS,
        'availableLits' => $this->mapAvailableLits(
            $this->litAssignmentService->availableLits()
        ),
    ]);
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

        $admissions = Admission::query()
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
            ->through(fn (Admission $admission): array => $this->mapAdmission($admission));

        return Inertia::render('Secretariat/Admissions', [
            'admissions' => $admissions,
            'filters' => [
                'search' => $search,
                'status' => $filters['status'] ?? '',
                'from' => $filters['from'] ?? '',
                'to' => $filters['to'] ?? '',
            ],
            'statusOptions' => self::STATUS_OPTIONS,
            'genderOptions' => self::GENDER_OPTIONS,
            'availableLits' => $this->mapAvailableLits(
                $this->litAssignmentService->availableLits()
            ),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateAdmissionData($request);
        $this->persistAdmission($validated);

        return back()->with('success', 'Admission patient enregistree.');
    }

    public function show(Admission $admission): Response
    {
        $admission->load([
            'patient:id,ipp,first_name,last_name,birth_date,gender',
            'lit:id,salle_id,code,status',
            'lit.salle:id,code,name',
        ]);

        return Inertia::render('Secretariat/AdmissionShow', [
            'admission' => $this->mapAdmission($admission),
            'statusOptions' => self::STATUS_OPTIONS,
            'genderOptions' => self::GENDER_OPTIONS,
            'availableLits' => $this->mapAvailableLits(
                $this->litAssignmentService->availableLits($admission)
            ),
        ]);
    }

    public function update(Request $request, Admission $admission): RedirectResponse
    {
        $validated = $this->validateAdmissionData($request, $admission);
        $updatedAdmission = $this->persistAdmission($validated, $admission);

        return redirect()
            ->route('secretariat.admissions.show', $updatedAdmission)
            ->with('success', 'Admission patient mise a jour.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateAdmissionData(Request $request, ?Admission $admission = null): array
    {
        return $request->validate([
            'ipp' => ['required', 'string', 'max:50'],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'birth_date' => ['required', 'date', 'before_or_equal:today'],
            'gender' => ['required', Rule::in(self::GENDER_OPTIONS)],
            'lit_id' => [
                'required',
                'integer',
                'exists:lits,id',
                function (string $attribute, mixed $value, \Closure $fail) use ($admission): void {
                    $litId = (int) $value;

                    if (! $this->litAssignmentService->isAssignable($litId, $admission)) {
                        $fail('Le lit selectionne n est pas disponible.');
                    }
                },
            ],
            'visit_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('admissions', 'visit_number')->ignore($admission?->id),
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
     * @param  array<string, mixed>  $validated
     */
    private function persistAdmission(array $validated, ?Admission $admission = null): Admission
    {
        return DB::transaction(static function () use ($validated, $admission): Admission {
            $patient = Patient::query()->firstOrNew([
                'ipp' => $validated['ipp'],
            ]);
            $patient->fill([
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'birth_date' => $validated['birth_date'],
                'gender' => $validated['gender'],
            ]);
            $patient->save();

            $attributes = [
                'patient_id' => $patient->id,
                'lit_id' => $validated['lit_id'],
                'visit_number' => $validated['visit_number'],
                'weight_kg' => $validated['weight_kg'],
                'height_cm' => $validated['height_cm'],
                'burn_occurred_at' => $validated['burn_occurred_at'],
                'admitted_at' => $validated['admitted_at'],
                'tbsa_percentage' => $validated['tbsa_percentage'],
                'inhalation_injury' => (bool) ($validated['inhalation_injury'] ?? false),
                'status' => $validated['status'],
            ];

            if ($admission) {
                $admission->update($attributes);

                return $admission->fresh('patient:id,ipp,first_name,last_name,birth_date,gender');
            }

            return Admission::query()
                ->create($attributes)
                ->load('patient:id,ipp,first_name,last_name,birth_date,gender');
        });
    }

    /**
     * @return array<string, mixed>
     */
    private function mapAdmission(Admission $admission): array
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
                'birth_date' => $admission->patient?->birth_date?->toDateString(),
                'gender' => $admission->patient?->gender,
            ],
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
}
