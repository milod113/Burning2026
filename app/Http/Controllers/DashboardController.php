<?php

namespace App\Http\Controllers;

use App\Enums\AdmissionStatus;
use App\Models\Admission;
use App\Models\FluidLog;
use App\Services\KidneyService;
use App\Services\ResuscitationService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function reanimation(
        KidneyService $kidneyService,
        ResuscitationService $resuscitationService
    ): Response {
        $admissions = Admission::query()
            ->with([
                'patient:id,first_name,last_name,ipp',
                'fluidLogs' => fn ($query) => $query->orderBy('recorded_at'),
            ])
            ->whereIn('status', [
                AdmissionStatus::Urgences->value,
                AdmissionStatus::Reanimation->value,
            ])
            ->orderBy('burn_occurred_at')
            ->get();

        $patients = $admissions->map(function (Admission $admission) use (
            $kidneyService,
            $resuscitationService
        ): array {
            $orderedLogs = $admission->fluidLogs->values();
            $last24hLogs = $orderedLogs->count() > 24
                ? $orderedLogs->slice(-24)->values()
                : $orderedLogs;
            $latestLog = $last24hLogs->last();
            $weightKg = (float) $admission->weight_kg;
            $kidneyAlert = $latestLog
                ? $latestLog->urine_out_ml < (0.5 * $weightKg)
                : false;

            return [
                'id' => $admission->id,
                'visit_number' => $admission->visit_number,
                'patient' => [
                    'ipp' => $admission->patient->ipp,
                    'first_name' => $admission->patient->first_name,
                    'last_name' => $admission->patient->last_name,
                ],
                'burn_occurred_at' => $admission->burn_occurred_at?->toIso8601String(),
                'weight_kg' => $weightKg,
                'tbsa_percentage' => (float) $admission->tbsa_percentage,
                'parkland' => $resuscitationService->calculateParkland($admission),
                'latest_log' => $latestLog ? [
                    'hour_number' => $latestLog->hour_number,
                    'fluids_in_ml' => $latestLog->fluids_in_ml,
                    'urine_out_ml' => $latestLog->urine_out_ml,
                    'map_pressure' => $latestLog->map_pressure,
                    'recorded_at' => $latestLog->recorded_at?->toIso8601String(),
                ] : null,
                'kidney_status' => $latestLog
                    ? $kidneyService->analyzeFunction($latestLog->urine_out_ml, $weightKg)
                    : 'DONNEES INSUFFISANTES',
                'is_kidney_alert' => $kidneyAlert,
                'chart_points' => $last24hLogs->map(
                    static fn (FluidLog $log): array => [
                        'time' => $log->recorded_at?->format('H:i') ?? 'N/A',
                        'map' => $log->map_pressure,
                        'urine' => $log->urine_out_ml,
                    ]
                )->values()->all(),
            ];
        })->values();

        return Inertia::render('Dashboard/Reanimation', [
            'patients' => $patients,
            'server_now' => now()->toIso8601String(),
        ]);
    }

    public function chirurgie(): Response
    {
        $admissions = Admission::query()
            ->with([
                'patient:id,first_name,last_name,ipp',
                'burnInjuries:id,admission_id,body_part,degree,surface_area',
                'woundPhotos' => fn ($query) => $query->orderByDesc('taken_at'),
            ])
            ->where('status', AdmissionStatus::Bloc->value)
            ->orderByDesc('tbsa_percentage')
            ->get();

        $planning = $admissions->map(static function (Admission $admission): array {
            $j0Photo = $admission->woundPhotos
                ->firstWhere('stage', 'J0_initial');

            return [
                'id' => $admission->id,
                'visit_number' => $admission->visit_number,
                'patient_name' => sprintf(
                    '%s %s',
                    $admission->patient->first_name,
                    $admission->patient->last_name
                ),
                'tbsa_percentage' => (float) $admission->tbsa_percentage,
                'inhalation_injury' => (bool) $admission->inhalation_injury,
                'has_j0_photo' => $j0Photo !== null,
                'body_parts' => $admission->burnInjuries
                    ->pluck('body_part')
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
            ];
        })->values();

        return Inertia::render('Dashboard/Chirurgie', [
            'planning' => $planning,
        ]);
    }

    public function infirmier(): Response
    {
        $admissions = Admission::query()
            ->with('patient:id,first_name,last_name,ipp')
            ->whereIn('status', [
                AdmissionStatus::Urgences->value,
                AdmissionStatus::Reanimation->value,
            ])
            ->orderByDesc('updated_at')
            ->limit(30)
            ->get()
            ->map(static fn (Admission $admission): array => [
                'id' => $admission->id,
                'visit_number' => $admission->visit_number,
                'patient_name' => sprintf(
                    '%s %s',
                    $admission->patient->first_name,
                    $admission->patient->last_name
                ),
                'weight_kg' => (float) $admission->weight_kg,
            ])->values();

        return Inertia::render('Dashboard/Infirmier', [
            'admissions' => $admissions,
        ]);
    }
}
