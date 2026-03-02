import BurnBodyMap from '@/Components/BurnBodyMap';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo } from 'react';

function degreeLabel(value) {
    if (value === '1st') {
        return '1er degre';
    }

    if (value === '2nd_superficial') {
        return '2eme superficiel';
    }

    if (value === '2nd_deep') {
        return '2eme profond';
    }

    if (value === '3rd') {
        return '3eme degre';
    }

    if (value === 'donor') {
        return 'Site donneur';
    }

    return value;
}

function toneClasses(tone) {
    if (tone === 'critique') {
        return 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-200';
    }

    if (tone === 'severe') {
        return 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200';
    }

    if (tone === 'moderee') {
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-200';
    }

    return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200';
}

export default function Show({ hospitalisation, zones = [] }) {
    const { data, setData, put, processing, errors } = useForm({
        zones,
    });

    const sortedZones = useMemo(
        () =>
            [...(Array.isArray(data.zones) ? data.zones : [])].sort((left, right) =>
                left.body_part.localeCompare(right.body_part),
            ),
        [data.zones],
    );

    const submit = (event) => {
        event.preventDefault();
        put(route('modules.brulures.update', hospitalisation.id), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout title={`Brulures ${hospitalisation.visit_number}`}>
            <Head title={`Brulures ${hospitalisation.visit_number}`} />

            <section className="space-y-6">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-red-600 dark:text-red-400">
                                Cartographie
                            </p>
                            <h2 className="mt-2 font-display text-2xl font-bold">
                                {hospitalisation.patient?.full_name} ({hospitalisation.patient?.ipp})
                            </h2>
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                IEP {hospitalisation.visit_number} | Statut {hospitalisation.status}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href={route('modules.brulures')}
                                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Retour liste
                            </Link>
                            <Link
                                href={route('modules.evaluation-initiale', { admission_id: hospitalisation.id })}
                                className="rounded-lg bg-cyan-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700"
                            >
                                Evaluation initiale
                            </Link>
                        </div>
                    </div>

                    <div className="mt-5 grid gap-3 text-sm md:grid-cols-3">
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">TBSA courant</p>
                            <p className="font-semibold">{Number(hospitalisation.tbsa_percentage ?? 0).toFixed(2)}%</p>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Inhalation</p>
                            <p className="font-semibold">{hospitalisation.inhalation_injury ? 'Oui' : 'Non'}</p>
                        </div>
                        <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Classification</p>
                            <p className="mt-1">
                                <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${toneClasses(hospitalisation.classification?.tone)}`}
                                >
                                    {hospitalisation.classification?.label}
                                </span>
                            </p>
                        </div>
                    </div>
                </article>

                <form onSubmit={submit} className="space-y-5">
                    <BurnBodyMap
                        value={data.zones}
                        onChange={({ zones: mappedZones }) => setData('zones', mappedZones)}
                    />

                    {errors.zones ? (
                        <p className="rounded-lg border border-red-300 bg-red-100/60 px-3 py-2 text-sm font-semibold text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200">
                            {errors.zones}
                        </p>
                    ) : null}

                    <article className="rounded-2xl border border-slate-200 bg-white/80 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                        <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
                            <p className="text-sm font-semibold">Zones selectionnees</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Les zones "Site donneur" ne sont pas incluses dans le TBSA.
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-100 dark:bg-slate-800">
                                    <tr>
                                        <th className="px-3 py-2 text-left">Zone</th>
                                        <th className="px-3 py-2 text-left">Degre</th>
                                        <th className="px-3 py-2 text-left">Surface (%)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedZones.map((zone, index) => (
                                        <tr key={`${zone.body_part}-${index}`} className="border-t border-slate-200 dark:border-slate-700">
                                            <td className="px-3 py-2">{zone.body_part}</td>
                                            <td className="px-3 py-2">{degreeLabel(zone.degree)}</td>
                                            <td className="px-3 py-2">{Number(zone.surface_area ?? 0).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                    {sortedZones.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
                                                Aucune zone selectionnee.
                                            </td>
                                        </tr>
                                    ) : null}
                                </tbody>
                            </table>
                        </div>
                    </article>

                    <div className="flex justify-end gap-3">
                        <Link
                            href={route('modules.brulures')}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            Annuler
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {processing ? 'Enregistrement...' : 'Enregistrer cartographie'}
                        </button>
                    </div>
                </form>
            </section>
        </AppLayout>
    );
}
