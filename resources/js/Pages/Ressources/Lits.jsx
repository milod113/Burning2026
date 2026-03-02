import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Bed,
    Users,
    Search,
    Filter,
    Plus,
    Trash2,
    Edit,
    Power,
    PowerOff,
    CheckCircle,
    XCircle,
    AlertCircle,
    Info,
    Building,
    Hash,
    Activity,
    ArrowLeft,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Save,
    RotateCcw
} from 'lucide-react';

function toQuery(data) {
    return Object.entries(data).reduce((carry, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            carry[key] = value;
        }
        return carry;
    }, {});
}

function typeLabel(value) {
    if (value === 'standard') return 'Standard';
    if (value === 'rea') return 'Réanimation';
    if (value === 'isolement') return 'Isolement';
    if (value === 'post_op') return 'Post-opératoire';
    return value;
}

// Fonction pour obtenir la couleur du statut
const getStatusColor = (status) => {
    const colors = {
        'disponible': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
        'occupe': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        'maintenance': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
        'reserve': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
};

// Fonction pour obtenir la couleur du type
const getTypeColor = (type) => {
    const colors = {
        'standard': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        'rea': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        'isolement': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
        'post_op': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    };
    return colors[type] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
};

export default function Lits({
    lits = { data: [] },
    filters = {},
    statusOptions = [],
    typeOptions = [],
    salles = [],
}) {
    const rows = Array.isArray(lits?.data) ? lits.data : [];

    const createForm = useForm({
        salle_id: salles[0]?.id ?? '',
        code: '',
        bed_type: typeOptions[0] ?? 'standard',
        status: statusOptions[0] ?? 'disponible',
        is_active: true,
    });

    const filterForm = useForm({
        search: filters.search ?? '',
        status: filters.status ?? '',
        bed_type: filters.bed_type ?? '',
        salle_id: filters.salle_id ?? '',
        active: filters.active ?? '',
    });

    const submitCreate = (event) => {
        event.preventDefault();

        createForm.post(route('modules.lits.store'), {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset('code');
                createForm.setData('bed_type', typeOptions[0] ?? 'standard');
                createForm.setData('status', statusOptions[0] ?? 'disponible');
                createForm.setData('is_active', true);
                if (!createForm.data.salle_id && salles[0]) {
                    createForm.setData('salle_id', salles[0].id);
                }
            },
        });
    };

    const submitFilters = (event) => {
        event.preventDefault();

        router.get(route('modules.lits'), toQuery(filterForm.data), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        filterForm.setData({
            search: '',
            status: '',
            bed_type: '',
            salle_id: '',
            active: '',
        });

        router.get(route('modules.lits'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const updateStatus = (litId, nextStatus) => {
        router.patch(route('modules.lits.update', litId), {
            status: nextStatus,
        }, {
            preserveScroll: true,
        });
    };

    const toggleActive = (lit) => {
        router.patch(route('modules.lits.update', lit.id), {
            is_active: !lit.is_active,
        }, {
            preserveScroll: true,
        });
    };

    const deleteLit = (lit) => {
        if (!window.confirm(`Supprimer le lit ${lit.code} ?`)) {
            return;
        }

        router.delete(route('modules.lits.destroy', lit.id), {
            preserveScroll: true,
        });
    };

    // Statistiques
    const totalLits = rows.length;
    const litsDisponibles = rows.filter(l => l.status === 'disponible' && l.is_active).length;
    const litsOccupes = rows.filter(l => l.status === 'occupe' && l.is_active).length;
    const litsMaintenance = rows.filter(l => l.status === 'maintenance' || !l.is_active).length;

    return (
        <AppLayout title="Gestion des lits">
            <Head title="Gestion des lits" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Bed className="h-8 w-8 text-red-500" />
                                    Gestion des lits
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Configuration et suivi des lits par salle
                                </p>
                            </div>
                        </div>

                        {/* Stats rapides */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-4 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-blue-500 p-2">
                                        <Bed className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-blue-600 dark:text-blue-400">Total lits</p>
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                            {totalLits}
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
                                        <p className="text-xs text-green-600 dark:text-green-400">Disponibles</p>
                                        <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            {litsDisponibles}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-red-50 to-red-100/50 p-4 dark:from-red-900/20 dark:to-red-800/10 border border-red-200 dark:border-red-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-red-500 p-2">
                                        <XCircle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-red-600 dark:text-red-400">Occupés</p>
                                        <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                                            {litsOccupes}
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
                                        <p className="text-xs text-amber-600 dark:text-amber-400">Maintenance</p>
                                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                                            {litsMaintenance}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <section className="grid gap-6 xl:grid-cols-[1fr_1.5fr]">
                        {/* Formulaire de création */}
                        <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90 h-fit">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-gradient-to-r from-red-500 to-red-600 p-2.5 shadow-lg">
                                    <Plus className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Nouveau lit
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Ajout et configuration de la capacité en lits
                                    </p>
                                </div>
                            </div>

                            <form onSubmit={submitCreate} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        <Building className="h-4 w-4 text-gray-400" />
                                        Salle <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={createForm.data.salle_id}
                                        onChange={(event) => createForm.setData('salle_id', event.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        required
                                    >
                                        {salles.map((salle) => (
                                            <option key={salle.id} value={salle.id}>
                                                {salle.code} - {salle.name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError className="mt-1" message={createForm.errors.salle_id} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        <Hash className="h-4 w-4 text-gray-400" />
                                        Code lit <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={createForm.data.code}
                                        onChange={(event) => createForm.setData('code', event.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        placeholder="Ex: LIT-101"
                                        required
                                    />
                                    <InputError className="mt-1" message={createForm.errors.code} />
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            <Activity className="h-4 w-4 text-gray-400" />
                                            Type <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={createForm.data.bed_type}
                                            onChange={(event) => createForm.setData('bed_type', event.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            required
                                        >
                                            {typeOptions.map((option) => (
                                                <option key={option} value={option}>
                                                    {typeLabel(option)}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError className="mt-1" message={createForm.errors.bed_type} />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            <Info className="h-4 w-4 text-gray-400" />
                                            Statut <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={createForm.data.status}
                                            onChange={(event) => createForm.setData('status', event.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            required
                                        >
                                            {statusOptions.map((option) => (
                                                <option key={option} value={option}>
                                                    {option.charAt(0).toUpperCase() + option.slice(1)}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError className="mt-1" message={createForm.errors.status} />
                                    </div>
                                </div>

                                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={createForm.data.is_active}
                                        onChange={(event) => createForm.setData('is_active', event.target.checked)}
                                        className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700"
                                    />
                                    <div className="flex items-center gap-2">
                                        <Power className="h-4 w-4 text-green-500" />
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Lit actif
                                        </span>
                                    </div>
                                </label>

                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {createForm.processing ? (
                                        <>
                                            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                            </svg>
                                            Enregistrement...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" />
                                            Enregistrer le lit
                                        </>
                                    )}
                                </button>
                            </form>
                        </article>

                        {/* Liste des lits */}
                        <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-2.5 shadow-lg">
                                    <Bed className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Lits existants
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Suivi du statut des lits par salle
                                    </p>
                                </div>
                            </div>

                            {/* Filtres */}
                            <form onSubmit={submitFilters} className="mb-6 grid gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50 sm:grid-cols-2 xl:grid-cols-6">
                                <div className="xl:col-span-2">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={filterForm.data.search}
                                            onChange={(event) => filterForm.setData('search', event.target.value)}
                                            placeholder="Code lit, salle..."
                                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 pl-10 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                        />
                                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    </div>
                                </div>
                                <div>
                                    <select
                                        value={filterForm.data.salle_id}
                                        onChange={(event) => filterForm.setData('salle_id', event.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                    >
                                        <option value="">Toutes salles</option>
                                        {salles.map((salle) => (
                                            <option key={salle.id} value={salle.id}>
                                                {salle.code}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <select
                                        value={filterForm.data.bed_type}
                                        onChange={(event) => filterForm.setData('bed_type', event.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                    >
                                        <option value="">Tous types</option>
                                        {typeOptions.map((option) => (
                                            <option key={option} value={option}>
                                                {typeLabel(option)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <select
                                        value={filterForm.data.status}
                                        onChange={(event) => filterForm.setData('status', event.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                    >
                                        <option value="">Tous statuts</option>
                                        {statusOptions.map((option) => (
                                            <option key={option} value={option}>
                                                {option.charAt(0).toUpperCase() + option.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <select
                                        value={filterForm.data.active}
                                        onChange={(event) => filterForm.setData('active', event.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                    >
                                        <option value="">Tous états</option>
                                        <option value="1">Actifs</option>
                                        <option value="0">Inactifs</option>
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
                                >
                                    <Filter className="h-4 w-4" />
                                    Filtrer
                                </button>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-2 rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    <RotateCcw className="h-4 w-4" />
                                    Reset
                                </button>
                            </form>

                            {/* Tableau des lits */}
                            <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 dark:bg-gray-800">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Salle</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Code lit</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Type</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Statut</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">État</th>
                                                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                            {rows.map((lit) => (
                                                <tr key={lit.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        <div>
                                                            <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                                                                <Building className="h-3 w-3 text-gray-400" />
                                                                {lit.salle?.code}
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400">{lit.salle?.name}</p>
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-900 dark:text-white">
                                                        <span className="flex items-center gap-1">
                                                            <Hash className="h-3 w-3 text-gray-400" />
                                                            {lit.code}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getTypeColor(lit.bed_type)}`}>
                                                            {typeLabel(lit.bed_type)}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        <select
                                                            value={lit.status}
                                                            onChange={(event) => updateStatus(lit.id, event.target.value)}
                                                            className="rounded-xl border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        >
                                                            {statusOptions.map((option) => (
                                                                <option key={option} value={option}>
                                                                    {option.charAt(0).toUpperCase() + option.slice(1)}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                                                                lit.is_active
                                                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                                            }`}
                                                        >
                                                            {lit.is_active ? (
                                                                <Power className="h-3 w-3" />
                                                            ) : (
                                                                <PowerOff className="h-3 w-3" />
                                                            )}
                                                            {lit.is_active ? 'Actif' : 'Inactif'}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-3">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleActive(lit)}
                                                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                                                    lit.is_active
                                                                        ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-900/50'
                                                                        : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 dark:hover:bg-green-900/50'
                                                                }`}
                                                            >
                                                                {lit.is_active ? (
                                                                    <>
                                                                        <PowerOff className="h-3 w-3" />
                                                                        Désactiver
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Power className="h-3 w-3" />
                                                                        Activer
                                                                    </>
                                                                )}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => deleteLit(lit)}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
                                                            >
                                                                <Trash2 className="h-3 w-3" />
                                                                Supprimer
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {rows.length === 0 && (
                                                <tr>
                                                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                                        <div className="flex flex-col items-center gap-2">
                                                            <Bed className="h-8 w-8 text-gray-400" />
                                                            <p>Aucun lit trouvé</p>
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
                                    Page {lits.current_page ?? 1} sur {lits.last_page ?? 1}
                                </p>
                                <div className="flex items-center gap-2">
                                    {lits.prev_page_url ? (
                                        <Link
                                            href={lits.prev_page_url}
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
                                    {lits.next_page_url ? (
                                        <Link
                                            href={lits.next_page_url}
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
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
