import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useMemo } from 'react';
import {
    FileText,
    Users,
    Search,
    Filter,
    User,
    Hash,
    Calendar,
    Clock,
    Droplets,
    Heart,
    Pill,
    Bandage,
    Syringe,
    AlertCircle,
    CheckCircle,
    XCircle,
    Info,
    Plus,
    Trash2,
    Activity,
    Flame,
    Timer,
    TrendingUp,
    ArrowLeft
} from 'lucide-react';

function toQuery(data) {
    return Object.entries(data).reduce((carry, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') carry[key] = value;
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

const emptyMedication = () => ({
    name: '',
    dose: '',
    frequency: '',
    route: '',
    is_sedation: false,
    notes: '',
});

const emptyBurnCare = () => ({
    debridement_needed: false,
    debridement_method: '',
    dressing_type: '',
    dressing_change_frequency: '',
    antibiotic_cream: '',
    skin_graft_considered: false,
    notes: '',
});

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

export default function PlanTraitement({
    admissions = { data: [] },
    filters = {},
    statusOptions = [],
    selectedAdmission = null,
}) {
    const rows = Array.isArray(admissions?.data) ? admissions.data : [];
    const selectedId = selectedAdmission?.id ?? null;

    const filterForm = useForm({
        search: filters.search ?? '',
        status: filters.status ?? '',
    });

    const plan = selectedAdmission?.plan ?? null;

    const form = useForm({
        planned_at: toDateTimeLocal(plan?.planned_at) || new Date().toISOString().slice(0, 16),

        parkland_total_24h_ml: plan?.parkland_total_24h_ml ?? '',
        parkland_first_8h_ml: plan?.parkland_first_8h_ml ?? '',
        parkland_next_16h_ml: plan?.parkland_next_16h_ml ?? '',
        initial_infusion_rate_mlh: plan?.initial_infusion_rate_mlh ?? '',
        urine_output_target_mlh: plan?.urine_output_target_mlh ?? '',
        fluid_notes: plan?.fluid_notes ?? '',

        pain_medications: Array.isArray(plan?.pain_medications) && plan.pain_medications.length > 0
            ? plan.pain_medications.map((m) => ({
                name: m.name ?? '',
                dose: m.dose ?? '',
                frequency: m.frequency ?? '',
                route: m.route ?? '',
                is_sedation: Boolean(m.is_sedation),
                notes: m.notes ?? '',
            }))
            : [emptyMedication()],

        burn_care_orders: Array.isArray(plan?.burn_care_orders) && plan.burn_care_orders.length > 0
            ? plan.burn_care_orders.map((o) => ({
                debridement_needed: Boolean(o.debridement_needed),
                debridement_method: o.debridement_method ?? '',
                dressing_type: o.dressing_type ?? '',
                dressing_change_frequency: o.dressing_change_frequency ?? '',
                antibiotic_cream: o.antibiotic_cream ?? '',
                skin_graft_considered: Boolean(o.skin_graft_considered),
                notes: o.notes ?? '',
            }))
            : [emptyBurnCare()],
    });

    // Reset form when admission changes
    useEffect(() => {
        const newPlan = selectedAdmission?.plan ?? null;

        form.setData({
            planned_at: toDateTimeLocal(newPlan?.planned_at) || new Date().toISOString().slice(0, 16),

            parkland_total_24h_ml: newPlan?.parkland_total_24h_ml ?? '',
            parkland_first_8h_ml: newPlan?.parkland_first_8h_ml ?? '',
            parkland_next_16h_ml: newPlan?.parkland_next_16h_ml ?? '',
            initial_infusion_rate_mlh: newPlan?.initial_infusion_rate_mlh ?? '',
            urine_output_target_mlh: newPlan?.urine_output_target_mlh ?? '',
            fluid_notes: newPlan?.fluid_notes ?? '',

            pain_medications:
                Array.isArray(newPlan?.pain_medications) && newPlan.pain_medications.length > 0
                    ? newPlan.pain_medications.map((m) => ({
                        name: m.name ?? '',
                        dose: m.dose ?? '',
                        frequency: m.frequency ?? '',
                        route: m.route ?? '',
                        is_sedation: Boolean(m.is_sedation),
                        notes: m.notes ?? '',
                    }))
                    : [emptyMedication()],

            burn_care_orders:
                Array.isArray(newPlan?.burn_care_orders) && newPlan.burn_care_orders.length > 0
                    ? newPlan.burn_care_orders.map((o) => ({
                        debridement_needed: Boolean(o.debridement_needed),
                        debridement_method: o.debridement_method ?? '',
                        dressing_type: o.dressing_type ?? '',
                        dressing_change_frequency: o.dressing_change_frequency ?? '',
                        antibiotic_cream: o.antibiotic_cream ?? '',
                        skin_graft_considered: Boolean(o.skin_graft_considered),
                        notes: o.notes ?? '',
                    }))
                    : [emptyBurnCare()],
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedAdmission?.id]);

    // Preview helpers (optional)
    const parklandPreview = useMemo(() => {
        const total = Number(form.data.parkland_total_24h_ml);
        const first8 = Number(form.data.parkland_first_8h_ml);
        const next16 = Number(form.data.parkland_next_16h_ml);

        return {
            total_24h: Number.isFinite(total) ? total : 0,
            first_8h: Number.isFinite(first8) ? first8 : 0,
            next_16h: Number.isFinite(next16) ? next16 : 0,
        };
    }, [form.data.parkland_total_24h_ml, form.data.parkland_first_8h_ml, form.data.parkland_next_16h_ml]);

    const submitFilters = (e) => {
        e.preventDefault();
        router.get(
            route('modules.plan-traitement'),
            toQuery({ ...filterForm.data, admission_id: selectedId ?? '' }),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const resetFilters = () => {
        filterForm.setData({ search: '', status: '' });
        router.get(route('modules.plan-traitement'), {}, { preserveState: true, preserveScroll: true, replace: true });
    };

    const selectAdmission = (id) => {
        router.get(
            route('modules.plan-traitement'),
            toQuery({ ...filterForm.data, admission_id: id }),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const submitPlan = (e) => {
        e.preventDefault();
        if (!selectedId) return;

        form.patch(route('modules.plan-traitement.update', selectedId), {
            preserveScroll: true,
        });
    };

    // Pain meds handlers
    const addMedication = () => {
        form.setData('pain_medications', [...form.data.pain_medications, emptyMedication()]);
    };
    const removeMedication = (index) => {
        const next = form.data.pain_medications.filter((_, i) => i !== index);
        form.setData('pain_medications', next.length ? next : [emptyMedication()]);
    };
    const setMedicationField = (index, field, value) => {
        const next = form.data.pain_medications.map((m, i) => (i === index ? { ...m, [field]: value } : m));
        form.setData('pain_medications', next);
    };

    // Burn care handlers
    const addBurnCare = () => {
        form.setData('burn_care_orders', [...form.data.burn_care_orders, emptyBurnCare()]);
    };
    const removeBurnCare = (index) => {
        const next = form.data.burn_care_orders.filter((_, i) => i !== index);
        form.setData('burn_care_orders', next.length ? next : [emptyBurnCare()]);
    };
    const setBurnCareField = (index, field, value) => {
        const next = form.data.burn_care_orders.map((o, i) => (i === index ? { ...o, [field]: value } : o));
        form.setData('burn_care_orders', next);
    };

    return (
        <AppLayout title="Plan de traitement">
            <Head title="Plan de traitement" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <FileText className="h-8 w-8 text-red-500" />
                                    Plan de traitement
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Planification de la réanimation liquidienne, antalgie et soins locaux
                                </p>
                            </div>
                            <Link
                                href={route('modules.brulures')}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                <Flame className="h-4 w-4" />
                                Cartographie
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
                                        <p className="text-xs text-blue-600 dark:text-blue-400">Admissions</p>
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                            {rows.length}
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
                                        <p className="text-xs text-green-600 dark:text-green-400">Avec plan</p>
                                        <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            {rows.filter(r => r.has_plan).length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-amber-500 p-2">
                                        <Timer className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-amber-600 dark:text-amber-400">Réanimation</p>
                                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                                            {rows.filter(r => r.status === 'urgences' || r.status === 'hospitalise').length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-4 dark:from-purple-900/20 dark:to-purple-800/10 border border-purple-200 dark:border-purple-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-500 p-2">
                                        <TrendingUp className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-purple-600 dark:text-purple-400">TBSA moyen</p>
                                        <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                            {rows.length > 0
                                                ? (rows.reduce((acc, r) => acc + (parseFloat(r.tbsa_percentage) || 0), 0) / rows.length).toFixed(1)
                                                : 0}%
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filtres */}
                    <article className="mb-6 rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <form onSubmit={submitFilters} className="grid gap-4 md:grid-cols-[1.6fr_1fr_auto_auto]">
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Recherche
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={filterForm.data.search}
                                        onChange={(e) => filterForm.setData('search', e.target.value)}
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
                                    onChange={(e) => filterForm.setData('status', e.target.value)}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Tous</option>
                                    {statusOptions.map((opt) => (
                                        <option key={opt} value={opt}>
                                            {opt.charAt(0).toUpperCase() + opt.slice(1)}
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
                    <section className="grid gap-6 lg:grid-cols-[1fr_1.7fr]">
                        {/* Liste des admissions */}
                        <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white/90 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white px-6 py-4 dark:border-gray-700 dark:from-gray-800 dark:to-gray-800/50">
                                <div className="flex items-center gap-2">
                                    <Users className="h-5 w-5 text-red-500" />
                                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                                        Admissions ({rows.length})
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
                                        <div className="mt-2 flex items-center gap-3 text-xs">
                                            <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                                                <Flame className="h-3 w-3" />
                                                TBSA {row.tbsa_percentage}%
                                            </span>
                                            {row.has_plan ? (
                                                <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                                    <CheckCircle className="h-3 w-3" />
                                                    Plan existant
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                                                    <AlertCircle className="h-3 w-3" />
                                                    Pas de plan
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

                        {/* Formulaire de plan */}
                        <article className="space-y-6 rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            {selectedAdmission ? (
                                <>
                                    {/* En-tête patient */}
                                    <div className="rounded-xl bg-gradient-to-br from-gray-50 to-white p-4 dark:from-gray-800 dark:to-gray-800/50 border border-gray-200 dark:border-gray-700">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="text-xs uppercase tracking-[0.2em] text-red-600 dark:text-red-400 flex items-center gap-1">
                                                    <User className="h-3 w-3" />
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
                                                    <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                                                        <Flame className="h-3 w-3" />
                                                        TBSA {selectedAdmission.tbsa_percentage}%
                                                    </span>
                                                </div>
                                            </div>
                                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(selectedAdmission.status)}`}>
                                                {selectedAdmission.status}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Cartes Parkland */}
                                    <div className="grid gap-3 sm:grid-cols-3">
                                        <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-3 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                            <p className="text-xs uppercase tracking-wide text-blue-600 dark:text-blue-400">Total 24h</p>
                                            <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
                                                {Number(parklandPreview.total_24h || 0).toFixed(0)} ml
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-3 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                            <p className="text-xs uppercase tracking-wide text-amber-600 dark:text-amber-400">Premières 8h</p>
                                            <p className="text-xl font-bold text-amber-700 dark:text-amber-300">
                                                {Number(parklandPreview.first_8h || 0).toFixed(0)} ml
                                            </p>
                                        </div>
                                        <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-3 dark:from-emerald-900/20 dark:to-emerald-800/10 border border-emerald-200 dark:border-emerald-800/30">
                                            <p className="text-xs uppercase tracking-wide text-emerald-600 dark:text-emerald-400">16h suivantes</p>
                                            <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
                                                {Number(parklandPreview.next_16h || 0).toFixed(0)} ml
                                            </p>
                                        </div>
                                    </div>

                                    <form onSubmit={submitPlan} className="space-y-6">
                                        {/* 1) Réanimation liquidienne */}
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
                                                <Droplets className="h-4 w-4 text-blue-500" />
                                                1. Réanimation liquidienne (Parkland)
                                            </h3>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Calendar className="h-4 w-4 text-gray-400" />
                                                        Date / heure plan
                                                    </label>
                                                    <input
                                                        type="datetime-local"
                                                        value={form.data.planned_at}
                                                        onChange={(e) => form.setData('planned_at', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.planned_at} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Activity className="h-4 w-4 text-red-500" />
                                                        Débit initial (ml/h)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={form.data.initial_infusion_rate_mlh}
                                                        onChange={(e) => form.setData('initial_infusion_rate_mlh', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.initial_infusion_rate_mlh} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Timer className="h-4 w-4 text-blue-500" />
                                                        Volume RL 24h (ml)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={form.data.parkland_total_24h_ml}
                                                        onChange={(e) => form.setData('parkland_total_24h_ml', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.parkland_total_24h_ml} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Timer className="h-4 w-4 text-amber-500" />
                                                        Moitié 8h (ml)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={form.data.parkland_first_8h_ml}
                                                        onChange={(e) => form.setData('parkland_first_8h_ml', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.parkland_first_8h_ml} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Timer className="h-4 w-4 text-green-500" />
                                                        16h suivantes (ml)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={form.data.parkland_next_16h_ml}
                                                        onChange={(e) => form.setData('parkland_next_16h_ml', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.parkland_next_16h_ml} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Droplets className="h-4 w-4 text-purple-500" />
                                                        Objectif diurèse (ml/h)
                                                    </label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={form.data.urine_output_target_mlh}
                                                        onChange={(e) => form.setData('urine_output_target_mlh', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.urine_output_target_mlh} />
                                                </div>

                                                <div className="sm:col-span-2 space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Info className="h-4 w-4 text-gray-400" />
                                                        Notes (liquides / diurèse)
                                                    </label>
                                                    <textarea
                                                        value={form.data.fluid_notes}
                                                        onChange={(e) => form.setData('fluid_notes', e.target.value)}
                                                        rows="3"
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                        placeholder="Observations sur la réanimation liquidienne..."
                                                    />
                                                    <InputError className="mt-1" message={form.errors.fluid_notes} />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-t border-gray-200 dark:border-gray-700" />

                                        {/* 2) Traitement de la douleur */}
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                                    <Heart className="h-4 w-4 text-red-500" />
                                                    2. Traitement de la douleur
                                                </h3>
                                                <button
                                                    type="button"
                                                    onClick={addMedication}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                                                >
                                                    <Plus className="h-3 w-3" />
                                                    Ajouter médicament
                                                </button>
                                            </div>

                                            {form.data.pain_medications.map((med, idx) => (
                                                <div key={idx} className="space-y-3 rounded-xl border border-gray-200 bg-gray-50/50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-sm font-semibold flex items-center gap-2">
                                                            <Pill className="h-4 w-4 text-blue-500" />
                                                            Antalgique #{idx + 1}
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeMedication(idx)}
                                                            className="text-red-600 hover:text-red-700"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>

                                                    <div className="grid gap-3 sm:grid-cols-2">
                                                        <div className="sm:col-span-2 space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                                                Nom / Type <span className="text-red-500">*</span>
                                                            </label>
                                                            <input
                                                                type="text"
                                                                value={med.name}
                                                                onChange={(e) => setMedicationField(idx, 'name', e.target.value)}
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="Ex: Morphine"
                                                                required
                                                            />
                                                            <InputError message={form.errors?.[`pain_medications.${idx}.name`]} />
                                                        </div>

                                                        <div className="space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Dose</label>
                                                            <input
                                                                type="text"
                                                                value={med.dose}
                                                                onChange={(e) => setMedicationField(idx, 'dose', e.target.value)}
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="Ex: 5mg"
                                                            />
                                                            <InputError message={form.errors?.[`pain_medications.${idx}.dose`]} />
                                                        </div>

                                                        <div className="space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Fréquence</label>
                                                            <input
                                                                type="text"
                                                                value={med.frequency}
                                                                onChange={(e) => setMedicationField(idx, 'frequency', e.target.value)}
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="Ex: 4h"
                                                            />
                                                            <InputError message={form.errors?.[`pain_medications.${idx}.frequency`]} />
                                                        </div>

                                                        <div className="space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Voie</label>
                                                            <input
                                                                type="text"
                                                                value={med.route}
                                                                onChange={(e) => setMedicationField(idx, 'route', e.target.value)}
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="IV / PO / IM"
                                                            />
                                                            <InputError message={form.errors?.[`pain_medications.${idx}.route`]} />
                                                        </div>

                                                        <div className="sm:col-span-2">
                                                            <label className="flex items-center gap-2 text-sm font-medium">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={Boolean(med.is_sedation)}
                                                                    onChange={(e) => setMedicationField(idx, 'is_sedation', e.target.checked)}
                                                                    className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                                                                />
                                                                Sédation / anxiolytique
                                                            </label>
                                                            <InputError message={form.errors?.[`pain_medications.${idx}.is_sedation`]} />
                                                        </div>

                                                        <div className="sm:col-span-2 space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Notes</label>
                                                            <textarea
                                                                value={med.notes}
                                                                onChange={(e) => setMedicationField(idx, 'notes', e.target.value)}
                                                                rows="2"
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="Observations..."
                                                            />
                                                            <InputError message={form.errors?.[`pain_medications.${idx}.notes`]} />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="border-t border-gray-200 dark:border-gray-700" />

                                        {/* 3) Soin des brûlures */}
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                                    <Bandage className="h-4 w-4 text-green-500" />
                                                    3. Soin des brûlures
                                                </h3>
                                                <button
                                                    type="button"
                                                    onClick={addBurnCare}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                                                >
                                                    <Plus className="h-3 w-3" />
                                                    Ajouter soin
                                                </button>
                                            </div>

                                            {form.data.burn_care_orders.map((order, idx) => (
                                                <div key={idx} className="space-y-3 rounded-xl border border-gray-200 bg-gray-50/50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-sm font-semibold flex items-center gap-2">
                                                            <Bandage className="h-4 w-4 text-green-500" />
                                                            Soin #{idx + 1}
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeBurnCare(idx)}
                                                            className="text-red-600 hover:text-red-700"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>

                                                    <div className="grid gap-3 sm:grid-cols-2">
                                                        <div className="sm:col-span-2">
                                                            <label className="flex items-center gap-2 text-sm font-medium">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={Boolean(order.debridement_needed)}
                                                                    onChange={(e) => setBurnCareField(idx, 'debridement_needed', e.target.checked)}
                                                                    className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                                                                />
                                                                Débridement nécessaire
                                                            </label>
                                                            <InputError message={form.errors?.[`burn_care_orders.${idx}.debridement_needed`]} />
                                                        </div>

                                                        <div className="sm:col-span-2 space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                                                Méthode de débridement
                                                            </label>
                                                            <input
                                                                type="text"
                                                                value={order.debridement_method}
                                                                onChange={(e) => setBurnCareField(idx, 'debridement_method', e.target.value)}
                                                                disabled={!order.debridement_needed}
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="Mécanique / enzymatique / chirurgicale"
                                                            />
                                                            <InputError message={form.errors?.[`burn_care_orders.${idx}.debridement_method`]} />
                                                        </div>

                                                        <div className="space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                                                Type pansement
                                                            </label>
                                                            <input
                                                                type="text"
                                                                value={order.dressing_type}
                                                                onChange={(e) => setBurnCareField(idx, 'dressing_type', e.target.value)}
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="Occlusif / gras / hydrocolloïde"
                                                            />
                                                            <InputError message={form.errors?.[`burn_care_orders.${idx}.dressing_type`]} />
                                                        </div>

                                                        <div className="space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                                                Fréquence changement
                                                            </label>
                                                            <input
                                                                type="text"
                                                                value={order.dressing_change_frequency}
                                                                onChange={(e) => setBurnCareField(idx, 'dressing_change_frequency', e.target.value)}
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="Tous les jours / selon état"
                                                            />
                                                            <InputError message={form.errors?.[`burn_care_orders.${idx}.dressing_change_frequency`]} />
                                                        </div>

                                                        <div className="space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                                                Crème antibiotique
                                                            </label>
                                                            <input
                                                                type="text"
                                                                value={order.antibiotic_cream}
                                                                onChange={(e) => setBurnCareField(idx, 'antibiotic_cream', e.target.value)}
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="Sulfadiazine argentique / Flammazine"
                                                            />
                                                            <InputError message={form.errors?.[`burn_care_orders.${idx}.antibiotic_cream`]} />
                                                        </div>

                                                        <div className="sm:col-span-2">
                                                            <label className="flex items-center gap-2 text-sm font-medium">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={Boolean(order.skin_graft_considered)}
                                                                    onChange={(e) => setBurnCareField(idx, 'skin_graft_considered', e.target.checked)}
                                                                    className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                                                                />
                                                                Greffe cutanée envisagée
                                                            </label>
                                                            <InputError message={form.errors?.[`burn_care_orders.${idx}.skin_graft_considered`]} />
                                                        </div>

                                                        <div className="sm:col-span-2 space-y-1">
                                                            <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Notes</label>
                                                            <textarea
                                                                value={order.notes}
                                                                onChange={(e) => setBurnCareField(idx, 'notes', e.target.value)}
                                                                rows="2"
                                                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                                placeholder="Observations sur les soins..."
                                                            />
                                                            <InputError message={form.errors?.[`burn_care_orders.${idx}.notes`]} />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Bouton de soumission */}
                                        <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <button
                                                type="submit"
                                                disabled={form.processing}
                                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {form.processing ? (
                                                    <>
                                                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                        </svg>
                                                        Enregistrement...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Syringe className="h-4 w-4" />
                                                        Enregistrer le plan
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="rounded-full bg-gray-100 p-4 dark:bg-gray-700">
                                        <FileText className="h-12 w-12 text-gray-400" />
                                    </div>
                                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                                        Sélectionnez une admission dans la liste de gauche pour créer ou modifier le plan de traitement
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
