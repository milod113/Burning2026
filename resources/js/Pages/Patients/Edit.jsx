import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ patient, genderOptions = [] }) {
    const { data, setData, patch, processing, errors } = useForm({
        ipp: patient.ipp ?? '',
        first_name: patient.first_name ?? '',
        last_name: patient.last_name ?? '',
        birth_date: patient.birth_date ?? '',
        gender: patient.gender ?? (genderOptions[0] ?? 'homme'),
    });

    const submit = (event) => {
        event.preventDefault();
        patch(route('patients.update', patient.id));
    };

    return (
        <AppLayout title={`Patient ${patient.full_name}`}>
            <Head title={`Patient ${patient.full_name}`} />

            <section className="mx-auto max-w-3xl">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="font-display text-2xl font-bold">Modifier Patient</h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Correction des informations administratives patient.
                            </p>
                        </div>
                        <Link
                            href={route('patients.show', patient.id)}
                            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            Retour fiche
                        </Link>
                    </div>

                    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-sm font-semibold">IPP</label>
                            <input
                                type="text"
                                value={data.ipp}
                                onChange={(event) => setData('ipp', event.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                required
                            />
                            <InputError className="mt-1" message={errors.ipp} />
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
                            <InputError className="mt-1" message={errors.first_name} />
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
                            <InputError className="mt-1" message={errors.last_name} />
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
                            <InputError className="mt-1" message={errors.birth_date} />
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
                            <InputError className="mt-1" message={errors.gender} />
                        </div>

                        <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                            <Link
                                href={route('patients.show', patient.id)}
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
