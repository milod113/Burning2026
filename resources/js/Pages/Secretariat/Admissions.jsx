import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Users,
    Clock,
    Bed,
    Activity,
    Wind,
    Search,
    Calendar,
    Filter,
    ChevronLeft,
    ChevronRight,
    ListFilter,
    FileText,
    Clock as ClockIcon
} from 'lucide-react';

function formatDateTime(value) {
    if (!value) return 'N/A';
    return new Date(value).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function toQuery(data) {
    return Object.entries(data).reduce((accumulator, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            accumulator[key] = value;
        }
        return accumulator;
    }, {});
}

// Fonction pour obtenir la couleur du statut
const getStatusColor = (status) => {
    const colors = {
        'urgences': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        'hospitalise': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
        'sortie': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
        'transfert': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
};

export default function Index({
    admissions = { data: [] },
    filters = {},
    statusOptions = [],
}) {
    const rows = Array.isArray(admissions?.data) ? admissions.data : [];

    const filterForm = useForm({
        search: filters.search ?? '',
        status: filters.status ?? '',
        from: filters.from ?? '',
        to: filters.to ?? '',
    });

    const submitFilters = (event) => {
        event.preventDefault();
        router.get(route('secretariat.admissions.index'), toQuery(filterForm.data), {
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
        router.get(route('secretariat.admissions.index'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    return (
        <AppLayout title="Admissions Patients">
            <Head title="Admissions Patients" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Users className="h-8 w-8 text-red-500" />
                                    Gestion des Admissions
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Gérez les admissions des patients brûlés en temps réel
                                </p>
                            </div>
                            <Link
                                href={route('secretariat.admissions.create')}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-all hover:from-red-700 hover:to-red-600 hover:shadow-xl"
                            >
                                + Nouvelle admission
                            </Link>
                        </div>

                        {/* Stats rapides */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl bg-gradient-to-br from-red-50 to-red-100/50 p-4 dark:from-red-900/20 dark:to-red-800/10 border border-red-200 dark:border-red-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-red-500 p-2">
                                        <Clock className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-red-600 dark:text-red-400">Urgences</p>
                                        <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                                            {rows.filter(r => r.status === 'urgences').length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-4 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-blue-500 p-2">
                                        <Bed className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-blue-600 dark:text-blue-400">Hospitalisés</p>
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                            {rows.filter(r => r.status === 'hospitalise').length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-amber-500 p-2">
                                        <Activity className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-amber-600 dark:text-amber-400">TBSA Moyen</p>
                                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                                            {Math.round(rows.reduce((acc, r) => acc + (parseFloat(r.tbsa_percentage) || 0), 0) / (rows.length || 1))}%
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-4 dark:from-purple-900/20 dark:to-purple-800/10 border border-purple-200 dark:border-purple-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-500 p-2">
                                        <Wind className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-purple-600 dark:text-purple-400">Inhalations</p>
                                        <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                            {rows.filter(r => r.inhalation_injury).length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Liste des admissions */}
                    <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                            <div className="rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-2.5 shadow-lg">
                                <ListFilter className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Admissions en cours
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Recherche, filtrage et gestion des dossiers
                                </p>
                            </div>
                        </div>

                        {/* Filtres */}
                        <form onSubmit={submitFilters} className="mb-6 grid gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50 sm:grid-cols-2 lg:grid-cols-5">
                            <div className="lg:col-span-2">
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Recherche
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={filterForm.data.search}
                                        onChange={(event) => filterForm.setData('search', event.target.value)}
                                        placeholder="IPP, nom, prénom, IEP..."
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 pl-10 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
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
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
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
                                    Du
                                </label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={filterForm.data.from}
                                        onChange={(event) => filterForm.setData('from', event.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 pl-10 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                    />
                                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Au
                                </label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={filterForm.data.to}
                                        onChange={(event) => filterForm.setData('to', event.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 pl-10 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                    />
                                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>
                            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
                                >
                                    <Filter className="h-4 w-4" />
                                    Filtrer
                                </button>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    Réinitialiser
                                </button>
                            </div>
                        </form>

                        {/* Tableau des admissions */}
                        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 dark:bg-gray-800">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Patient</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">IPP</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">IEP</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Lit</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Admission</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Statut</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {rows.map((admission) => (
                                            <tr key={admission.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                    {admission.patient?.last_name} {admission.patient?.first_name}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                                                    {admission.patient?.ipp}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                                                    {admission.visit_number}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    {admission.lit ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                                            <Bed className="h-3 w-3" />
                                                            [{admission.lit?.salle?.code ?? 'S/N'}] {admission.lit.code}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400">N/A</span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                                                    <span className="inline-flex items-center gap-1">
                                                        <ClockIcon className="h-3 w-3 text-gray-400" />
                                                        {formatDateTime(admission.admitted_at)}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(admission.status)}`}>
                                                        {admission.status}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <Link
                                                        href={route('secretariat.admissions.show', admission.id)}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-red-600 to-red-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-red-700 hover:to-red-600 hover:shadow"
                                                    >
                                                        Ouvrir
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                        {rows.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                                    <div className="flex flex-col items-center gap-2">
                                                        <FileText className="h-8 w-8 text-gray-400" />
                                                        <p>Aucune admission trouvée</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Pagination */}
                        <div className="mt-4 flex items-center justify-between">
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
                    </article>
                </div>
            </div>
        </AppLayout>
    );
}
