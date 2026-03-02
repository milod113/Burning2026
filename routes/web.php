<?php

use App\Enums\UserRole;
use App\Http\Controllers\AdminUserController;
use App\Http\Controllers\BurnCareController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FluidLogController;
use App\Http\Controllers\ModuleController;
use App\Http\Controllers\HospitalisationController;
use App\Http\Controllers\InfrastructureController;
use App\Http\Controllers\ObservationController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SecretaryAdmissionController;
use App\Http\Controllers\WoundPhotoController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    if (auth()->check()) {
        return redirect()->route('dashboard');
    }

    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => false,
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', function () {
        $user = auth()->user();

        if ($user?->hasFullPrivileges()) {
            return redirect()->route('admin.users.index');
        }

        return match ($user?->role?->value) {
            UserRole::Chirurgien->value, UserRole::ChefService->value => redirect()->route('dashboard.chirurgie'),
            UserRole::Infirmier->value => redirect()->route('dashboard.infirmier'),
            UserRole::Secretaire->value => redirect()->route('secretariat.admissions.index'),
            UserRole::Interne->value => redirect()->route('dashboard.reanimation'),
            default => redirect()->route('dashboard.reanimation'),
        };
    })->name('dashboard');

    Route::get('/dashboard/reanimation', [DashboardController::class, 'reanimation'])
        ->middleware('role:reanimateur,interne')
        ->name('dashboard.reanimation');
    Route::get('/dashboard/chirurgie', [DashboardController::class, 'chirurgie'])
        ->middleware('role:chirurgien')
        ->name('dashboard.chirurgie');
    Route::get('/dashboard/infirmier', [DashboardController::class, 'infirmier'])
        ->middleware('role:infirmier')
        ->name('dashboard.infirmier');

    Route::post('/fluid-logs', [FluidLogController::class, 'store'])
        ->middleware('role:reanimateur,infirmier,interne')
        ->name('fluid-logs.store');
    Route::post('/wound-photos', [WoundPhotoController::class, 'store'])
        ->middleware('role:chirurgien,infirmier')
        ->name('wound-photos.store');
    Route::get('/wound-photos/{woundPhoto}', [WoundPhotoController::class, 'show'])
        ->middleware('role:reanimateur,chirurgien,infirmier,interne')
        ->name('wound-photos.show');

    Route::get('/api/lits/disponibles', [InfrastructureController::class, 'availableLits'])
        ->middleware('role:secretaire,reanimateur,chirurgien')
        ->name('api.lits.disponibles');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'role:secretaire'])
    ->prefix('secretariat')
    ->name('secretariat.')
    ->group(function () {

        Route::get('/admissions', [SecretaryAdmissionController::class, 'index'])
            ->name('admissions.index');

        // ✅ DOIT être avant /admissions/{admission}
        Route::get('/admissions/create', [SecretaryAdmissionController::class, 'create'])
            ->name('admissions.create');

        Route::post('/admissions', [SecretaryAdmissionController::class, 'store'])
            ->name('admissions.store');

        // ✅ limiter {admission} aux IDs numériques
        Route::get('/admissions/{admission}', [SecretaryAdmissionController::class, 'show'])
            ->whereNumber('admission')
            ->name('admissions.show');

        Route::patch('/admissions/{admission}', [SecretaryAdmissionController::class, 'update'])
            ->whereNumber('admission')
            ->name('admissions.update');
    });


Route::middleware(['auth', 'role:secretaire,reanimateur,chirurgien'])
    ->prefix('patients')
    ->name('patients.')
    ->group(function () {
        Route::get('/', [PatientController::class, 'index'])->name('index');
        Route::get('/create', [PatientController::class, 'create'])->name('create');
        Route::post('/', [PatientController::class, 'store'])->name('store');
        Route::get('/{patient}', [PatientController::class, 'show'])
            ->whereNumber('patient')
            ->name('show');
        Route::get('/{patient}/edit', [PatientController::class, 'edit'])
            ->whereNumber('patient')
            ->name('edit');
        Route::patch('/{patient}', [PatientController::class, 'update'])
            ->whereNumber('patient')
            ->name('update');
        Route::delete('/{patient}', [PatientController::class, 'destroy'])
            ->whereNumber('patient')
            ->name('destroy');
    });

