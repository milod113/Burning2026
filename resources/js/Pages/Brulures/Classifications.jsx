import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Layers,
    Search,
    Filter,
    Users,
    FileText,
    Hash,
    ChevronLeft,
    ChevronRight,
    Info,
    AlertCircle,
    CheckCircle,
    XCircle,
    Activity,
    Flame,
    AlertTriangle,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    Heart,
    Wind,
    Droplets,
    Gauge
} from 'lucide-react';

function toQuery(data) {
    return Object.entries(data).reduce((carry, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            carry[key] = value;
        }
        return carry;
    }, {});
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

function getToneIcon(tone) {
    if (tone === 'critique') return <AlertCircle className="h-3 w-3" />;
    if (tone === 'severe') return <AlertTriangle className="h-3 w-3" />;
    if (tone === 'moderee') return <TrendingUp className="h-3 w-3" />;
    return <CheckCircle className="h-3 w-3" />;
}

function getToneColor(tone) {
    const colors = {
        'critique': 'text-red-600 dark:text-red-400',
        'severe': 'text-orange-600 dark:text-orange-400',
        'moderee': 'text-yellow-600 dark:text-yellow-400',
        'leger': 'text-emerald-600 dark:text-emerald-400'
    };
    return colors[tone] || 'text-gray-600 dark:text-gray-400';
}

// Fonction pour obtenir la couleur du degré
const getDegreeColor = (degree) => {
    const colors = {
        '1st': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
        '2nd_superficial': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
        '2nd_deep': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
        '3rd': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        'donor': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    };
    return colors[degree] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
};

