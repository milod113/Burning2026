import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';

function formatDateTime(value) {
    if (!value) {
        return 'N/A';
    }

    return new Date(value).toLocaleString('fr-FR');
}

function toQuery(data) {
    return Object.entries(data).reduce((accumulator, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            accumulator[key] = value;
        }

        return accumulator;
    }, {});
}

export default function Index({
    hospitalisations = { data: [] },
    filters = {},
    statusOptions = [],
    canManage = false,
}) {
    const rows = Array.isArray(hospitalisations?.data) ? hospitalisations.data : [];
    const filterForm = useForm({
        search: filters.search ?? '',
        status: filters.status ?? '',
        from: filters.from ?? '',
        to: filters.to ?? '',
    });

    const submitFilters = (event) => {
        event.preventDefault();

        router.get(route('hospitalisations.index'), toQuery(filterForm.data), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        filterForm.setData('search', '');
        filterForm.setData('status', '');
        filterForm.setData('from', '');
        filterForm.setData('to', '');

        router.get(route('hospitalisations.index'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const deleteHospitalisation = (id) => {
        if (!window.confirm('Confirmer la suppression de cette hospitalisation ?')) {
            return;
        }

        router.delete(route('hospitalisations.destroy', id), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout title="Hospitalisations">
            <Head title="Hospitalisations" />

            <section className="space-y-6">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-display text-2xl font-bold">Hospitalisations</h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Suivi des sejours patients et des statuts cliniques.
                            </p>
                        </div>
                        {canManage ? (
                            <Link
                                href={route('hospitalisations.create')}
                                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Nouvelle hospitalisation
                            </Link>
                        ) : null}
                    </div>
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <form onSubmit={submitFilters} className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto_auto]">
                        <div>
                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Recherche
                            </label>
                            <input
                                type="text"
                                value={filterForm.data.search}
                                onChange={(event) => filterForm.setData('search', event.target.value)}
                                placeholder="IPP, nom, prenom, IEP"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Statut
                            </label>
                            <select
                                value={filterForm.data.status}
                                onChange={(event) => filterForm.setData('status', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            >
                                <option value="">Tous</option>
                                {statusOptions.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Du
                            </label>
                            <input
                                type="date"
                                value={filterForm.data.from}
                                onChange={(event) => filterForm.setData('from', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                Au
                            </label>
                            <input
                                type="date"
                                value={filterForm.data.to}
                                onChange={(event) => filterForm.setData('to', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                        </div>
                        <button
                            type="submit"
                            className="self-end rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                        >
                            Filtrer
                        </button>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="self-end rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            Reinitialiser
                        </button>
                    </form>
                </article>

                <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white/80 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-100 dark:bg-slate-800">
                                <tr>
                                    <th className="px-3 py-2 text-left">Patient</th>
                                    <th className="px-3 py-2 text-left">IPP</th>
                                    <th className="px-3 py-2 text-left">IEP</th>
                                    <th className="px-3 py-2 text-left">Lit</th>
                                    <th className="px-3 py-2 text-left">Admission</th>
                                    <th className="px-3 py-2 text-left">TBSA</th>
                                    <th className="px-3 py-2 text-left">Statut</th>
                                    <th className="px-3 py-2 text-left">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((hospitalisation) => (
                                    <tr key={hospitalisation.id} className="border-t border-slate-200 dark:border-slate-700">
                                        <td className="px-3 py-2 font-semibold">{hospitalisation.patient?.full_name}</td>
                                        <td className="px-3 py-2 font-mono text-xs">{hospitalisation.patient?.ipp}</td>
                                        <td className="px-3 py-2">{hospitalisation.visit_number}</td>
                                        <td className="px-3 py-2">
                                            {hospitalisation.lit
                                                ? `[${hospitalisation.lit?.salle?.code ?? 'S/N'}] ${hospitalisation.lit.code}`
                                                : 'N/A'}
                                        </td>
                                        <td className="px-3 py-2">{formatDateTime(hospitalisation.admitted_at)}</td>
                                        <td className="px-3 py-2">{hospitalisation.tbsa_percentage}%</td>
                                        <td className="px-3 py-2">
                                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold dark:bg-slate-700">
                                                {hospitalisation.status}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2">
                                            <div className="flex flex-wrap gap-2">
                                                <Link
                                                    href={route('hospitalisations.show', hospitalisation.id)}
                                                    className="rounded-lg bg-cyan-100 px-2.5 py-1 text-xs font-semibold text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-200"
                                                >
                                                    Voir
                                                </Link>
                                                {canManage ? (
                                                    <>
                                                        <Link
                                                            href={route('hospitalisations.edit', hospitalisation.id)}
                                                            className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200"
                                                        >
                                                            Editer
                                                        </Link>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteHospitalisation(hospitalisation.id)}
                                                            className="rounded-lg bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800 dark:bg-red-500/20 dark:text-red-200"
                                                        >
                                                            Supprimer
                                                        </button>
                                                    </>
                                                ) : null}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {rows.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                                            Aucune hospitalisation trouvee.
                                        </td>
                                    </tr>
                                ) : null}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-slate-700">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Page {hospitalisations.current_page ?? 1} / {hospitalisations.last_page ?? 1}
                        </p>
                        <div className="flex items-center gap-2">
                            {hospitalisations.prev_page_url ? (
                                <Link
                                    href={hospitalisations.prev_page_url}
                                    preserveScroll
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    Precedent
                                </Link>
                            ) : (
                                <span className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:text-slate-500">
                                    Precedent
                                </span>
                            )}
                            {hospitalisations.next_page_url ? (
                                <Link
                                    href={hospitalisations.next_page_url}
                                    preserveScroll
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    Suivant
                                </Link>
                            ) : (
                                <span className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-400 dark:border-slate-800 dark:text-slate-500">
                                    Suivant
                                </span>
                            )}
                        </div>
                    </div>
                </article>
            </section>
        </AppLayout>
    );
}
