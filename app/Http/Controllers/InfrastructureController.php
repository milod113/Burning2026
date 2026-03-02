<?php

namespace App\Http\Controllers;

use App\Models\Admission;
use App\Models\Lit;
use App\Models\Salle;
use App\Services\LitAssignmentService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InfrastructureController extends Controller
{
    /**
     * @var array<int, string>
     */
    private const LIT_STATUS_OPTIONS = ['disponible', 'occupe', 'maintenance', 'hors_service'];

    /**
     * @var array<int, string>
     */
    private const LIT_TYPE_OPTIONS = ['standard', 'rea', 'isolement', 'post_op'];

    public function __construct(
        private readonly LitAssignmentService $litAssignmentService
    ) {
    }

    public function salles(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'active' => ['nullable', Rule::in(['0', '1'])],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));
        $active = (string) ($filters['active'] ?? '');

        $salles = Salle::query()
            ->withCount('lits')
            ->with([
                'lits' => static function ($query): void {
                    $query
                        ->with([
                            'activeAdmission:id,lit_id,patient_id,visit_number,status,admitted_at,tbsa_percentage,inhalation_injury',
                            'activeAdmission.patient:id,ipp,first_name,last_name,gender',
                        ])
                        ->orderBy('code');
                },
            ])
            ->when($search !== '', function (Builder $query) use ($search): void {
                $likeSearch = sprintf('%%%s%%', $search);
                $query->where(function (Builder $scopedQuery) use ($likeSearch): void {
                    $scopedQuery
                        ->where('code', 'like', $likeSearch)
                        ->orWhere('name', 'like', $likeSearch)
                        ->orWhere('sector', 'like', $likeSearch);
                });
            })
            ->when(
                $active !== '',
                static fn (Builder $query): Builder => $query->where('is_active', $active === '1')
            )
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Salle $salle): array => $this->mapSalle($salle));

        return Inertia::render('Ressources/Salles', [
            'salles' => $salles,
            'filters' => [
                'search' => $search,
                'active' => $active,
            ],
        ]);
    }

    public function storeSalle(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50', 'unique:salles,code'],
            'name' => ['required', 'string', 'max:255'],
            'sector' => ['nullable', 'string', 'max:255'],
            'floor' => ['nullable', 'integer', 'between:0,30'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        Salle::query()->create([
            'code' => $validated['code'],
            'name' => $validated['name'],
            'sector' => $validated['sector'] ?? null,
            'floor' => $validated['floor'] ?? null,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return back()->with('success', 'Salle enregistree avec succes.');
    }

    public function updateSalle(Request $request, Salle $salle): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['sometimes', 'string', 'max:50', Rule::unique('salles', 'code')->ignore($salle->id)],
            'name' => ['sometimes', 'string', 'max:255'],
            'sector' => ['nullable', 'string', 'max:255'],
            'floor' => ['nullable', 'integer', 'between:0,30'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $payload = [];

        if (array_key_exists('code', $validated)) {
            $payload['code'] = $validated['code'];
        }

        if (array_key_exists('name', $validated)) {
            $payload['name'] = $validated['name'];
        }

        if (array_key_exists('sector', $validated)) {
            $payload['sector'] = $validated['sector'] ?: null;
        }

        if (array_key_exists('floor', $validated)) {
            $payload['floor'] = $validated['floor'];
        }

        if ($request->has('is_active')) {
            $payload['is_active'] = $request->boolean('is_active');
        }

        if ($payload !== []) {
            $salle->update($payload);
        }

        return back()->with('success', 'Salle mise a jour.');
    }

    public function destroySalle(Salle $salle): RedirectResponse
    {
        if ($salle->lits()->exists()) {
            return back()->with('error', 'Suppression impossible: la salle contient des lits.');
        }

        $salle->delete();

        return back()->with('success', 'Salle supprimee.');
    }

    public function lits(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(self::LIT_STATUS_OPTIONS)],
            'bed_type' => ['nullable', Rule::in(self::LIT_TYPE_OPTIONS)],
            'salle_id' => ['nullable', 'integer'],
            'active' => ['nullable', Rule::in(['0', '1'])],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));
        $status = (string) ($filters['status'] ?? '');
        $bedType = (string) ($filters['bed_type'] ?? '');
        $salleId = (int) ($filters['salle_id'] ?? 0);
        $active = (string) ($filters['active'] ?? '');

        $lits = Lit::query()
            ->with('salle:id,code,name')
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
            ->when(
                $status !== '',
                static fn (Builder $query): Builder => $query->where('status', $status)
            )
            ->when(
                $bedType !== '',
                static fn (Builder $query): Builder => $query->where('bed_type', $bedType)
            )
            ->when(
                $salleId > 0,
                static fn (Builder $query): Builder => $query->where('salle_id', $salleId)
            )
            ->when(
                $active !== '',
                static fn (Builder $query): Builder => $query->where('is_active', $active === '1')
            )
            ->orderBy('salle_id')
            ->orderBy('code')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Lit $lit): array => $this->mapLit($lit));

        $salles = Salle::query()
            ->orderBy('name')
            ->get(['id', 'code', 'name'])
            ->map(static fn (Salle $salle): array => [
                'id' => $salle->id,
                'code' => $salle->code,
                'name' => $salle->name,
            ])
            ->values();

        return Inertia::render('Ressources/Lits', [
            'lits' => $lits,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'bed_type' => $bedType,
                'salle_id' => $salleId > 0 ? (string) $salleId : '',
                'active' => $active,
            ],
            'statusOptions' => self::LIT_STATUS_OPTIONS,
            'typeOptions' => self::LIT_TYPE_OPTIONS,
            'salles' => $salles,
        ]);
    }

    public function storeLit(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'salle_id' => ['required', 'integer', 'exists:salles,id'],
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('lits', 'code')->where(
                    static fn ($query) => $query->where('salle_id', $request->integer('salle_id'))
                ),
            ],
            'bed_type' => ['required', Rule::in(self::LIT_TYPE_OPTIONS)],
            'status' => ['required', Rule::in(self::LIT_STATUS_OPTIONS)],
            'is_active' => ['nullable', 'boolean'],
        ]);

        Lit::query()->create([
            'salle_id' => $validated['salle_id'],
            'code' => $validated['code'],
            'bed_type' => $validated['bed_type'],
            'status' => $validated['status'],
            'is_active' => $request->boolean('is_active', true),
        ]);

        return back()->with('success', 'Lit enregistre avec succes.');
    }

    public function updateLit(Request $request, Lit $lit): RedirectResponse
    {
        $validated = $request->validate([
            'salle_id' => ['sometimes', 'integer', 'exists:salles,id'],
            'code' => [
                'sometimes',
                'string',
                'max:50',
                Rule::unique('lits', 'code')->where(
                    static fn ($query) => $query->where('salle_id', $request->integer('salle_id', $lit->salle_id))
                )->ignore($lit->id),
            ],
            'bed_type' => ['sometimes', Rule::in(self::LIT_TYPE_OPTIONS)],
            'status' => ['sometimes', Rule::in(self::LIT_STATUS_OPTIONS)],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $payload = [];

        foreach (['salle_id', 'code', 'bed_type', 'status'] as $field) {
            if (array_key_exists($field, $validated)) {
                $payload[$field] = $validated[$field];
            }
        }

        if ($request->has('is_active')) {
            $payload['is_active'] = $request->boolean('is_active');
        }

        if ($payload !== []) {
            $lit->update($payload);
        }

        return back()->with('success', 'Lit mis a jour.');
    }

    public function destroyLit(Lit $lit): RedirectResponse
    {
        if ($lit->status === 'occupe') {
            return back()->with('error', 'Suppression impossible: lit actuellement occupe.');
        }

        $lit->delete();

        return back()->with('success', 'Lit supprime.');
    }

    public function availableLits(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'admission_id' => ['nullable', 'integer', 'exists:admissions,id'],
            'salle_id' => ['nullable', 'integer', 'exists:salles,id'],
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $admission = null;

        if (! empty($validated['admission_id'])) {
            $admission = Admission::query()->find($validated['admission_id']);
        }

        $lits = $this->litAssignmentService->availableLits(
            $admission,
            isset($validated['salle_id']) ? (int) $validated['salle_id'] : null,
            (string) ($validated['search'] ?? '')
        );

        return response()->json([
            'data' => $lits
                ->map(fn (Lit $lit): array => $this->mapLit($lit))
                ->values()
                ->all(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapSalle(Salle $salle): array
    {
        return [
            'id' => $salle->id,
            'code' => $salle->code,
            'name' => $salle->name,
            'sector' => $salle->sector,
            'floor' => $salle->floor,
            'is_active' => (bool) $salle->is_active,
            'lits_count' => (int) ($salle->lits_count ?? 0),
            'lits' => $salle->lits
                ->map(static function (Lit $lit): array {
                    return [
                        'id' => $lit->id,
                        'code' => $lit->code,
                        'bed_type' => $lit->bed_type,
                        'status' => $lit->status,
                        'is_active' => (bool) $lit->is_active,
                        'active_admission' => $lit->activeAdmission ? [
                            'id' => $lit->activeAdmission->id,
                            'visit_number' => $lit->activeAdmission->visit_number,
                            'status' => $lit->activeAdmission->status->value,
                            'admitted_at' => $lit->activeAdmission->admitted_at?->toIso8601String(),
                            'tbsa_percentage' => (float) $lit->activeAdmission->tbsa_percentage,
                            'inhalation_injury' => (bool) $lit->activeAdmission->inhalation_injury,
                            'patient' => [
                                'id' => $lit->activeAdmission->patient?->id,
                                'ipp' => $lit->activeAdmission->patient?->ipp,
                                'first_name' => $lit->activeAdmission->patient?->first_name,
                                'last_name' => $lit->activeAdmission->patient?->last_name,
                                'full_name' => trim(sprintf(
                                    '%s %s',
                                    $lit->activeAdmission->patient?->last_name,
                                    $lit->activeAdmission->patient?->first_name
                                )),
                                'gender' => $lit->activeAdmission->patient?->gender,
                            ],
                        ] : null,
                    ];
                })
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapLit(Lit $lit): array
    {
        return [
            'id' => $lit->id,
            'code' => $lit->code,
            'bed_type' => $lit->bed_type,
            'status' => $lit->status,
            'is_active' => (bool) $lit->is_active,
            'salle' => [
                'id' => $lit->salle?->id,
                'code' => $lit->salle?->code,
                'name' => $lit->salle?->name,
            ],
        ];
    }
}
