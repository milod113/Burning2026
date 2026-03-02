import AppLayout from '@/Layouts/AppLayout';
import { fetchLitsDisponibles } from '@/lib/lits';
import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

function formatDateTime(value) {
    if (!value) {
        return 'N/A';
    }

    return new Date(value).toLocaleString('fr-FR');
}

function toDateTimeLocal(value) {
    if (!value) {
        return '';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '';
    }

    const timezoneOffset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

export default function AdmissionShow({
    admission,
    statusOptions = [],
    genderOptions = [],
    availableLits = [],
}) {
    const [litsOptions, setLitsOptions] = useState(Array.isArray(availableLits) ? availableLits : []);
    const [loadingLits, setLoadingLits] = useState(false);
    const { data, setData, patch, processing, errors } = useForm({
        ipp: admission.patient?.ipp ?? '',
        first_name: admission.patient?.first_name ?? '',
        last_name: admission.patient?.last_name ?? '',
        birth_date: admission.patient?.birth_date ?? '',
        gender: admission.patient?.gender ?? (genderOptions[0] ?? 'homme'),
        lit_id: admission.lit?.id ?? '',
        visit_number: admission.visit_number ?? '',
        weight_kg: admission.weight_kg ?? '',
        height_cm: admission.height_cm ?? '',
        burn_occurred_at: toDateTimeLocal(admission.burn_occurred_at),
        admitted_at: toDateTimeLocal(admission.admitted_at),
        tbsa_percentage: admission.tbsa_percentage ?? '',
        inhalation_injury: Boolean(admission.inhalation_injury),
        status: admission.status ?? (statusOptions[0] ?? 'urgences'),
    });

    const submit = (event) => {
        event.preventDefault();

        patch(route('secretariat.admissions.update', admission.id));
    };

    useEffect(() => {
        let mounted = true;

        setLoadingLits(true);
        fetchLitsDisponibles({ admissionId: admission.id })
            .then((rows) => {
                if (!mounted) {
                    return;
                }

                setLitsOptions(rows);
            })
            .catch(() => {
                if (!mounted) {
                    return;
                }

                setLitsOptions(Array.isArray(availableLits) ? availableLits : []);
            })
            .finally(() => {
                if (mounted) {
                    setLoadingLits(false);
                }
            });

        return () => {
            mounted = false;
        };
    }, [admission.id, availableLits]);

    return (
        <AppLayout title={`Admission ${admission.visit_number}`}>
            <Head title={`Admission ${admission.visit_number}`} />

            <div className="mb-4">
                <Link
                    href={route('secretariat.admissions.index')}
                    className="inline-flex rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                    Retour aux admissions
                </Link>
            </div>

            <section className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <h2 className="font-display text-xl font-bold">Dossier Admission</h2>
                    <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
                        Consultation du dossier avec metadonnees cliniques de base.
                    </p>

                    <dl className="grid gap-3 text-sm sm:grid-cols-2">
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Patient</dt>
                            <dd className="font-semibold">{admission.patient?.last_name} {admission.patient?.first_name}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">IPP</dt>
                            <dd className="font-semibold">{admission.patient?.ipp}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">IEP</dt>
                            <dd className="font-semibold">{admission.visit_number}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Statut</dt>
                            <dd className="font-semibold">{admission.status}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Lit</dt>
                            <dd className="font-semibold">
                                {admission.lit ? `[${admission.lit?.salle?.code ?? 'S/N'}] ${admission.lit.code}` : 'N/A'}
                            </dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Heure brulure (T0)</dt>
                            <dd className="font-semibold">{formatDateTime(admission.burn_occurred_at)}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Heure admission</dt>
                            <dd className="font-semibold">{formatDateTime(admission.admitted_at)}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Jours depuis brulure</dt>
                            <dd className="font-semibold">{admission.days_since_burn ?? 0}</dd>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">TBSA</dt>
                            <dd className="font-semibold">{admission.tbsa_percentage}%</dd>
                        </div>
                    </dl>

                    {admission.inhalation_injury ? (
                        <div className="mt-4 rounded-xl border border-red-300 bg-red-100/70 px-4 py-3 text-sm font-semibold text-red-800 dark:border-red-500/50 dark:bg-red-500/15 dark:text-red-200">
                            Alerte: brulure des voies respiratoires signalee.
                        </div>
                    ) : null}
                </article>

                <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <h2 className="font-display text-xl font-bold">Corriger l admission</h2>
                    <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
                        Modification des informations patient et des donnees de sejour.
                    </p>

                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-semibold">IPP</label>
                                <input
                                    type="text"
                                    value={data.ipp}
                                    onChange={(event) => setData('ipp', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.ipp ? <p className="mt-1 text-xs text-red-600">{errors.ipp}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">N de venue (IEP)</label>
                                <input
                                    type="text"
                                    value={data.visit_number}
                                    onChange={(event) => setData('visit_number', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.visit_number ? <p className="mt-1 text-xs text-red-600">{errors.visit_number}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Lit</label>
                                <select
                                    value={data.lit_id}
                                    onChange={(event) => setData('lit_id', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                >
                                    <option value="">
                                        {loadingLits ? 'Chargement des lits...' : 'Selectionner un lit disponible'}
                                    </option>
                                    {litsOptions.map((lit) => (
                                        <option key={lit.id} value={lit.id}>
                                            [{lit.salle?.code ?? 'S/N'}] {lit.code}
                                        </option>
                                    ))}
                                </select>
                                {errors.lit_id ? <p className="mt-1 text-xs text-red-600">{errors.lit_id}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Prenom</label>
                                <input
                                    type="text"
                                    value={data.first_name}
                                    onChange={(event) => setData('first_name', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.first_name ? <p className="mt-1 text-xs text-red-600">{errors.first_name}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Nom</label>
                                <input
                                    type="text"
                                    value={data.last_name}
                                    onChange={(event) => setData('last_name', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.last_name ? <p className="mt-1 text-xs text-red-600">{errors.last_name}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Date de naissance</label>
                                <input
                                    type="date"
                                    value={data.birth_date}
                                    onChange={(event) => setData('birth_date', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.birth_date ? <p className="mt-1 text-xs text-red-600">{errors.birth_date}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Genre</label>
                                <select
                                    value={data.gender}
                                    onChange={(event) => setData('gender', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                >
                                    {genderOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                                {errors.gender ? <p className="mt-1 text-xs text-red-600">{errors.gender}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Poids (kg)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={data.weight_kg}
                                    onChange={(event) => setData('weight_kg', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.weight_kg ? <p className="mt-1 text-xs text-red-600">{errors.weight_kg}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Taille (cm)</label>
                                <input
                                    type="number"
                                    value={data.height_cm}
                                    onChange={(event) => setData('height_cm', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.height_cm ? <p className="mt-1 text-xs text-red-600">{errors.height_cm}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Heure brulure (T0)</label>
                                <input
                                    type="datetime-local"
                                    value={data.burn_occurred_at}
                                    onChange={(event) => setData('burn_occurred_at', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.burn_occurred_at ? <p className="mt-1 text-xs text-red-600">{errors.burn_occurred_at}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Heure admission</label>
                                <input
                                    type="datetime-local"
                                    value={data.admitted_at}
                                    onChange={(event) => setData('admitted_at', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.admitted_at ? <p className="mt-1 text-xs text-red-600">{errors.admitted_at}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">TBSA (%)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={data.tbsa_percentage}
                                    onChange={(event) => setData('tbsa_percentage', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                />
                                {errors.tbsa_percentage ? <p className="mt-1 text-xs text-red-600">{errors.tbsa_percentage}</p> : null}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-semibold">Statut</label>
                                <select
                                    value={data.status}
                                    onChange={(event) => setData('status', event.target.value)}
                                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                    required
                                >
                                    {statusOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                                {errors.status ? <p className="mt-1 text-xs text-red-600">{errors.status}</p> : null}
                            </div>
                        </div>

                        <label className="flex items-center gap-2 text-sm font-semibold">
                            <input
                                type="checkbox"
                                checked={data.inhalation_injury}
                                onChange={(event) => setData('inhalation_injury', event.target.checked)}
                                className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                            />
                            Brulure des voies respiratoires
                        </label>

                        {litsOptions.length === 0 ? (
                            <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                                Aucun lit disponible. Cette admission ne peut pas etre enregistree sans lit.
                            </p>
                        ) : null}

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Enregistrement...' : 'Mettre a jour l admission'}
                        </button>
                    </form>
                </article>
            </section>
        </AppLayout>
    );
}
