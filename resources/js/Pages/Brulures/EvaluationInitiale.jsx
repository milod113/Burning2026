import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useMemo } from 'react';
import {
    Users,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    FileText,
    Clock,
    Calendar,
    Weight,
    Ruler,
    Droplets,
    Wind,
    Activity,
    Heart,
    Thermometer,
    Brain,
    AlertCircle,
    Gauge,
    Timer,
    UserCheck,
    Stethoscope,
    Scale,
    TrendingUp,
    TrendingDown,
    Save,
    User,
    Hash,
    Clock3,
    Flame,
    Bed,
    Ambulance,
    Hospital
} from 'lucide-react';

function toQuery(data) {
    return Object.entries(data).reduce((carry, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            carry[key] = value;
        }
        return carry;
    }, {});
}

function toDateTimeLocal(value) {
    if (!value) return '';

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    const timezoneOffset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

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

export default function EvaluationInitiale({
    admissions = { data: [] },
    filters = {},
    statusOptions = [],
    selectedAdmission = null,
}) {
    const rows = Array.isArray(admissions?.data) ? admissions.data : [];

    const filterForm = useForm({
        search: filters.search ?? '',
        status: filters.status ?? '',
    });

    const selectedId = selectedAdmission?.id ?? null;

    const evaluationForm = useForm({
        // existants
        weight_kg: selectedAdmission?.weight_kg ?? '',
        height_cm: selectedAdmission?.height_cm ?? '',
        burn_occurred_at: toDateTimeLocal(selectedAdmission?.burn_occurred_at),
        admitted_at: toDateTimeLocal(selectedAdmission?.admitted_at),
        tbsa_percentage: selectedAdmission?.tbsa_percentage ?? '',
        inhalation_injury: Boolean(selectedAdmission?.inhalation_injury),
        status: selectedAdmission?.status ?? (statusOptions[0] ?? 'urgences'),

        // nouveaux champs
        glasgow_score: selectedAdmission?.glasgow_score ?? '',
        general_state: selectedAdmission?.general_state ?? '',
        systolic_bp: selectedAdmission?.systolic_bp ?? '',
        diastolic_bp: selectedAdmission?.diastolic_bp ?? '',
        heart_rate: selectedAdmission?.heart_rate ?? '',
        resp_rate: selectedAdmission?.resp_rate ?? '',
        temperature: selectedAdmission?.temperature ?? '',
        spo2: selectedAdmission?.spo2 ?? '',
        pain_eva: selectedAdmission?.pain_eva ?? '',
        psychological_state: selectedAdmission?.psychological_state ?? '',
    });

    useEffect(() => {
        evaluationForm.setData({
            // existants
            weight_kg: selectedAdmission?.weight_kg ?? '',
            height_cm: selectedAdmission?.height_cm ?? '',
            burn_occurred_at: toDateTimeLocal(selectedAdmission?.burn_occurred_at),
            admitted_at: toDateTimeLocal(selectedAdmission?.admitted_at),
            tbsa_percentage: selectedAdmission?.tbsa_percentage ?? '',
            inhalation_injury: Boolean(selectedAdmission?.inhalation_injury),
            status: selectedAdmission?.status ?? (statusOptions[0] ?? 'urgences'),

            // nouveaux champs
            glasgow_score: selectedAdmission?.glasgow_score ?? '',
            general_state: selectedAdmission?.general_state ?? '',
            systolic_bp: selectedAdmission?.systolic_bp ?? '',
            diastolic_bp: selectedAdmission?.diastolic_bp ?? '',
            heart_rate: selectedAdmission?.heart_rate ?? '',
            resp_rate: selectedAdmission?.resp_rate ?? '',
            temperature: selectedAdmission?.temperature ?? '',
            spo2: selectedAdmission?.spo2 ?? '',
            pain_eva: selectedAdmission?.pain_eva ?? '',
            psychological_state: selectedAdmission?.psychological_state ?? '',
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedAdmission?.id]);

    const parklandPreview = useMemo(() => {
        const weight = Number(evaluationForm.data.weight_kg);
        const tbsa = Number(evaluationForm.data.tbsa_percentage);

        if (!Number.isFinite(weight) || !Number.isFinite(tbsa)) {
            return { total_24h: 0, first_8h: 0, next_16h: 0 };
        }

        let total = 4 * weight * tbsa;

        if (evaluationForm.data.inhalation_injury) {
            total *= 1.3;
        }

        const first8h = total / 2;

        return {
            total_24h: Number(total.toFixed(2)),
            first_8h: Number(first8h.toFixed(2)),
            next_16h: Number((total - first8h).toFixed(2)),
        };
    }, [evaluationForm.data.weight_kg, evaluationForm.data.tbsa_percentage, evaluationForm.data.inhalation_injury]);

    const first8hDeadline = useMemo(() => {
        if (!evaluationForm.data.burn_occurred_at) return null;

        const burnDate = new Date(evaluationForm.data.burn_occurred_at);
        if (Number.isNaN(burnDate.getTime())) return null;

        const deadline = new Date(burnDate.getTime() + 8 * 60 * 60 * 1000);
        return deadline.toISOString();
    }, [evaluationForm.data.burn_occurred_at]);

    const submitFilters = (event) => {
        event.preventDefault();

        router.get(
            route('modules.evaluation-initiale'),
            toQuery({
                ...filterForm.data,
                admission_id: selectedId ?? '',
            }),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const resetFilters = () => {
        filterForm.setData({ search: '', status: '' });

        router.get(route('modules.evaluation-initiale'), {}, { preserveState: true, preserveScroll: true, replace: true });
    };

    const selectAdmission = (id) => {
        router.get(
            route('modules.evaluation-initiale'),
            toQuery({
                ...filterForm.data,
                admission_id: id,
            }),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const submitEvaluation = (event) => {
        event.preventDefault();
        if (!selectedId) return;

        evaluationForm.patch(route('modules.evaluation-initiale.update', selectedId), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout title="Évaluation initiale">
            <Head title="Évaluation initiale" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Stethoscope className="h-8 w-8 text-red-500" />
                                    Évaluation initiale
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Données cliniques initiales et calcul Parkland en temps réel
                                </p>
                            </div>
                            <Link
                                href={route('modules.brulures')}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                <Activity className="h-4 w-4" />
                                Cartographie brûlures
                            </Link>
                        </div>
                    </div>

                    {/* Filtres */}
                    <article className="mb-6 rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <form onSubmit={submitFilters} className="grid gap-4 md:grid-cols-[1.8fr_1fr_auto_auto]">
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

                    {/* Section principale */}
                    <section className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
                        {/* Liste des patients */}
                        <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white/90 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white px-6 py-4 dark:border-gray-700 dark:from-gray-800 dark:to-gray-800/50">
                                <div className="flex items-center gap-2">
                                    <Hospital className="h-5 w-5 text-red-500" />
                                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                                        Patients hospitalisés ({rows.length})
                                    </p>
                                </div>
                            </div>
                            <div className="max-h-[42rem] overflow-y-auto divide-y divide-gray-200 dark:divide-gray-700">
                                {rows.map((row) => (
                                    <button
                                        key={row.id}
                                        type="button"
                                        onClick={() => selectAdmission(row.id)}
                                        className={`w-full px-6 py-4 text-left transition-all hover:shadow-md ${
                                            selectedId === row.id
                                                ? 'bg-gradient-to-r from-red-50 to-red-100/50 dark:from-red-900/20 dark:to-red-800/10 border-l-4 border-red-500'
                                                : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                                    <User className="h-4 w-4 text-gray-400" />
                                                    {row.patient?.full_name}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-3">
                                                    <span className="flex items-center gap-1">
                                                        <Hash className="h-3 w-3" />
                                                        {row.patient?.ipp}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <FileText className="h-3 w-3" />
                                                        {row.visit_number}
                                                    </span>
                                                </p>
                                            </div>
                                            <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(row.status)}`}>
                                                {row.status}
                                            </span>
                                        </div>
                                        <div className="mt-3 flex items-center gap-3 text-xs">
                                            <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                                                <Droplets className="h-3 w-3" />
                                                TBSA {row.tbsa_percentage}%
                                            </span>
                                            {row.inhalation_injury && (
                                                <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                                                    <Wind className="h-3 w-3" />
                                                    Inhalation
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                ))}
                                {rows.length === 0 && (
                                    <div className="px-6 py-12 text-center">
                                        <FileText className="mx-auto h-12 w-12 text-gray-400" />
                                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                            Aucune admission trouvée
                                        </p>
                                    </div>
                                )}
                            </div>
                        </article>

                        {/* Formulaire d'évaluation */}
                        <article className="space-y-6 rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            {selectedAdmission ? (
                                <>
                                    {/* En-tête patient */}
                                    <div className="rounded-xl bg-gradient-to-br from-gray-50 to-white p-4 dark:from-gray-800 dark:to-gray-800/50 border border-gray-200 dark:border-gray-700">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="text-xs uppercase tracking-[0.2em] text-red-600 dark:text-red-400 flex items-center gap-1">
                                                    <UserCheck className="h-3 w-3" />
                                                    Admission sélectionnée
                                                </p>
                                                <h3 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                                                    {selectedAdmission.patient?.full_name}
                                                </h3>
                                                <div className="mt-2 flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
                                                    <span className="flex items-center gap-1">
                                                        <Hash className="h-3 w-3" />
                                                        {selectedAdmission.patient?.ipp}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <FileText className="h-3 w-3" />
                                                        IEP {selectedAdmission.visit_number}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(selectedAdmission.status)}`}>
                                                {selectedAdmission.status}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Calcul Parkland */}
                                    <div className="grid gap-3 sm:grid-cols-3">
                                        <div className="rounded-xl bg-gradient-to-br from-red-50 to-red-100/50 p-3 dark:from-red-900/20 dark:to-red-800/10 border border-red-200 dark:border-red-800/30">
                                            <div className="flex items-center gap-2">
                                                <div className="rounded-lg bg-red-500 p-1.5">
                                                    <Timer className="h-4 w-4 text-white" />
                                                </div>
                                                <p className="text-xs uppercase tracking-wide text-red-600 dark:text-red-400">24h total</p>
                                            </div>
                                            <p className="mt-2 text-xl font-bold text-red-700 dark:text-red-300">
                                                {parklandPreview.total_24h.toFixed(2)} <span className="text-xs font-normal">ml</span>
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-3 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                            <div className="flex items-center gap-2">
                                                <div className="rounded-lg bg-blue-500 p-1.5">
                                                    <TrendingUp className="h-4 w-4 text-white" />
                                                </div>
                                                <p className="text-xs uppercase tracking-wide text-blue-600 dark:text-blue-400">Premières 8h</p>
                                            </div>
                                            <p className="mt-2 text-xl font-bold text-blue-700 dark:text-blue-300">
                                                {parklandPreview.first_8h.toFixed(2)} <span className="text-xs font-normal">ml</span>
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-3 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                            <div className="flex items-center gap-2">
                                                <div className="rounded-lg bg-amber-500 p-1.5">
                                                    <TrendingDown className="h-4 w-4 text-white" />
                                                </div>
                                                <p className="text-xs uppercase tracking-wide text-amber-600 dark:text-amber-400">16h suivantes</p>
                                            </div>
                                            <p className="mt-2 text-xl font-bold text-amber-700 dark:text-amber-300">
                                                {parklandPreview.next_16h.toFixed(2)} <span className="text-xs font-normal">ml</span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Deadline */}
                                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-800/30 dark:bg-amber-900/10">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                                                Fin fenêtre 8h: {formatDateTime(first8hDeadline || selectedAdmission.first_8h_deadline)}
                                            </p>
                                        </div>
                                    </div>

                                    <form onSubmit={submitEvaluation} className="space-y-6">
                                        {/* Section Parkland */}
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
                                                <Activity className="h-4 w-4 text-green-500" />
                                                Données Parkland
                                            </h3>
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Poids (kg) <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={evaluationForm.data.weight_kg}
                                                            onChange={(event) => evaluationForm.setData('weight_kg', event.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            placeholder="70.5"
                                                            required
                                                        />
                                                        <Weight className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    <InputError className="mt-1" message={evaluationForm.errors.weight_kg} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Taille (cm) <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            value={evaluationForm.data.height_cm}
                                                            onChange={(event) => evaluationForm.setData('height_cm', event.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            placeholder="175"
                                                            required
                                                        />
                                                        <Ruler className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    <InputError className="mt-1" message={evaluationForm.errors.height_cm} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Heure brûlure <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="datetime-local"
                                                            value={evaluationForm.data.burn_occurred_at}
                                                            onChange={(event) => evaluationForm.setData('burn_occurred_at', event.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            required
                                                        />
                                                        <Flame className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    <InputError className="mt-1" message={evaluationForm.errors.burn_occurred_at} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Heure admission <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="datetime-local"
                                                            value={evaluationForm.data.admitted_at}
                                                            onChange={(event) => evaluationForm.setData('admitted_at', event.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            required
                                                        />
                                                        <Clock3 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    <InputError className="mt-1" message={evaluationForm.errors.admitted_at} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        TBSA (%) <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={evaluationForm.data.tbsa_percentage}
                                                            onChange={(event) => evaluationForm.setData('tbsa_percentage', event.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            placeholder="15.5"
                                                            required
                                                        />
                                                        <Droplets className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    <InputError className="mt-1" message={evaluationForm.errors.tbsa_percentage} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Statut <span className="text-red-500">*</span>
                                                    </label>
                                                    <select
                                                        value={evaluationForm.data.status}
                                                        onChange={(event) => evaluationForm.setData('status', event.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        required
                                                    >
                                                        {statusOptions.map((option) => (
                                                            <option key={option} value={option}>
                                                                {option.charAt(0).toUpperCase() + option.slice(1)}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <InputError className="mt-1" message={evaluationForm.errors.status} />
                                                </div>
                                            </div>

                                            <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                <input
                                                    type="checkbox"
                                                    checked={evaluationForm.data.inhalation_injury}
                                                    onChange={(event) => evaluationForm.setData('inhalation_injury', event.target.checked)}
                                                    className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700"
                                                />
                                                <div className="flex items-center gap-2">
                                                    <Wind className="h-4 w-4 text-purple-500" />
                                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Brûlure des voies respiratoires
                                                    </span>
                                                </div>
                                            </label>
                                        </div>

                                        {/* Section Évaluation clinique */}
                                        <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                                <Heart className="h-4 w-4 text-red-500" />
                                                Évaluation clinique initiale
                                            </h3>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Brain className="h-4 w-4 text-indigo-500" />
                                                        Score de Glasgow (0-15)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="15"
                                                        value={evaluationForm.data.glasgow_score}
                                                        onChange={(e) => evaluationForm.setData('glasgow_score', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Ex: 15"
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.glasgow_score} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <User className="h-4 w-4 text-blue-500" />
                                                        État général
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={evaluationForm.data.general_state}
                                                        onChange={(e) => evaluationForm.setData('general_state', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Calme, stable, altéré..."
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.general_state} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Gauge className="h-4 w-4 text-red-500" />
                                                        TA systolique (mmHg)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="400"
                                                        value={evaluationForm.data.systolic_bp}
                                                        onChange={(e) => evaluationForm.setData('systolic_bp', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Ex: 120"
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.systolic_bp} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Gauge className="h-4 w-4 text-orange-500" />
                                                        TA diastolique (mmHg)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="300"
                                                        value={evaluationForm.data.diastolic_bp}
                                                        onChange={(e) => evaluationForm.setData('diastolic_bp', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Ex: 80"
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.diastolic_bp} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Heart className="h-4 w-4 text-pink-500" />
                                                        Fréquence cardiaque (bpm)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="300"
                                                        value={evaluationForm.data.heart_rate}
                                                        onChange={(e) => evaluationForm.setData('heart_rate', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Ex: 90"
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.heart_rate} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Wind className="h-4 w-4 text-cyan-500" />
                                                        Fréquence respiratoire (resp/min)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="120"
                                                        value={evaluationForm.data.resp_rate}
                                                        onChange={(e) => evaluationForm.setData('resp_rate', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Ex: 18"
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.resp_rate} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Thermometer className="h-4 w-4 text-amber-500" />
                                                        Température (°C)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.1"
                                                        min="25"
                                                        max="45"
                                                        value={evaluationForm.data.temperature}
                                                        onChange={(e) => evaluationForm.setData('temperature', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Ex: 36.8"
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.temperature} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Activity className="h-4 w-4 text-green-500" />
                                                        Saturation O2 (%)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="100"
                                                        value={evaluationForm.data.spo2}
                                                        onChange={(e) => evaluationForm.setData('spo2', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Ex: 98"
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.spo2} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <AlertCircle className="h-4 w-4 text-red-500" />
                                                        Douleur EVA (0-10)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="10"
                                                        value={evaluationForm.data.pain_eva}
                                                        onChange={(e) => evaluationForm.setData('pain_eva', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Ex: 3"
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.pain_eva} />
                                                </div>

                                                <div className="sm:col-span-2 space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Brain className="h-4 w-4 text-purple-500" />
                                                        État psychologique
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={evaluationForm.data.psychological_state}
                                                        onChange={(e) => evaluationForm.setData('psychological_state', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Calme, anxieux, agité..."
                                                    />
                                                    <InputError className="mt-1" message={evaluationForm.errors.psychological_state} />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Bouton de soumission */}
                                        <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <button
                                                type="submit"
                                                disabled={evaluationForm.processing}
                                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {evaluationForm.processing ? (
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
                                                        Mettre à jour l'évaluation
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="rounded-full bg-gray-100 p-4 dark:bg-gray-700">
                                        <User className="h-12 w-12 text-gray-400" />
                                    </div>
                                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                                        Sélectionnez une admission dans la liste de gauche pour commencer l'évaluation clinique
                                    </p>
                                </div>
                            )}
                        </article>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
