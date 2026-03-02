import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Flame,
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
    Activity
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

function degreeLabel(value) {
    if (value === '1st') return '1er degré';
    if (value === '2nd_superficial') return '2ème superficiel';
    if (value === '2nd_deep') return '2ème profond';
    if (value === '3rd') return '3ème degré';
    return value || 'Non renseigné';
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

export default function Index({
    admissions = { data: [] },
    filters = {},
    statusOptions = [],
    degreeOptions = [],
}) {
    const rows = Array.isArray(admissions?.data) ? admissions.data : [];
    const filterForm = useForm({
        search: filters.search ?? '',
        status: filters.status ?? '',
        degree: filters.degree ?? '',
    });

    const submitFilters = (event) => {
        event.preventDefault();
        router.get(route('modules.brulures'), toQuery(filterForm.data), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        filterForm.setData({
            search: '',
            status: '',
            degree: '',
        });
        router.get(route('modules.brulures'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    // Statistiques
    const totalPatients = rows.length;
    const tbsaMoyen = rows.length > 0
        ? (rows.reduce((acc, r) => acc + (parseFloat(r.tbsa_percentage) || 0), 0) / rows.length).toFixed(1)
        : 0;

    return (
        <AppLayout title="Brûlures">
            <Head title="Brûlures" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Flame className="h-8 w-8 text-red-500" />
                                    Brûlures
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Cartographie des zones anatomiques et suivi de TBSA
                                </p>
                            </div>
                            <Link
                                href={route('modules.classifications')}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                <Activity className="h-4 w-4" />
                                Voir classifications
                            </Link>
                        </div>

                        {/* Stats rapides */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-4 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-blue-500 p-2">
                                        <Users className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-blue-600 dark:text-blue-400">Patients</p>
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                            {totalPatients}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-red-50 to-red-100/50 p-4 dark:from-red-900/20 dark:to-red-800/10 border border-red-200 dark:border-red-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-red-500 p-2">
                                        <Flame className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-red-600 dark:text-red-400">TBSA moyen</p>
                                        <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                                            {tbsaMoyen}%
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-amber-500 p-2">
                                        <AlertCircle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-amber-600 dark:text-amber-400">Critiques</p>
                                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                                            {rows.filter(r => r.classification?.tone === 'critique').length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-green-50 to-green-100/50 p-4 dark:from-green-900/20 dark:to-green-800/10 border border-green-200 dark:border-green-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-green-500 p-2">
                                        <CheckCircle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-green-600 dark:text-green-400">Stables</p>
                                        <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            {rows.filter(r => r.classification?.tone === 'moderee').length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filtres */}
                    <article className="mb-6 rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <form onSubmit={submitFilters} className="grid gap-4 md:grid-cols-[1.6fr_1fr_1fr_auto_auto]">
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
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Degré max
                                </label>
                                <select
                                    value={filterForm.data.degree}
                                    onChange={(event) => filterForm.setData('degree', event.target.value)}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Tous</option>
                                    {degreeOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {degreeLabel(option)}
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
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">IPP</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">IEP</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">TBSA</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Degré max</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Classification</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {rows.map((admission) => (
                                        <tr key={admission.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                            <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                {admission.patient?.full_name}
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-600 dark:text-gray-300">
                                                <span className="flex items-center gap-1">
                                                    <Hash className="h-3 w-3 text-gray-400" />
                                                    {admission.patient?.ipp}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                                                <span className="flex items-center gap-1">
                                                    <FileText className="h-3 w-3 text-gray-400" />
                                                    {admission.visit_number}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className="font-semibold text-red-600 dark:text-red-400">
                                                    {admission.tbsa_percentage}%
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getDegreeColor(admission.highest_degree)}`}>
                                                    {admission.highest_degree_label}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${toneClasses(admission.classification?.tone)}`}>
                                                    {admission.classification?.label}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <Link
                                                    href={route('modules.brulures.show', admission.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-red-600 to-red-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-red-700 hover:to-red-600 hover:shadow"
                                                >
                                                    <Flame className="h-3 w-3" />
                                                    Cartographie
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                    {rows.length === 0 && (
                                        <tr>
                                            <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                                <div className="flex flex-col items-center gap-2">
                                                    <Flame className="h-8 w-8 text-gray-400" />
                                                    <p>Aucune donnée de brûlure trouvée</p>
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

                        {/* Pied de page avec info */}
                        <div className="border-t border-gray-200 bg-gray-50/50 px-4 py-2 dark:border-gray-700 dark:bg-gray-800/50">
                            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                <Info className="h-3 w-3" />
                                <span>Classification selon l'échelle de Benaim - Mise à jour en temps réel</span>
                            </div>
                        </div>
                    </article>
                </div>
            </div>
        </AppLayout>
    );
}
