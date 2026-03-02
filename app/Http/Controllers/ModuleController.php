<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class ModuleController extends Controller
{
    /**
     * @var array<string, array<string, string>>
     */
    private const MODULES = [
        'rendezvous' => [
            'title' => 'Rendez-vous',
            'description' => 'Gestion des rendez-vous et suivi de calendrier clinique.',
            'category' => 'Workspace',
        ],
        'calendar' => [
            'title' => 'Calendrier',
            'description' => 'Vue globale des activites planifiees par service.',
            'category' => 'Workspace',
        ],
        'patients' => [
            'title' => 'Patients',
            'description' => 'Index patient centralise et recherche multicritere.',
            'category' => 'Patients et Sejour',
        ],
        'hospitalisations' => [
            'title' => 'Hospitalisations',
            'description' => 'Suivi des sejours, affectations et parcours clinique.',
            'category' => 'Patients et Sejour',
        ],
        'sortie-history' => [
            'title' => 'Historique des Sorties',
            'description' => 'Historique des sorties et transitions de statut.',
            'category' => 'Patients et Sejour',
        ],
        'observations' => [
            'title' => 'Observations',
            'description' => 'Observations medicales et notes de suivi pluridisciplinaire.',
            'category' => 'Patients et Sejour',
        ],
        'brulures' => [
            'title' => 'Brulures',
            'description' => 'Cartographie et suivi des lesions de brulure.',
            'category' => 'Brulures',
        ],
        'classifications' => [
            'title' => 'Classifications des Brulures',
            'description' => 'Classification des lesions selon les standards medicaux.',
            'category' => 'Brulures',
        ],
        'photos-initiales' => [
            'title' => 'Photos Initiales',
            'description' => 'Gestion des photos cliniques initiales securisees.',
            'category' => 'Brulures',
        ],
        'evaluation-initiale' => [
            'title' => 'Evaluation Initiale',
            'description' => 'Evaluation clinique initiale a l admission.',
            'category' => 'Brulures',
        ],
        'evaluation-respiratoire' => [
            'title' => 'Evaluation Respiratoire',
            'description' => 'Evaluation des atteintes respiratoires associees.',
            'category' => 'Brulures',
        ],
        'creatinine' => [
            'title' => 'Creatinine',
            'description' => 'Suivi de la fonction renale et analyses biologiques.',
            'category' => 'Diagnostics',
        ],
        'bilans' => [
            'title' => 'Bilans',
            'description' => 'Demandes et suivi des bilans biologiques.',
            'category' => 'Diagnostics',
        ],
        'demande-imagerie' => [
            'title' => 'Demande Imagerie',
            'description' => 'Prescription et suivi des demandes d imagerie.',
            'category' => 'Diagnostics',
        ],
        'imageries' => [
            'title' => 'Imageries',
            'description' => 'Catalogue et consultation des examens d imagerie.',
            'category' => 'Diagnostics',
        ],
        'prescriptions' => [
            'title' => 'Prescriptions',
            'description' => 'Gestion des prescriptions therapeutiques.',
            'category' => 'Therapeutique',
        ],
        'details-prescriptions' => [
            'title' => 'Details Prescriptions',
            'description' => 'Details des lignes de prescription par patient.',
            'category' => 'Therapeutique',
        ],
        'medicaments' => [
            'title' => 'Medicaments',
            'description' => 'Referentiel medicaments et gestion du catalogue.',
            'category' => 'Therapeutique',
        ],
        'familles-medicaments' => [
            'title' => 'Familles Medicaments',
            'description' => 'Classification des medicaments par familles.',
            'category' => 'Therapeutique',
        ],
        'acte-categories' => [
            'title' => 'Categories Actes',
            'description' => 'Gestion des categories d actes medicaux.',
            'category' => 'Therapeutique',
        ],
        'acte-types' => [
            'title' => 'Types Actes',
            'description' => 'Definition des types d actes et nomenclatures.',
            'category' => 'Therapeutique',
        ],
        'salles' => [
            'title' => 'Salles',
            'description' => 'Gestion des salles et disponibilites.',
            'category' => 'Ressources',
        ],
        'lits' => [
            'title' => 'Lits',
            'description' => 'Gestion des lits et capacite d accueil.',
            'category' => 'Ressources',
        ],
        'services' => [
            'title' => 'Services',
            'description' => 'Parametrage des services hospitaliers.',
            'category' => 'Ressources',
        ],
        'type-services' => [
            'title' => 'Types de Services',
            'description' => 'Typologie des services et configuration associee.',
            'category' => 'Ressources',
        ],
        'corps' => [
            'title' => 'Corps',
            'description' => 'Configuration des referentiels de corps medical.',
            'category' => 'Ressources',
        ],
        'grades' => [
            'title' => 'Grades',
            'description' => 'Gestion des grades et niveaux de fonction.',
            'category' => 'Ressources',
        ],
        'personnes' => [
            'title' => 'Personnes',
            'description' => 'Fiches personnes et annuaire interne.',
            'category' => 'Ressources',
        ],
    ];

    public function show(string $module): Response
    {
        abort_unless(array_key_exists($module, self::MODULES), 404);

        $definition = self::MODULES[$module];

        return Inertia::render('Modules/Show', [
            'module' => [
                'key' => $module,
                'title' => $definition['title'],
                'description' => $definition['description'],
                'category' => $definition['category'],
                'status' => 'migration',
            ],
        ]);
    }
}