Route::middleware(['auth', 'role:secretaire,reanimateur,chirurgien'])
    ->prefix('hospitalisations')
    ->name('hospitalisations.')
    ->group(function () {
        Route::get('/create', [HospitalisationController::class, 'create'])->name('create');
        Route::post('/', [HospitalisationController::class, 'store'])->name('store');
        Route::get('/{hospitalisation}/edit', [HospitalisationController::class, 'edit'])
            ->whereNumber('hospitalisation')
            ->name('edit');
        Route::patch('/{hospitalisation}', [HospitalisationController::class, 'update'])
            ->whereNumber('hospitalisation')
            ->name('update');
        Route::delete('/{hospitalisation}', [HospitalisationController::class, 'destroy'])
            ->whereNumber('hospitalisation')
            ->name('destroy');
    });

Route::middleware(['auth', 'role:secretaire,reanimateur,chirurgien,infirmier,interne'])
    ->prefix('hospitalisations')
    ->name('hospitalisations.')
    ->group(function () {
        Route::get('/', [HospitalisationController::class, 'index'])->name('index');
        Route::get('/{hospitalisation}', [HospitalisationController::class, 'show'])
            ->whereNumber('hospitalisation')
            ->name('show');
    });

Route::middleware(['auth'])
    ->prefix('modules')
    ->name('modules.')
    ->group(function () {
        Route::get('/rendezvous', [ModuleController::class, 'show'])
            ->defaults('module', 'rendezvous')
            ->middleware('role:secretaire')
            ->name('rendezvous');
        Route::get('/calendar', [ModuleController::class, 'show'])
            ->defaults('module', 'calendar')
            ->middleware('role:secretaire,reanimateur,chirurgien,infirmier,interne')
            ->name('calendar');

        Route::get('/patients', [ModuleController::class, 'show'])
            ->defaults('module', 'patients')
            ->middleware('role:secretaire,reanimateur,chirurgien')
            ->name('patients');
        Route::get('/hospitalisations', [ModuleController::class, 'show'])
            ->defaults('module', 'hospitalisations')
            ->middleware('role:secretaire,reanimateur,chirurgien,infirmier,interne')
            ->name('hospitalisations');
        Route::get('/sortie-history', [ModuleController::class, 'show'])
            ->defaults('module', 'sortie-history')
            ->middleware('role:secretaire')
            ->name('sortie-history');
        Route::get('/observations', [ObservationController::class, 'index'])
            ->middleware('role:reanimateur,chirurgien,infirmier,interne')
            ->name('observations');
        Route::post('/observations/{hospitalisation}', [ObservationController::class, 'store'])
            ->whereNumber('hospitalisation')
            ->middleware('role:reanimateur,chirurgien,infirmier,interne')
            ->name('observations.store');

        Route::get('/brulures', [BurnCareController::class, 'burnsIndex'])
            ->middleware('role:chirurgien,reanimateur,interne')
            ->name('brulures');
        Route::get('/brulures/{hospitalisation}', [BurnCareController::class, 'showBurnMap'])
            ->whereNumber('hospitalisation')
            ->middleware('role:chirurgien,reanimateur,interne')
            ->name('brulures.show');
        Route::put('/brulures/{hospitalisation}', [BurnCareController::class, 'updateBurnMap'])
            ->whereNumber('hospitalisation')
            ->middleware('role:chirurgien,reanimateur,interne')
            ->name('brulures.update');
        Route::get('/classifications', [BurnCareController::class, 'classifications'])
            ->middleware('role:chirurgien,reanimateur,interne')
            ->name('classifications');
        Route::get('/photos-initiales', [BurnCareController::class, 'photosInitiales'])
            ->middleware('role:chirurgien,infirmier')
            ->name('photos-initiales');
        Route::get('/evaluation-initiale', [BurnCareController::class, 'evaluationInitiale'])
            ->middleware('role:chirurgien,reanimateur,infirmier,interne')
            ->name('evaluation-initiale');
        Route::patch('/evaluation-initiale/{hospitalisation}', [BurnCareController::class, 'updateEvaluationInitiale'])
            ->whereNumber('hospitalisation')
            ->middleware('role:chirurgien,reanimateur,infirmier,interne')
            ->name('evaluation-initiale.update');
        Route::get('/evaluation-respiratoire', [BurnCareController::class, 'evaluationRespiratoire'])
            ->middleware('role:reanimateur,interne')
            ->name('evaluation-respiratoire');
            Route::patch('/evaluation-respiratoire/{hospitalisation}', [BurnCareController::class, 'updateEvaluationRespiratoire'])
    ->whereNumber('hospitalisation')
    ->middleware('role:reanimateur,interne')
    ->name('evaluation-respiratoire.update');
        Route::post('/evaluation-respiratoire/{hospitalisation}', [BurnCareController::class, 'storeRespiratoryAssessment'])
            ->whereNumber('hospitalisation')
            ->middleware('role:reanimateur,interne')
            ->name('evaluation-respiratoire.store');
Route::get('/plan-traitement', [BurnCareController::class, 'planTraitement'])
    ->middleware('role:chirurgien,reanimateur,infirmier,interne')
    ->name('plan-traitement');

Route::patch('/plan-traitement/{hospitalisation}', [BurnCareController::class, 'updatePlanTraitement'])
    ->whereNumber('hospitalisation')
    ->middleware('role:chirurgien,reanimateur,infirmier,interne')
    ->name('plan-traitement.update');

Route::get('/anamnese-brulure', [BurnCareController::class, 'anamneseBrulure'])
    ->middleware('role:chirurgien,reanimateur,infirmier,interne')
    ->name('anamnese-brulure');

Route::patch('/anamnese-brulure/{hospitalisation}', [BurnCareController::class, 'updateAnamneseBrulure'])
    ->whereNumber('hospitalisation')
    ->middleware('role:chirurgien,reanimateur,infirmier,interne')
    ->name('anamnese-brulure.update');



        Route::get('/creatinine', [ModuleController::class, 'show'])
            ->defaults('module', 'creatinine')
            ->middleware('role:reanimateur,interne')
            ->name('creatinine');
        Route::get('/bilans', [ModuleController::class, 'show'])
            ->defaults('module', 'bilans')
            ->middleware('role:reanimateur,chirurgien,interne')
            ->name('bilans');
        Route::get('/demande-imagerie', [ModuleController::class, 'show'])
            ->defaults('module', 'demande-imagerie')
            ->middleware('role:reanimateur,chirurgien,interne')
            ->name('demande-imagerie');
        Route::get('/imageries', [ModuleController::class, 'show'])
            ->defaults('module', 'imageries')
            ->middleware('role:reanimateur,chirurgien,interne')
            ->name('imageries');

        Route::get('/prescriptions', [ModuleController::class, 'show'])
            ->defaults('module', 'prescriptions')
            ->middleware('role:reanimateur,chirurgien,interne')
            ->name('prescriptions');
        Route::get('/details-prescriptions', [ModuleController::class, 'show'])
            ->defaults('module', 'details-prescriptions')
            ->middleware('role:reanimateur,chirurgien,interne')
            ->name('details-prescriptions');
        Route::get('/medicaments', [ModuleController::class, 'show'])
            ->defaults('module', 'medicaments')
            ->middleware('role:reanimateur,chirurgien,interne')
            ->name('medicaments');
        Route::get('/familles-medicaments', [ModuleController::class, 'show'])
            ->defaults('module', 'familles-medicaments')
            ->middleware('role:reanimateur,chirurgien,interne')
            ->name('familles-medicaments');
        Route::get('/acte-categories', [ModuleController::class, 'show'])
            ->defaults('module', 'acte-categories')
            ->middleware('role:chirurgien,reanimateur')
            ->name('acte-categories');
        Route::get('/acte-types', [ModuleController::class, 'show'])
            ->defaults('module', 'acte-types')
            ->middleware('role:chirurgien,reanimateur')
            ->name('acte-types');

        Route::get('/salles', [InfrastructureController::class, 'salles'])
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('salles');
        Route::post('/salles', [InfrastructureController::class, 'storeSalle'])
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('salles.store');
        Route::patch('/salles/{salle}', [InfrastructureController::class, 'updateSalle'])
            ->whereNumber('salle')
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('salles.update');
        Route::delete('/salles/{salle}', [InfrastructureController::class, 'destroySalle'])
            ->whereNumber('salle')
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('salles.destroy');

        Route::get('/lits', [InfrastructureController::class, 'lits'])
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('lits');
        Route::post('/lits', [InfrastructureController::class, 'storeLit'])
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('lits.store');
        Route::patch('/lits/{lit}', [InfrastructureController::class, 'updateLit'])
            ->whereNumber('lit')
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('lits.update');
        Route::delete('/lits/{lit}', [InfrastructureController::class, 'destroyLit'])
            ->whereNumber('lit')
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('lits.destroy');
        Route::get('/services', [ModuleController::class, 'show'])
            ->defaults('module', 'services')
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('services');
        Route::get('/type-services', [ModuleController::class, 'show'])
            ->defaults('module', 'type-services')
            ->middleware('role:secretaire,chirurgien,reanimateur')
            ->name('type-services');
        Route::get('/corps', [ModuleController::class, 'show'])
            ->defaults('module', 'corps')
            ->middleware('role:chirurgien,reanimateur')
            ->name('corps');
        Route::get('/grades', [ModuleController::class, 'show'])
            ->defaults('module', 'grades')
            ->middleware('role:chirurgien,reanimateur')
            ->name('grades');

Route::get('/personnes', [ModuleController::class, 'show'])
    ->defaults('module', 'personnes')
    ->middleware('role:secretaire,chirurgien,reanimateur')
    ->name('personnes');

// Initial Assessments (nouveau module)
Route::get('/initial-assessments', [ModuleController::class, 'show'])
    ->defaults('module', 'initial-assessments.index')
    ->middleware('role:secretaire,chirurgien,reanimateur')
    ->name('initial-assessments.index');

Route::get('/initial-assessments/create', [ModuleController::class, 'show'])
    ->defaults('module', 'initial-assessments.create')
    ->middleware('role:secretaire,chirurgien,reanimateur')
    ->name('initial-assessments.create');







    });
