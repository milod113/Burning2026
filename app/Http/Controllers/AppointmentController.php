<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Appointment;
use App\Models\Admission;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class AppointmentController extends Controller
{
    use AuthorizesRequests, ValidatesRequests;
    public function index(Request $request)
    {
        $this->authorize('viewAny', Appointment::class);

        $query = Appointment::query()
            ->with([
                'admission.patient',
                'doctor:id,name',
            ])
            ->when($request->filled('admission_id'), fn ($q) =>
                $q->where('admission_id', $request->integer('admission_id'))
            )
            ->when($request->filled('doctor_id'), fn ($q) =>
                $q->where('doctor_id', $request->integer('doctor_id'))
            )
            ->when($request->filled('status'), fn ($q) =>
                $q->where('status', $request->string('status'))
            )
            ->when($request->filled('from'), fn ($q) =>
                $q->where('scheduled_at', '>=', $request->date('from'))
            )
            ->when($request->filled('to'), fn ($q) =>
                $q->where('scheduled_at', '<=', $request->date('to'))
            )
            ->orderBy('scheduled_at', 'desc');

        return Inertia::render('Appointments/Index', [
            'filters' => $request->only(['admission_id', 'doctor_id', 'status', 'from', 'to']),
            'appointments' => $query->paginate(15)->withQueryString(),

            // optionnel: utile côté React pour cacher le bouton New
            'can' => [
                'create' => $request->user()?->can('create', Appointment::class) ?? false,
            ],
        ]);
    }

    public function create(Request $request)
    {
        $this->authorize('create', Appointment::class);

        $selectedAdmission = null;

        if ($request->filled('admission_id')) {
            $selectedAdmission = Admission::with('patient')
                ->find($request->integer('admission_id'));
        }

        return Inertia::render('Appointments/Create', [
            'selectedAdmission' => $selectedAdmission,
            'admissions' => Admission::with('patient:id,first_name,last_name')
                ->latest('admitted_at')
                ->take(50)
                ->get(['id', 'patient_id', 'admitted_at', 'visit_number']),
            'doctors' => User::query()
                ->whereIn('role', [
                    UserRole::Chirurgien,
                    UserRole::Reanimateur,
                    UserRole::Interne,
                    UserRole::ChefService,
                ])
                ->orderBy('name')
                ->get()->map(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                ]),
            'statuses' => ['scheduled', 'completed', 'cancelled', 'no_show'],
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Appointment::class);

        $data = $request->validate([
            'admission_id' => ['required', 'exists:admissions,id'],
            'doctor_id' => ['required', 'exists:users,id'],
            'scheduled_at' => [
                'required',
                'date',
                Rule::unique('appointments')
                    ->where(fn ($q) => $q->where('doctor_id', $request->doctor_id)),
            ],
            'duration_minutes' => ['nullable', 'integer', 'min:5', 'max:480'],
            'status' => ['nullable', 'string', 'max:30'],
            'reason' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:255'],
        ], [
            'scheduled_at.unique' => 'Ce médecin a déjà un rendez-vous à cette date/heure.',
        ]);

        $data['status'] = $data['status'] ?? 'scheduled';

        Appointment::create($data);

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Rendez-vous créé avec succès.');
    }

    public function show(Appointment $appointment)
    {
        $this->authorize('view', $appointment);

        $appointment->load(['admission.patient', 'doctor:id,name']);

        return Inertia::render('Appointments/Show', [
            'appointment' => $appointment,
            'can' => [
                'update' => request()->user()?->can('update', $appointment) ?? false,
                'delete' => request()->user()?->can('delete', $appointment) ?? false,
            ],
        ]);
    }

    public function edit(Appointment $appointment)
    {
        $this->authorize('update', $appointment);

        $appointment->load(['admission.patient', 'doctor:id,name']);

        return Inertia::render('Appointments/Edit', [
            'appointment' => $appointment,
            'admissions' => Admission::with('patient:id,first_name,last_name')
                ->latest('admitted_at')
                ->take(50)
                ->get(['id', 'patient_id', 'admitted_at', 'visit_number']),
            'doctors' => User::query()
                ->whereIn('role', [
                    UserRole::Chirurgien,
                    UserRole::Reanimateur,
                    UserRole::Interne,
                    UserRole::ChefService,
                ])
                ->orderBy('name')
                ->get()->map(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                ]),
            'statuses' => ['scheduled', 'completed', 'cancelled', 'no_show'],
        ]);
    }

    public function update(Request $request, Appointment $appointment)
    {
        $this->authorize('update', $appointment);

        $data = $request->validate([
            'admission_id' => ['required', 'exists:admissions,id'],
            'doctor_id' => ['required', 'exists:users,id'],
            'scheduled_at' => [
                'required',
                'date',
                Rule::unique('appointments')
                    ->ignore($appointment->id)
                    ->where(fn ($q) => $q->where('doctor_id', $request->doctor_id)),
            ],
            'duration_minutes' => ['nullable', 'integer', 'min:5', 'max:480'],
            'status' => ['required', 'string', 'max:30'],
            'reason' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:255'],
        ], [
            'scheduled_at.unique' => 'Ce médecin a déjà un rendez-vous à cette date/heure.',
        ]);

        $appointment->update($data);

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Rendez-vous mis à jour.');
    }

    public function destroy(Appointment $appointment)
    {
        $this->authorize('delete', $appointment);

        $appointment->delete();

        return redirect()
            ->route('appointments.index')
            ->with('success', 'Rendez-vous supprimé.');
    }
}
