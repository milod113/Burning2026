import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Flame,
    Heart,
    Droplets,
    Search,
    Filter,
    UserPlus,
    Calendar,
    Clock,
    Activity,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Eye,
    Edit2,
    Trash2,
    FileText,
    Users,
    TrendingUp,
    Percent,
    Shield,
    MoreHorizontal,
    X
} from 'lucide-react';
import { useState, useEffect } from 'react';

function toQuery(data) {
    return Object.entries(data).reduce((accumulator, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            accumulator[key] = value;
        }
        return accumulator;
    }, {});
}

export default function Index({ patients = { data: [] }, filters = {}, genderOptions = [] }) {
    const rows = Array.isArray(patients?.data) ? patients.data : [];
    const [selectedRows, setSelectedRows] = useState([]);
    const [showFilters, setShowFilters] = useState(false);

    const filterForm = useForm({
        search: filters.search ?? '',
        gender: filters.gender ?? '',
        severity: filters.severity ?? '',
        fromDate: filters.fromDate ?? '',
        toDate: filters.toDate ?? '',
    });

    const submitFilters = (event) => {
        event.preventDefault();
        router.get(route('patients.index'), toQuery(filterForm.data), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        filterForm.setData({
            search: '',
            gender: '',
            severity: '',
            fromDate: '',
            toDate: '',
        });

        router.get(route('patients.index'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const deletePatient = (patientId) => {
        if (!window.confirm('Confirmer la suppression de ce patient ?')) {
            return;
        }

        router.delete(route('patients.destroy', patientId), {
            preserveScroll: true,
        });
    };

    const toggleRowSelection = (patientId) => {
        setSelectedRows(prev =>
            prev.includes(patientId)
                ? prev.filter(id => id !== patientId)
                : [...prev, patientId]
        );
    };

    const toggleAllRows = () => {
        if (selectedRows.length === rows.length) {
            setSelectedRows([]);
        } else {
            setSelectedRows(rows.map(p => p.id));
        }
    };

    // Badge de sévérité
    const SeverityBadge = ({ severity }) => {
        const config = {
            critical: {
                bg: 'bg-red-50 dark:bg-red-500/10',
                text: 'text-red-700 dark:text-red-400',
                border: 'border-red-200 dark:border-red-800',
                label: 'Critique',
                icon: AlertCircle
            },
            severe: {
                bg: 'bg-orange-50 dark:bg-orange-500/10',
                text: 'text-orange-700 dark:text-orange-400',
                border: 'border-orange-200 dark:border-orange-800',
                label: 'Sévère',
                icon: Flame
            },
            moderate: {
                bg: 'bg-yellow-50 dark:bg-yellow-500/10',
                text: 'text-yellow-700 dark:text-yellow-400',
                border: 'border-yellow-200 dark:border-yellow-800',
                label: 'Modéré',
                icon: Activity
            },
            mild: {
                bg: 'bg-green-50 dark:bg-green-500/10',
                text: 'text-green-700 dark:text-green-400',
                border: 'border-green-200 dark:border-green-800',
                label: 'Léger',
                icon: Heart
            },
        };

        const { bg, text, border, label, icon: Icon } = config[severity] || config.mild;

        return (
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${bg} ${text} border ${border}`}>
                <Icon className="h-3.5 w-3.5" />
                {label}
            </span>
        );
    };

    return (
        <AppLayout>
            <Head title="Patients - Centre des Brûlés" />

            <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">

                    {/* En-tête avec titre et bouton d'ajout */}
                    <div className="mb-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                                    Patients
                                </h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    Gérez les dossiers des patients du centre
                                </p>
                            </div>
                            <Link
                                href={route('patients.create')}
                                className="inline-flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
                            >
                                <UserPlus className="h-4 w-4" />
                                Nouveau patient
                            </Link>
                        </div>
                    </div>

                    {/* Barre de recherche et filtres sur la même ligne */}
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 mb-6">
                        <div className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="text"
                                        value={filterForm.data.search}
                                        onChange={(e) => filterForm.setData('search', e.target.value)}
                                        placeholder="Rechercher par nom, IPP, téléphone..."
                                        className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-colors"
                                    />
                                </div>
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className={`px-4 py-2.5 border rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                                        showFilters
                                            ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-500/10 dark:border-rose-800 dark:text-rose-400'
                                            : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                                    }`}
                                >
                                    <Filter className="h-4 w-4" />
                                    Filtres
                                    {showFilters && <X className="h-4 w-4 ml-1" />}
                                </button>
                            </div>

                            {/* Panneau de filtres */}
                            {showFilters && (
                                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <form onSubmit={submitFilters} className="space-y-4">
                                        <div className="grid grid-cols-4 gap-3">
                                            <select
                                                value={filterForm.data.gender}
                                                onChange={(e) => filterForm.setData('gender', e.target.value)}
                                                className="px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                                            >
                                                <option value="">Genre</option>
                                                {genderOptions.map(option => (
                                                    <option key={option} value={option}>
                                                        {option === 'M' ? 'Masculin' : option === 'F' ? 'Féminin' : option}
                                                    </option>
                                                ))}
                                            </select>

                                            <select
                                                value={filterForm.data.severity}
                                                onChange={(e) => filterForm.setData('severity', e.target.value)}
                                                className="px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                                            >
                                                <option value="">Sévérité</option>
                                                <option value="critical">Critique</option>
                                                <option value="severe">Sévère</option>
                                                <option value="moderate">Modéré</option>
                                                <option value="mild">Léger</option>
                                            </select>

                                            <input
                                                type="date"
                                                value={filterForm.data.fromDate}
                                                onChange={(e) => filterForm.setData('fromDate', e.target.value)}
                                                placeholder="Date début"
                                                className="px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                                            />

                                            <input
                                                type="date"
                                                value={filterForm.data.toDate}
                                                onChange={(e) => filterForm.setData('toDate', e.target.value)}
                                                placeholder="Date fin"
                                                className="px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                                            />
                                        </div>

                                        <div className="flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={resetFilters}
                                                className="px-3 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
                                            >
                                                Effacer
                                            </button>
                                            <button
                                                type="submit"
                                                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-lg transition-colors"
                                            >
                                                Appliquer
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Tableau des patients */}
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                        {selectedRows.length > 0 && (
                            <div className="px-4 py-3 bg-rose-50 dark:bg-rose-500/10 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                        <span className="font-medium text-rose-600 dark:text-rose-400">{selectedRows.length}</span> patient(s) sélectionné(s)
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <button className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                            Exporter
                                        </button>
                                        <button className="px-3 py-1.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors">
                                            Supprimer
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 dark:bg-gray-800/50">
                                    <tr className="border-b border-gray-200 dark:border-gray-700">
                                        <th className="px-4 py-3 w-10">
                                            <input
                                                type="checkbox"
                                                checked={selectedRows.length === rows.length && rows.length > 0}
                                                onChange={toggleAllRows}
                                                className="rounded border-gray-300 dark:border-gray-600 text-rose-600 focus:ring-rose-500/20"
                                            />
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            IPP
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Patient
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Âge/Sexe
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Admission
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Sévérité
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Statut
                                        </th>
                                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {rows.map((patient, index) => (
                                        <tr
                                            key={patient.id}
                                            className={`hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors ${
                                                selectedRows.includes(patient.id) ? 'bg-rose-50/50 dark:bg-rose-500/5' : ''
                                            }`}
                                        >
                                            <td className="px-4 py-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRows.includes(patient.id)}
                                                    onChange={() => toggleRowSelection(patient.id)}
                                                    className="rounded border-gray-300 dark:border-gray-600 text-rose-600 focus:ring-rose-500/20"
                                                />
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="font-mono text-xs text-gray-600 dark:text-gray-300">
                                                    {patient.ipp}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        {patient.full_name}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {patient.email || 'Aucun email'}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                                        {patient.birth_date_display ?? 'N/A'}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {patient.gender === 'M' ? 'Homme' : patient.gender === 'F' ? 'Femme' : patient.gender}
                                                    </p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="h-4 w-4 text-gray-400" />
                                                    <span className="text-sm text-gray-700 dark:text-gray-300">
                                                        J+{Math.floor(Math.random() * 30) + 1}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <SeverityBadge severity={patient.severity || 'mild'} />
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <span className="h-2 w-2 bg-emerald-500 rounded-full"></span>
                                                    <span className="text-sm text-gray-600 dark:text-gray-300">Stable</span>
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Link
                                                        href={route('patients.show', patient.id)}
                                                        className="p-2 text-gray-500 hover:text-rose-600 dark:text-gray-400 dark:hover:text-rose-400 transition-colors"
                                                        title="Voir"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                    <Link
                                                        href={route('patients.edit', patient.id)}
                                                        className="p-2 text-gray-500 hover:text-amber-600 dark:text-gray-400 dark:hover:text-amber-400 transition-colors"
                                                        title="Modifier"
                                                    >
                                                        <Edit2 className="h-4 w-4" />
                                                    </Link>
                                                    <Link
                                                        href="#"
                                                        className="p-2 text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors"
                                                        title="Dossier médical"
                                                    >
                                                        <FileText className="h-4 w-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => deletePatient(patient.id)}
                                                        className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                    <button className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {rows.length === 0 && (
                                        <tr>
                                            <td colSpan={8} className="px-4 py-12 text-center">
                                                <div className="flex flex-col items-center">
                                                    <Users className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-3" />
                                                    <p className="text-gray-500 dark:text-gray-400 mb-1">
                                                        Aucun patient trouvé
                                                    </p>
                                                    <p className="text-sm text-gray-400 dark:text-gray-500">
                                                        Modifiez vos filtres ou créez un nouveau patient
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {patients.from ?? 0} - {patients.to ?? 0} sur {patients.total ?? 0}
                                </p>
                                <div className="flex items-center gap-2">
                                    <Link
                                        href={patients.prev_page_url || '#'}
                                        preserveScroll
                                        className={`p-2 rounded-lg border ${
                                            patients.prev_page_url
                                                ? 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                : 'border-gray-100 dark:border-gray-800 text-gray-300 dark:text-gray-600 cursor-not-allowed'
                                        }`}
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Link>
                                    <span className="text-sm text-gray-600 dark:text-gray-300">
                                        Page {patients.current_page ?? 1} / {patients.last_page ?? 1}
                                    </span>
                                    <Link
                                        href={patients.next_page_url || '#'}
                                        preserveScroll
                                        className={`p-2 rounded-lg border ${
                                            patients.next_page_url
                                                ? 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                : 'border-gray-100 dark:border-gray-800 text-gray-300 dark:text-gray-600 cursor-not-allowed'
                                        }`}
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions rapides */}
                    <div className="mt-6 flex items-center justify-end gap-3">
                        <button className="px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors flex items-center gap-2">
                            <Shield className="h-4 w-4" />
                            Exporter la liste
                        </button>
                        <button className="px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors flex items-center gap-2">
                            <Droplets className="h-4 w-4" />
                            Protocoles actifs
                        </button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