use App\Http\Controllers\AppointmentController;

Route::middleware(['auth'])->group(function () {

    // tout le monde (ou roles multiples) peut voir
    Route::get('/appointments', [AppointmentController::class, 'index'])
        ->middleware('role:chirurgien,reanimateur,infirmier,interne')
        ->name('appointments.index');

    // فقط chirurgien peut créer/modifier/supprimer
    Route::middleware('role:chirurgien')->group(function () {
        Route::get('/appointments/create', [AppointmentController::class, 'create'])->name('appointments.create');
        Route::post('/appointments', [AppointmentController::class, 'store'])->name('appointments.store');
        Route::get('/appointments/{appointment}/edit', [AppointmentController::class, 'edit'])->name('appointments.edit');
        Route::put('/appointments/{appointment}', [AppointmentController::class, 'update'])->name('appointments.update');
        Route::delete('/appointments/{appointment}', [AppointmentController::class, 'destroy'])->name('appointments.destroy');
    });

    Route::get('/appointments/{appointment}', [AppointmentController::class, 'show'])
        ->middleware('role:chirurgien,reanimateur,infirmier,interne')
        ->whereNumber('appointment')
        ->name('appointments.show');
});
Route::middleware(['auth', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/users', [AdminUserController::class, 'index'])->name('users.index');
        Route::post('/users', [AdminUserController::class, 'store'])->name('users.store');
    });

require __DIR__.'/auth.php';
