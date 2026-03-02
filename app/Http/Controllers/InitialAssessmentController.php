<?php

namespace App\Http\Controllers;

use App\Models\Admission;
use App\Models\InitialAssessment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

use Inertia\Inertia;
use Inertia\Response;

class InitialAssessmentController extends Controller
{
    public function create(Admission $admission): Response
    {
        // Si déjà existante -> redirect edit
        if ($admission->initialAssessment()->exists()) {
            return redirect()->route('initial-assessments.edit', $admission);
        }

        return Inertia::render('InitialAssessments/Create', [
            'admission' => $this->mapAdmission($admission),
        ]);
    }

    public function store(Request $request, Admission $admission): RedirectResponse
    {
        // Empêche doublon si unique(admission_id)
        if ($admission->initialAssessment()->exists()) {
            return back()->with('error', 'Une evaluation initiale existe deja pour cette admission.');
        }

        $validated = $this->validateData($request);

        $assessment = $admission->initialAssessment()->create($validated);

        return redirect()
            ->route('admissions.show', $admission)
            ->with('success', 'Evaluation initiale enregistree avec succes.');
    }

    public function edit(Admission $admission): Response
    {
        $admission->load('initialAssessment');

        // Si absente -> redirect create
        if (!$admission->initialAssessment) {
            return redirect()->route('initial-assessments.create', $admission);
        }

        return Inertia::render('InitialAssessments/Edit', [
            'admission' => $this->mapAdmission($admission),
            'initialAssessment' => $this->mapInitialAssessment($admission->initialAssessment),
        ]);
    }

    public function update(Request $request, Admission $admission): RedirectResponse
    {
        $admission->load('initialAssessment');

        if (!$admission->initialAssessment) {
            return back()->with('error', "Aucune evaluation initiale n'existe pour cette admission.");
        }

        $validated = $this->validateData($request);

        $admission->initialAssessment->update($validated);

        return redirect()
            ->route('admissions.show', $admission)
            ->with('success', 'Evaluation initiale mise a jour avec succes.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateData(Request $request): array
    {
        return $request->validate([
            // optionnel si tu utilises admitted_at de admissions
            'admitted_at' => ['nullable', 'date'],

            'glasgow_score' => ['nullable', 'integer', 'min:0', 'max:15'],
            'general_state' => ['nullable', 'string', 'max:255'],

            // Tension
            'systolic_bp' => ['nullable', 'integer', 'min:0', 'max:400'],
            'diastolic_bp' => ['nullable', 'integer', 'min:0', 'max:300'],

            // Vital
            'heart_rate' => ['nullable', 'integer', 'min:0', 'max:300'],
            'resp_rate' => ['nullable', 'integer', 'min:0', 'max:120'],
            'temperature' => ['nullable', 'numeric', 'min:25', 'max:45'],
            'spo2' => ['nullable', 'integer', 'min:0', 'max:100'],

            // Douleur
            'pain_eva' => ['nullable', 'integer', 'min:0', 'max:10'],

            // Psycho
            'psychological_state' => ['nullable', 'string', 'max:255'],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapAdmission(Admission $admission): array
    {
        return [
            'id' => $admission->id,
            'visit_number' => $admission->visit_number,
            'admitted_at' => $admission->admitted_at?->toIso8601String(),
            'admitted_at_display' => $admission->admitted_at?->format('d/m/Y H:i'),
            'patient_id' => $admission->patient_id,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function mapInitialAssessment(InitialAssessment $assessment): array
    {
        return [
            'id' => $assessment->id,
            'admission_id' => $assessment->admission_id,
            'admitted_at' => $assessment->admitted_at?->toIso8601String(),
            'admitted_at_display' => $assessment->admitted_at?->format('d/m/Y H:i'),

            'glasgow_score' => $assessment->glasgow_score,
            'general_state' => $assessment->general_state,

            'systolic_bp' => $assessment->systolic_bp,
            'diastolic_bp' => $assessment->diastolic_bp,

            'heart_rate' => $assessment->heart_rate,
            'resp_rate' => $assessment->resp_rate,
            'temperature' => $assessment->temperature !== null ? (float) $assessment->temperature : null,
            'spo2' => $assessment->spo2,

            'pain_eva' => $assessment->pain_eva,
            'psychological_state' => $assessment->psychological_state,
        ];
    }
}
