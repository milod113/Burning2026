import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

function formatDateTime(value) {
    if (!value) {
        return 'N/A';
    }

    return new Date(value).toLocaleString('fr-FR');
}

function toQuery(data) {
    return Object.entries(data).reduce((carry, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            carry[key] = value;
        }

        return carry;
    }, {});
}

function litStatusBadge(status) {
    const map = {
        disponible: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
        occupe: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
        maintenance: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
        hors_service: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
    };

    return map[status] ?? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200';
}

export default function Salles({ salles = { data: [] }, filters = {} }) {
    const authUser = usePage().props?.auth?.user ?? null;
    const [showCreateSalle, setShowCreateSalle] = useState(false);
    const rows = Array.isArray(salles?.data) ? salles.data : [];

    const createForm = useForm({
        code: '',
        name: '',
        sector: '',
        floor: '',
        is_active: true,
    });

    const filterForm = useForm({
        search: filters.search ?? '',
        active: filters.active ?? '',
    });

    const canMedicalActions = useMemo(() => {
        if (authUser?.has_full_privileges) {
            return true;
        }

        return ['reanimateur', 'chirurgien'].includes(authUser?.role ?? '');
    }, [authUser]);

    const canObservationAction = useMemo(() => {
        if (authUser?.has_full_privileges) {
            return true;
        }

        return ['reanimateur', 'chirurgien', 'infirmier', 'interne'].includes(authUser?.role ?? '');
    }, [authUser]);

    const submitCreate = (event) => {
        event.preventDefault();

        createForm.post(route('modules.salles.store'), {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
                createForm.setData('is_active', true);
                setShowCreateSalle(false);
            },
        });
    };

    const submitFilters = (event) => {
        event.preventDefault();

        router.get(route('modules.salles'), toQuery(filterForm.data), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        filterForm.setData({
            search: '',
            active: '',
        });

        router.get(route('modules.salles'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const toggleActive = (salle) => {
        router.patch(route('modules.salles.update', salle.id), {
            is_active: !salle.is_active,
        }, {
            preserveScroll: true,
        });
    };

    const deleteSalle = (salle) => {
        if (!window.confirm(`Supprimer la salle ${salle.code} ?`)) {
            return;
        }

        router.delete(route('modules.salles.destroy', salle.id), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout title="Schema Salles et Lits">
            <Head title="Schema Salles et Lits" />

            <section className="space-y-6">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 className="font-display text-2xl font-bold">Schema des salles et des lits</h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Visualisation en temps reel des lits, occupations patientes et actions cliniques.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setShowCreateSalle((value) => !value)}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                {showCreateSalle ? 'Fermer creation salle' : 'Creer salle'}
                            </button>
                            <Link
                                href={route('modules.lits')}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Creer lit
                            </Link>
                        </div>
                    </div>
                </article>

                {showCreateSalle ? (
                    <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                        <h3 className="font-display text-lg font-bold">Nouvelle salle</h3>
                        <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
                            Ajout rapide d une salle (utilisez ensuite le bouton Creer lit pour definir les lits).
                        </p>

                        <form onSubmit={submitCreate} className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1.5fr_1fr_auto]">
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Code salle</label>
                                <input
                                    type="text"
                                    value={createForm.data.code}
                                    onChange={(event) => createForm.setData('code', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                <InputError className="mt-1" message={createForm.errors.code} />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-semibold">Libelle</label>
                                <input
                                    type="text"
                                    value={createForm.data.name}
                                    onChange={(event) => createForm.setData('name', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                <InputError className="mt-1" message={createForm.errors.name} />
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Secteur</label>
                                    <input
                                        type="text"
                                        value={createForm.data.sector}
                                        onChange={(event) => createForm.setData('sector', event.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    />
                                    <InputError className="mt-1" message={createForm.errors.sector} />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-semibold">Etage</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="30"
                                        value={createForm.data.floor}
                                        onChange={(event) => createForm.setData('floor', event.target.value)}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    />
                                    <InputError className="mt-1" message={createForm.errors.floor} />
                                </div>
                            </div>

                            <div className="flex items-end justify-end gap-2">
                                <label className="mr-2 flex items-center gap-2 text-sm font-semibold">
                                    <input
                                        type="checkbox"
                                        checked={createForm.data.is_active}
                                        onChange={(event) => createForm.setData('is_active', event.target.checked)}
                                        className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                                    />
                                    Active
                                </label>
                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {createForm.processing ? 'Creation...' : 'Enregistrer'}
                                </button>
                            </div>
                        </form>
                    </article>
                ) : null}

                <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <form onSubmit={submitFilters} className="grid gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700 sm:grid-cols-[1.8fr_1fr_auto_auto]">
                        <input
                            type="text"
                            value={filterForm.data.search}
                            onChange={(event) => filterForm.setData('search', event.target.value)}
                            placeholder="Recherche salle: code, libelle, secteur"
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                        />
                        <select
                            value={filterForm.data.active}
                            onChange={(event) => filterForm.setData('active', event.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                        >
                            <option value="">Toutes les salles</option>
                            <option value="1">Salles actives</option>
                            <option value="0">Salles inactives</option>
                        </select>
                        <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                        >
                            Filtrer
                        </button>
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            Reinitialiser
                        </button>
                    </form>
                </article>

                <div className="grid gap-4">
                    {rows.map((salle) => {
                        const lits = Array.isArray(salle.lits) ? salle.lits : [];

                        return (
                            <article key={salle.id} className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                                            Salle {salle.code}
                                        </p>
                                        <h3 className="font-display text-xl font-bold">{salle.name}</h3>
                                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                            Secteur: {salle.sector || 'N/A'} | Etage: {salle.floor ?? 'N/A'} | Lits: {salle.lits_count}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                salle.is_active
                                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                                    : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                                            }`}
                                        >
                                            {salle.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                        <Link
                                            href={route('modules.lits', { salle_id: salle.id })}
                                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                            Creer lit
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => toggleActive(salle)}
                                            className="rounded-lg bg-indigo-100 px-3 py-1.5 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-200 dark:hover:bg-indigo-500/30"
                                        >
                                            {salle.is_active ? 'Desactiver' : 'Activer'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => deleteSalle(salle)}
                                            className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-800 transition hover:bg-red-200 dark:bg-red-500/20 dark:text-red-200 dark:hover:bg-red-500/30"
                                        >
                                            Supprimer
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                    {lits.map((lit) => {
                                        const admission = lit.active_admission;
                                        const patient = admission?.patient;
                                        const occupied = Boolean(admission?.id);

                                        return (
                                            <div
                                                key={lit.id}
                                                className={`rounded-xl border p-4 ${
                                                    occupied
                                                        ? 'border-red-300 bg-red-50/40 dark:border-red-500/40 dark:bg-red-500/10'
                                                        : 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                                            Lit {lit.code}
                                                        </p>
                                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                            Type: {lit.bed_type}
                                                        </p>
                                                    </div>
                                                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${litStatusBadge(lit.status)}`}>
                                                        {lit.status}
                                                    </span>
                                                </div>

                                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                                    {lit.is_active ? 'Lit actif' : 'Lit inactif'}
                                                </p>

                                                {occupied ? (
                                                    <div className="mt-3 space-y-1 text-sm">
                                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                            Patient: {patient?.full_name || 'N/A'}
                                                        </p>
                                                        <p className="text-slate-600 dark:text-slate-300">
                                                            IPP: {patient?.ipp || 'N/A'} | IEP: {admission.visit_number}
                                                        </p>
                                                        <p className="text-slate-600 dark:text-slate-300">
                                                            Admission: {formatDateTime(admission.admitted_at)}
                                                        </p>
                                                        <p className="text-slate-600 dark:text-slate-300">
                                                            TBSA: {admission.tbsa_percentage}% | Statut: {admission.status}
                                                        </p>

                                                        <div className="mt-3 flex flex-wrap gap-2">
                                                            <Link
                                                                href={route('hospitalisations.show', admission.id)}
                                                                className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                                                            >
                                                                Dossier
                                                            </Link>
                                                            <Link
                                                                href={route('patients.show', patient?.id)}
                                                                className="rounded-lg bg-cyan-100 px-2.5 py-1 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-200 dark:bg-cyan-500/20 dark:text-cyan-200 dark:hover:bg-cyan-500/30"
                                                            >
                                                                Fiche patient
                                                            </Link>
                                                            {canMedicalActions ? (
                                                                <>
                                                                    <Link
                                                                        href={route('modules.bilans', { admission_id: admission.id })}
                                                                        className="rounded-lg bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-800 transition hover:bg-violet-200 dark:bg-violet-500/20 dark:text-violet-200 dark:hover:bg-violet-500/30"
                                                                    >
                                                                        Demander bilan
                                                                    </Link>
                                                                    <Link
                                                                        href={route('modules.demande-imagerie', { admission_id: admission.id })}
                                                                        className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-200 dark:hover:bg-indigo-500/30"
                                                                    >
                                                                        Demander imagerie
                                                                    </Link>
                                                                    <Link
                                                                        href={route('modules.prescriptions', { admission_id: admission.id })}
                                                                        className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-200 dark:bg-amber-500/20 dark:text-amber-200 dark:hover:bg-amber-500/30"
                                                                    >
                                                                        Prescrire
                                                                    </Link>
                                                                </>
                                                            ) : null}
                                                            {canObservationAction ? (
                                                                <Link
                                                                    href={route('modules.observations', { admission_id: admission.id })}
                                                                    className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-200 dark:hover:bg-emerald-500/30"
                                                                >
                                                                    Observation
                                                                </Link>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="mt-3">
                                                        <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                                                            Lit libre
                                                        </p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                                            Disponible pour une nouvelle admission.
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}

                                    {lits.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
                                            Aucun lit configure pour cette salle.
                                        </div>
                                    ) : null}
                                </div>
                            </article>
                        );
                    })}

                    {rows.length === 0 ? (
                        <article className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-300">
                            Aucune salle trouvee pour ce filtre.
                        </article>
                    ) : null}
                </div>

                <article className="rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Page {salles.current_page ?? 1} / {salles.last_page ?? 1}
                        </p>
                        <div className="flex items-center gap-2">
                            {salles.prev_page_url ? (
                                <Link
                                    href={salles.prev_page_url}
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
                            {salles.next_page_url ? (
                                <Link
                                    href={salles.next_page_url}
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
