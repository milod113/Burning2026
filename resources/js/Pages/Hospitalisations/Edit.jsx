import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { fetchLitsDisponibles } from '@/lib/lits';
import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';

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

export default function Edit({
    hospitalisation,
    patients = [],
    statusOptions = [],
    availableLits = [],
}) {
    const [litsOptions, setLitsOptions] = useState(Array.isArray(availableLits) ? availableLits : []);
    const [loadingLits, setLoadingLits] = useState(false);
    const { data, setData, patch, processing, errors } = useForm({
        patient_id: hospitalisation.patient?.id ?? '',
        lit_id: hospitalisation.lit?.id ?? '',
        visit_number: hospitalisation.visit_number ?? '',
        weight_kg: hospitalisation.weight_kg ?? '',
        height_cm: hospitalisation.height_cm ?? '',
        burn_occurred_at: toDateTimeLocal(hospitalisation.burn_occurred_at),
        admitted_at: toDateTimeLocal(hospitalisation.admitted_at),
        tbsa_percentage: hospitalisation.tbsa_percentage ?? '',
        inhalation_injury: Boolean(hospitalisation.inhalation_injury),
        status: hospitalisation.status ?? (statusOptions[0] ?? 'urgences'),
    });

    const submit = (event) => {
        event.preventDefault();
        patch(route('hospitalisations.update', hospitalisation.id));
    };

    useEffect(() => {
        let mounted = true;

        setLoadingLits(true);
        fetchLitsDisponibles({ admissionId: hospitalisation.id })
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
    }, [availableLits, hospitalisation.id]);

    return (
        <AppLayout title={`Hospitalisation ${hospitalisation.visit_number}`}>
            <Head title={`Hospitalisation ${hospitalisation.visit_number}`} />

            <section className="mx-auto max-w-4xl">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="font-display text-2xl font-bold">Modifier Hospitalisation</h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Mise a jour des donnees de sejour.
                            </p>
                        </div>
                        <Link
                            href={route('hospitalisations.show', hospitalisation.id)}
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            Retour fiche
                        </Link>
                    </div>

                    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-sm font-semibold">Patient</label>
                            <select
                                value={data.patient_id}
                                onChange={(event) => setData('patient_id', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                required
                            >
                                <option value="">Selectionner un patient</option>
                                {patients.map((patient) => (
                                    <option key={patient.id} value={patient.id}>
                                        {patient.full_name} ({patient.ipp})
                                    </option>
                                ))}
                            </select>
                            <InputError className="mt-1" message={errors.patient_id} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">IEP / N de venue</label>
                            <input
                                type="text"
                                value={data.visit_number}
                                onChange={(event) => setData('visit_number', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                required
                            />
                            <InputError className="mt-1" message={errors.visit_number} />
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
                            <InputError className="mt-1" message={errors.lit_id} />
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
                            <InputError className="mt-1" message={errors.status} />
                        </div>

                        {litsOptions.length === 0 ? (
                            <p className="sm:col-span-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                                Aucun lit disponible pour cette hospitalisation.
                            </p>
                        ) : null}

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
                            <InputError className="mt-1" message={errors.weight_kg} />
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
                            <InputError className="mt-1" message={errors.height_cm} />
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
                            <InputError className="mt-1" message={errors.burn_occurred_at} />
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
                            <InputError className="mt-1" message={errors.admitted_at} />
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
                            <InputError className="mt-1" message={errors.tbsa_percentage} />
                        </div>

                        <label className="sm:col-span-2 flex items-center gap-2 text-sm font-semibold">
                            <input
                                type="checkbox"
                                checked={data.inhalation_injury}
                                onChange={(event) => setData('inhalation_injury', event.target.checked)}
                                className="rounded border-slate-300 text-red-600 focus:ring-red-500"
                            />
                            Brulure des voies respiratoires
                        </label>

                        <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                            <Link
                                href={route('hospitalisations.show', hospitalisation.id)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Annuler
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Enregistrement...' : 'Mettre a jour'}
                            </button>
                        </div>
                    </form>
                </article>
            </section>
        </AppLayout>
    );
}