export default function Classifications({
    admissions = { data: [] },
    filters = {},
    statusOptions = [],
}) {
    const rows = Array.isArray(admissions?.data) ? admissions.data : [];
    const filterForm = useForm({
        search: filters.search ?? '',
        status: filters.status ?? '',
    });

    const submitFilters = (event) => {
        event.preventDefault();
        router.get(route('modules.classifications'), toQuery(filterForm.data), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        filterForm.setData({
            search: '',
            status: '',
        });
        router.get(route('modules.classifications'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    // Statistiques
    const totalPatients = rows.length;
    const critiques = rows.filter(r => r.classification?.tone === 'critique').length;
    const severes = rows.filter(r => r.classification?.tone === 'severe').length;
    const moderes = rows.filter(r => r.classification?.tone === 'moderee').length;
    const legers = rows.filter(r => r.classification?.tone === 'leger').length;

    return (
        <AppLayout title="Classifications">
            <Head title="Classifications" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Layers className="h-8 w-8 text-red-500" />
                                    Classifications des brûlures
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Priorisation clinique basée sur TBSA, degré maximal et inhalation
                                </p>
                            </div>
                            <Link
                                href={route('modules.brulures')}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Retour cartographie
                            </Link>
                        </div>

                        {/* Stats rapides - distribution des classifications */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl bg-gradient-to-br from-red-50 to-red-100/50 p-4 dark:from-red-900/20 dark:to-red-800/10 border border-red-200 dark:border-red-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-red-500 p-2">
                                        <AlertCircle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-red-600 dark:text-red-400">Critique</p>
                                        <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                                            {critiques}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-orange-50 to-orange-100/50 p-4 dark:from-orange-900/20 dark:to-orange-800/10 border border-orange-200 dark:border-orange-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-orange-500 p-2">
                                        <AlertTriangle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-orange-600 dark:text-orange-400">Sévère</p>
                                        <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                                            {severes}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-yellow-50 to-yellow-100/50 p-4 dark:from-yellow-900/20 dark:to-yellow-800/10 border border-yellow-200 dark:border-yellow-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-yellow-500 p-2">
                                        <TrendingUp className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-yellow-600 dark:text-yellow-400">Modérée</p>
                                        <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                                            {moderes}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-4 dark:from-emerald-900/20 dark:to-emerald-800/10 border border-emerald-200 dark:border-emerald-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-emerald-500 p-2">
                                        <CheckCircle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-emerald-600 dark:text-emerald-400">Léger</p>
                                        <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                                            {legers}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filtres */}
                    <article className="mb-6 rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <form onSubmit={submitFilters} className="grid gap-4 md:grid-cols-[1.7fr_1fr_auto_auto]">
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Recherche
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={filterForm.data.search}
                                        onChange={(event) => filterForm.setData('search', event.target.value)}
                                        placeholder="IEP, IPP, nom, prénom"
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                    />
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Statut
                                </label>
                                <select
                                    value={filterForm.data.status}
                                    onChange={(event) => filterForm.setData('status', event.target.value)}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Tous</option>
                                    {statusOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option.charAt(0).toUpperCase() + option.slice(1)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center gap-2 self-end rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
                            >
                                <Filter className="h-4 w-4" />
                                Filtrer
                            </button>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="self-end rounded-xl border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                Réinitialiser
                            </button>
                        </form>
                    </article>

                    {/* Tableau */}
                    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white/90 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-800">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Patient</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">IEP</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Statut</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">TBSA</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Degré max</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Risque</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Détails</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {rows.map((admission) => (
                                        <tr key={admission.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        {admission.patient?.full_name}
                                                    </p>
                                                    <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                        <Hash className="h-3 w-3" />
                                                        {admission.patient?.ipp}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                                                <span className="flex items-center gap-1">
                                                    <FileText className="h-3 w-3 text-gray-400" />
                                                    {admission.visit_number}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                                                    admission.status === 'urgences' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                                                    admission.status === 'hospitalise' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                                                    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                                }`}>
                                                    {admission.status}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className="font-semibold text-red-600 dark:text-red-400">
                                                    {admission.tbsa_percentage}%
                                                </span>
                                                {admission.inhalation_injury && (
                                                    <span className="ml-2 inline-flex items-center gap-1 text-xs text-purple-600 dark:text-purple-400">
                                                        <Wind className="h-3 w-3" />
                                                        Inhalation
                                                    </span>
                                                )}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getDegreeColor(admission.highest_degree)}`}>
                                                    {admission.highest_degree_label}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${toneClasses(admission.classification?.tone)}`}>
                                                    {getToneIcon(admission.classification?.tone)}
                                                    {admission.classification?.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300 max-w-xs">
                                                <div className="flex items-start gap-1">
                                                    <Info className="h-3 w-3 text-gray-400 mt-0.5 flex-shrink-0" />
                                                    <span>{admission.classification?.rationale || 'N/A'}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {rows.length === 0 && (
                                        <tr>
                                            <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                                <div className="flex flex-col items-center gap-2">
                                                    <Layers className="h-8 w-8 text-gray-400" />
                                                    <p>Aucune classification disponible</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 dark:border-gray-700">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Page {admissions.current_page ?? 1} sur {admissions.last_page ?? 1}
                            </p>
                            <div className="flex items-center gap-2">
                                {admissions.prev_page_url ? (
                                    <Link
                                        href={admissions.prev_page_url}
                                        preserveScroll
                                        className="inline-flex items-center gap-1 rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                                    >
                                        <ChevronLeft className="h-3 w-3" />
                                        Précédent
                                    </Link>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-400 dark:border-gray-800 dark:text-gray-500 cursor-not-allowed">
                                        <ChevronLeft className="h-3 w-3" />
                                        Précédent
                                    </span>
                                )}
                                {admissions.next_page_url ? (
                                    <Link
                                        href={admissions.next_page_url}
                                        preserveScroll
                                        className="inline-flex items-center gap-1 rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                                    >
                                        Suivant
                                        <ChevronRight className="h-3 w-3" />
                                    </Link>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-400 dark:border-gray-800 dark:text-gray-500 cursor-not-allowed">
                                        Suivant
                                        <ChevronRight className="h-3 w-3" />
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Légende des classifications */}
                        <div className="border-t border-gray-200 bg-gray-50/50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800/50">
                            <div className="flex flex-wrap items-center gap-4 text-xs">
                                <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                                    <span className="h-2 w-2 rounded-full bg-red-500"></span>
                                    Critique : Risque vital immédiat
                                </span>
                                <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                                    <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                                    Sévère : Surveillance intensive
                                </span>
                                <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                                    <span className="h-2 w-2 rounded-full bg-yellow-500"></span>
                                    Modérée : Soins spécialisés
                                </span>
                                <span className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                                    Léger : Suivi ambulatoire
                                </span>
                            </div>
                        </div>
                    </article>
                </div>
            </div>
        </AppLayout>
    );
}
