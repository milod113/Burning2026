import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';

function formatDateTime(value) {
    if (!value) {
        return 'N/A';
    }

    return new Date(value).toLocaleString('fr-FR');
}

export default function Show({ hospitalisation, canManage = false, canSeePatient = false }) {
    return (
        <AppLayout title={`Hospitalisation ${hospitalisation.visit_number}`}>
            <Head title={`Hospitalisation ${hospitalisation.visit_number}`} />

            <section className="space-y-6">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
  <div className="flex flex-wrap gap-2">
    <Link
        href={route('hospitalisations.index')}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
    >
        Retour liste
    </Link>

    {/* Plan de traitement */}
    <Link
        href={route('modules.plan-traitement', { admission_id: hospitalisation.id })}
        className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
    >
        Plan de traitement
    </Link>

    {/* Anamnèse brûlure */}
    <Link
        href={route('modules.anamnese-brulure', { admission_id: hospitalisation.id })}
        className="rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-amber-700"
    >
        Anamnèse brûlure
    </Link>

    {canSeePatient ? (
        <Link
            href={route('patients.show', hospitalisation.patient?.id)}
            className="rounded-lg bg-cyan-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700"
        >
            Fiche patient
        </Link>
    ) : null}

    {canManage ? (
        <Link
            href={route('hospitalisations.edit', hospitalisation.id)}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
            Modifier
        </Link>
    ) : null}
</div>


                    <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-4">
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Statut</dt>
                            <dd className="font-semibold">{hospitalisation.status}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Lit</dt>
                            <dd className="font-semibold">
                                {hospitalisation.lit
                                    ? `[${hospitalisation.lit?.salle?.code ?? 'S/N'}] ${hospitalisation.lit.code}`
                                    : 'N/A'}
                            </dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">TBSA</dt>
                            <dd className="font-semibold">{hospitalisation.tbsa_percentage}%</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Poids</dt>
                            <dd className="font-semibold">{hospitalisation.weight_kg} kg</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Taille</dt>
                            <dd className="font-semibold">{hospitalisation.height_cm} cm</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Heure brulure</dt>
                            <dd className="font-semibold">{formatDateTime(hospitalisation.burn_occurred_at)}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Heure admission</dt>
                            <dd className="font-semibold">{formatDateTime(hospitalisation.admitted_at)}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Jours depuis T0</dt>
                            <dd className="font-semibold">{hospitalisation.days_since_burn ?? 0}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Inhalation</dt>
                            <dd className="font-semibold">{hospitalisation.inhalation_injury ? 'Oui' : 'Non'}</dd>
                        </div>
                    </dl>
                </article>

                <article className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                        <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Fluid logs
                        </p>
                        <p className="mt-2 text-3xl font-bold">{hospitalisation.counts?.fluid_logs ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                        <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Cartographie brulures
                        </p>
                        <p className="mt-2 text-3xl font-bold">{hospitalisation.counts?.burn_injuries ?? 0}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                        <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Photos plaies
                        </p>
                        <p className="mt-2 text-3xl font-bold">{hospitalisation.counts?.wound_photos ?? 0}</p>
                    </div>
                </article>
            </section>
        </AppLayout>
    );
}
