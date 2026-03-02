import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';

function formatDateTime(value) {
    if (!value) {
        return 'N/A';
    }

    return new Date(value).toLocaleString('fr-FR');
}

export default function Show({ patient, admissions = [] }) {
    return (
        <AppLayout title={`Patient ${patient.full_name}`}>
            <Head title={`Patient ${patient.full_name}`} />

            <section className="space-y-6">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-red-600 dark:text-red-400">
                                Patient
                            </p>
                            <h2 className="mt-2 font-display text-2xl font-bold">{patient.full_name}</h2>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                IPP: <span className="font-mono">{patient.ipp}</span>
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Link
                                href={route('patients.index')}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Retour liste
                            </Link>
                            <Link
                                href={route('patients.edit', patient.id)}
                                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                            >
                                Modifier
                            </Link>
                            <Link
                                href={route('hospitalisations.create', { patient_id: patient.id })}
                                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Nouvelle hospitalisation
                            </Link>
                        </div>
                    </div>

                    <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-4">
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Naissance</dt>
                            <dd className="font-semibold">{patient.birth_date_display ?? 'N/A'}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Age</dt>
                            <dd className="font-semibold">{patient.age ?? 'N/A'} ans</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Genre</dt>
                            <dd className="font-semibold">{patient.gender}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Sejours</dt>
                            <dd className="font-semibold">{patient.admissions_count}</dd>
                        </div>
                    </dl>
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <h3 className="font-display text-xl font-bold">Hospitalisations recentes</h3>
                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-100 dark:bg-slate-800">
                                <tr>
                                    <th className="px-3 py-2 text-left">IEP</th>
                                    <th className="px-3 py-2 text-left">Admission</th>
                                    <th className="px-3 py-2 text-left">TBSA</th>
                                    <th className="px-3 py-2 text-left">Statut</th>
                                    <th className="px-3 py-2 text-left">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {admissions.map((admission) => (
                                    <tr key={admission.id} className="border-t border-slate-200 dark:border-slate-700">
                                        <td className="px-3 py-2 font-semibold">{admission.visit_number}</td>
                                        <td className="px-3 py-2">{formatDateTime(admission.admitted_at)}</td>
                                        <td className="px-3 py-2">{admission.tbsa_percentage}%</td>
                                        <td className="px-3 py-2">{admission.status}</td>
                                        <td className="px-3 py-2">
                                            <Link
                                                href={route('hospitalisations.show', admission.id)}
                                                className="inline-flex rounded-lg bg-cyan-100 px-2.5 py-1 text-xs font-semibold text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-200"
                                            >
                                                Ouvrir
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                                {admissions.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                                            Aucune hospitalisation.
                                        </td>
                                    </tr>
                                ) : null}
                            </tbody>
                        </table>
                    </div>
                </article>
            </section>
        </AppLayout>
    );
}
