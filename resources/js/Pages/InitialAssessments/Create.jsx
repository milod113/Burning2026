import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create({ admission }) {
    const { data, setData, post, processing, errors } = useForm({
        admitted_at: admission?.admitted_at ?? '',

        glasgow_score: '',
        general_state: '',

        systolic_bp: '',
        diastolic_bp: '',
        heart_rate: '',
        resp_rate: '',
        temperature: '',
        spo2: '',

        pain_eva: '',
        psychological_state: '',
    });

    const submit = (event) => {
        event.preventDefault();
        post(route('initial-assessments.store', admission.id));
    };

    return (
        <AppLayout title="Evaluation initiale">
            <Head title="Evaluation initiale" />

            <section className="mx-auto max-w-4xl">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="mb-5 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="font-display text-2xl font-bold">Evaluation initiale</h2>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Admission #{admission?.visit_number ?? admission?.id}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <Link
                                href={route('admissions.show', admission.id)}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Retour
                            </Link>
                        </div>
                    </div>

                    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                        {/* Date/heure */}
                        <div className="sm:col-span-2">
                            <h3 className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                Admission
                            </h3>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Date et heure de l admission</label>
                            <input
                                type="datetime-local"
                                value={data.admitted_at ?? ''}
                                onChange={(e) => setData('admitted_at', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Optionnel si cette information est deja dans l admission.
                            </p>
                            <InputError className="mt-1" message={errors.admitted_at} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Score de Glasgow (0-15)</label>
                            <input
                                type="number"
                                min="0"
                                max="15"
                                value={data.glasgow_score}
                                onChange={(e) => setData('glasgow_score', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: 15"
                            />
                            <InputError className="mt-1" message={errors.glasgow_score} />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-sm font-semibold">Etat general a l admission</label>
                            <input
                                type="text"
                                value={data.general_state}
                                onChange={(e) => setData('general_state', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: stable, altéré, conscient..."
                            />
                            <InputError className="mt-1" message={errors.general_state} />
                        </div>

                        {/* Signes vitaux */}
                        <div className="sm:col-span-2 pt-2">
                            <h3 className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                Signes vitaux
                            </h3>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Tension arterielle - Systolique (mmHg)</label>
                            <input
                                type="number"
                                min="0"
                                max="400"
                                value={data.systolic_bp}
                                onChange={(e) => setData('systolic_bp', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: 120"
                            />
                            <InputError className="mt-1" message={errors.systolic_bp} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Tension arterielle - Diastolique (mmHg)</label>
                            <input
                                type="number"
                                min="0"
                                max="300"
                                value={data.diastolic_bp}
                                onChange={(e) => setData('diastolic_bp', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: 80"
                            />
                            <InputError className="mt-1" message={errors.diastolic_bp} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Frequence cardiaque (bpm)</label>
                            <input
                                type="number"
                                min="0"
                                max="300"
                                value={data.heart_rate}
                                onChange={(e) => setData('heart_rate', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: 90"
                            />
                            <InputError className="mt-1" message={errors.heart_rate} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Frequence respiratoire (resp/min)</label>
                            <input
                                type="number"
                                min="0"
                                max="120"
                                value={data.resp_rate}
                                onChange={(e) => setData('resp_rate', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: 18"
                            />
                            <InputError className="mt-1" message={errors.resp_rate} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Temperature (°C)</label>
                            <input
                                type="number"
                                step="0.1"
                                min="25"
                                max="45"
                                value={data.temperature}
                                onChange={(e) => setData('temperature', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: 36.8"
                            />
                            <InputError className="mt-1" message={errors.temperature} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Saturation O2 (%)</label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={data.spo2}
                                onChange={(e) => setData('spo2', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: 98"
                            />
                            <InputError className="mt-1" message={errors.spo2} />
                        </div>

                        {/* Douleur / Psycho */}
                        <div className="sm:col-span-2 pt-2">
                            <h3 className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                                Douleur et etat psychologique
                            </h3>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Douleur EVA (0-10)</label>
                            <input
                                type="number"
                                min="0"
                                max="10"
                                value={data.pain_eva}
                                onChange={(e) => setData('pain_eva', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: 3"
                            />
                            <InputError className="mt-1" message={errors.pain_eva} />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-semibold">Etat psychologique</label>
                            <input
                                type="text"
                                value={data.psychological_state}
                                onChange={(e) => setData('psychological_state', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                                placeholder="Ex: calme, anxieux, agite..."
                            />
                            <InputError className="mt-1" message={errors.psychological_state} />
                        </div>

                        <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                            <Link
                                href={route('admissions.show', admission.id)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Annuler
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Enregistrement...' : 'Enregistrer'}
                            </button>
                        </div>
                    </form>
                </article>
            </section>
        </AppLayout>
    );
}
