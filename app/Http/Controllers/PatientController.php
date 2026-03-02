<?php

namespace App\Http\Controllers;

use App\Models\Patient;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PatientController extends Controller
{
    /**
     * @var array<int, string>
     */
    private const GENDER_OPTIONS = ['homme', 'femme', 'autre'];

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'gender' => ['nullable', Rule::in(self::GENDER_OPTIONS)],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));

        $patients = Patient::query()
            ->withCount('admissions')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $likeSearch = sprintf('%%%s%%', $search);

                $query->where(function (Builder $scopedQuery) use ($likeSearch): void {
                    $scopedQuery
                        ->where('ipp', 'like', $likeSearch)
                        ->orWhere('first_name', 'like', $likeSearch)
                        ->orWhere('last_name', 'like', $likeSearch)
                        // bonus: recherche aussi sur numéro dossier / téléphone
                        ->orWhere('medical_record_number', 'like', $likeSearch)
                        ->orWhere('phone', 'like', $likeSearch);
                });
            })
            ->when(
                !empty($filters['gender']),
                static fn (Builder $query): Builder => $query->where('gender', $filters['gender'])
            )
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Patient $patient): array => $this->mapPatient($patient));

        return Inertia::render('Patients/Index', [
            'patients' => $patients,
            'filters' => [
                'search' => $search,
                'gender' => $filters['gender'] ?? '',
            ],
            'genderOptions' => self::GENDER_OPTIONS,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Patients/Create', [
            'genderOptions' => self::GENDER_OPTIONS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validatePatientData($request);

        Patient::query()->create($validated);

        return redirect()
            ->route('patients.index')
            ->with('success', 'Patient enregistre avec succes.');
    }

    public function show(Patient $patient): Response
    {
        $patient->load([
            'admissions' => static fn ($query) => $query
                ->orderByDesc('admitted_at')
                ->limit(20),
        ]);

        $admissions = $patient->admissions
            ->map(static fn ($admission): array => [
                'id' => $admission->id,
                'visit_number' => $admission->visit_number,
                'status' => $admission->status->value,
                'admitted_at' => $admission->admitted_at?->toIso8601String(),
                'burn_occurred_at' => $admission->burn_occurred_at?->toIso8601String(),
                'tbsa_percentage' => (float) $admission->tbsa_percentage,
            ])
            ->values();

        return Inertia::render('Patients/Show', [
            'patient' => $this->mapPatient($patient),
            'admissions' => $admissions,
        ]);
    }

    public function edit(Patient $patient): Response
    {
        return Inertia::render('Patients/Edit', [
            'patient' => $this->mapPatient($patient),
            'genderOptions' => self::GENDER_OPTIONS,
        ]);
    }

    public function update(Request $request, Patient $patient): RedirectResponse
    {
        $validated = $this->validatePatientData($request, $patient);

        $patient->update($validated);

        return redirect()
            ->route('patients.show', $patient)
            ->with('success', 'Patient mis a jour avec succes.');
    }

    public function destroy(Patient $patient): RedirectResponse
    {
        if ($patient->admissions()->exists()) {
            return back()->with('error', 'Suppression impossible: ce patient possede des hospitalisations.');
        }

        $patient->delete();

        return redirect()
            ->route('patients.index')
            ->with('success', 'Patient supprime avec succes.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePatientData(Request $request, ?Patient $patient = null): array
    {
        return $request->validate([
            'ipp' => [
                'required',
                'string',
                'max:50',
                Rule::unique('patients', 'ipp')->ignore($patient?->id),
            ],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'birth_date' => ['required', 'date', 'before_or_equal:today'],
            'gender' => ['required', Rule::in(self::GENDER_OPTIONS)],

            // Nouveaux champs (tous optionnels ici)
            'medical_record_number' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],

            'emergency_contact_name' => ['nullable', 'string', 'max:255'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:30'],

            // texte libre
            'known_allergies' => ['nullable', 'string'],
            'medical_history' => ['nullable', 'string'],
            'surgical_history' => ['nullable', 'string'],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapPatient(Patient $patient): array
    {
        return [
            'id' => $patient->id,
            'ipp' => $patient->ipp,
            'first_name' => $patient->first_name,
            'last_name' => $patient->last_name,
            'full_name' => trim(sprintf('%s %s', $patient->last_name, $patient->first_name)),
            'birth_date' => $patient->birth_date?->toDateString(),
            'birth_date_display' => $patient->birth_date?->format('d/m/Y'),
            'gender' => $patient->gender,
            'age' => $patient->birth_date?->age,

            // nouveaux champs
            'medical_record_number' => $patient->medical_record_number,
            'address' => $patient->address,
            'phone' => $patient->phone,
            'emergency_contact_name' => $patient->emergency_contact_name,
            'emergency_contact_phone' => $patient->emergency_contact_phone,
            'known_allergies' => $patient->known_allergies,
            'medical_history' => $patient->medical_history,
            'surgical_history' => $patient->surgical_history,

            'admissions_count' => (int) ($patient->admissions_count ?? 0),
        ];
    }
}
