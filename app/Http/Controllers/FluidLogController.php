<?php

namespace App\Http\Controllers;

use App\Events\CriticalVitalSign;
use App\Models\Admission;
use App\Models\FluidLog;
use App\Services\KidneyService;
use Illuminate\Http\Request;

class FluidLogController extends Controller
{
    public function store(Request $request, KidneyService $kidneyService)
    {
        $validated = $request->validate([
            'admission_id' => ['required', 'integer', 'exists:admissions,id'],
            'hour_number' => ['required', 'integer', 'min:1', 'max:300'],
            'fluids_in_ml' => ['required', 'integer', 'min:0', 'max:5000'],
            'urine_out_ml' => ['required', 'integer', 'min:0', 'max:5000'],
            'map_pressure' => ['required', 'integer', 'min:0', 'max:250'],
            'recorded_at' => ['required', 'date'],
        ]);

        $log = FluidLog::create($validated);
        $admission = Admission::query()->findOrFail($validated['admission_id']);

        $kidneyState = $kidneyService->analyzeFunction(
            $validated['urine_out_ml'],
            (float) $admission->weight_kg
        );

        if ($kidneyState === 'OLIGURIE (DANGER)' || $validated['map_pressure'] < 65) {
            CriticalVitalSign::dispatch(
                $admission->id,
                $kidneyState === 'OLIGURIE (DANGER)'
                    ? 'Insuffisance renale suspectee'
                    : 'Hypotension severe',
                [
                    'visit_number' => $admission->visit_number,
                    'urine_out_ml' => $validated['urine_out_ml'],
                    'map_pressure' => $validated['map_pressure'],
                    'recorded_at' => $log->recorded_at->toIso8601String(),
                ]
            );
        }

        return back()->with('success', 'Mesure de reanimation enregistree.');
    }
}
