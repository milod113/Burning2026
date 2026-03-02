import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import {
    FileText,
    Users,
    Search,
    Filter,
    User,
    Hash,
    Calendar,
    Clock,
    MapPin,
    Flame,
    AlertCircle,
    CheckCircle,
    XCircle,
    Info,
    Heart,
    Activity,
    ArrowLeft,
    Droplets,
    Bandage,
    Syringe,
    Pill,
    AlertTriangle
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

export default function AnamneseBrulure({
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

    const anamnesis = selectedAdmission?.anamnesis ?? null;

    const form = useForm({
        accident_at: toDateTimeLocal(anamnesis?.accident_at),
        accident_place: anamnesis?.accident_place ?? '',
        burn_cause: anamnesis?.burn_cause ?? '',
        responsible_agent: anamnesis?.responsible_agent ?? '',
        exposure_duration: anamnesis?.exposure_duration ?? '',
        loss_of_consciousness: Boolean(anamnesis?.loss_of_consciousness),

        first_aid_cooling: Boolean(anamnesis?.first_aid_cooling),
        first_aid_antiseptics: Boolean(anamnesis?.first_aid_antiseptics),
        first_aid_emergency_dressing: Boolean(anamnesis?.first_aid_emergency_dressing),
        first_aid_other: anamnesis?.first_aid_other ?? '',
        first_aid_notes: anamnesis?.first_aid_notes ?? '',
    });

    useEffect(() => {
        const next = selectedAdmission?.anamnesis ?? null;

        form.setData({
            accident_at: toDateTimeLocal(next?.accident_at),
            accident_place: next?.accident_place ?? '',
            burn_cause: next?.burn_cause ?? '',
            responsible_agent: next?.responsible_agent ?? '',
            exposure_duration: next?.exposure_duration ?? '',
            loss_of_consciousness: Boolean(next?.loss_of_consciousness),

            first_aid_cooling: Boolean(next?.first_aid_cooling),
            first_aid_antiseptics: Boolean(next?.first_aid_antiseptics),
            first_aid_emergency_dressing: Boolean(next?.first_aid_emergency_dressing),
            first_aid_other: next?.first_aid_other ?? '',
            first_aid_notes: next?.first_aid_notes ?? '',
        });
    }, [selectedAdmission?.id]);

    const submitFilters = (event) => {
        event.preventDefault();

        router.get(
            route('modules.anamnese-brulure'),
            toQuery({
                ...filterForm.data,
                admission_id: selectedId ?? '',
            }),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const resetFilters = () => {
        filterForm.setData({ search: '', status: '' });

        router.get(route('modules.anamnese-brulure'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const selectAdmission = (id) => {
        router.get(
            route('modules.anamnese-brulure'),
            toQuery({
                ...filterForm.data,
                admission_id: id,
            }),
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const submit = (event) => {
        event.preventDefault();
        if (!selectedId) return;

        form.patch(route('modules.anamnese-brulure.update', selectedId), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout title="Anamnèse - Brûlure">
            <Head title="Anamnèse - Brûlure" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <FileText className="h-8 w-8 text-red-500" />
                                    Anamnèse & circonstances
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Date/lieu/cause/agent, perte de connaissance, premiers soins
                                </p>
                            </div>
                            <Link
                                href={route('modules.evaluation-initiale')}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                <Activity className="h-4 w-4" />
                                Évaluation initiale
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
                                        <p className="text-xs text-green-600 dark:text-green-400">Anamnèse remplie</p>
                                        <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            {rows.filter(r => r.has_anamnese).length}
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
                                        <p className="text-xs text-amber-600 dark:text-amber-400">Anamnèse vide</p>
                                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                                            {rows.filter(r => !r.has_anamnese).length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-4 dark:from-purple-900/20 dark:to-purple-800/10 border border-purple-200 dark:border-purple-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-500 p-2">
                                        <Flame className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-purple-600 dark:text-purple-400">Brûlures</p>
                                        <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                            {rows.reduce((acc, r) => acc + (parseInt(r.tbsa_percentage) || 0), 0)}% TBSA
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
                    <section className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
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
                                        <div className="mt-2 flex items-center gap-3">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                                                    row.has_anamnese
                                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                                                }`}
                                            >
                                                {row.has_anamnese ? (
                                                    <CheckCircle className="h-3 w-3" />
                                                ) : (
                                                    <AlertCircle className="h-3 w-3" />
                                                )}
                                                {row.has_anamnese ? 'Anamnèse remplie' : 'Anamnèse vide'}
                                            </span>
                                            {row.tbsa_percentage && (
                                                <span className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
                                                    <Flame className="h-3 w-3" />
                                                    TBSA {row.tbsa_percentage}%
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

                        {/* Formulaire d'anamnèse */}
                        <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            {selectedAdmission ? (
                                <>
                                    {/* En-tête patient */}
                                    <div className="mb-6 rounded-xl bg-gradient-to-br from-gray-50 to-white p-4 dark:from-gray-800 dark:to-gray-800/50 border border-gray-200 dark:border-gray-700">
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
                                                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(selectedAdmission.status)}`}>
                                                        {selectedAdmission.status}
                                                    </span>
                                                </div>
                                            </div>
                                            {selectedAdmission.tbsa_percentage && (
                                                <span className="flex items-center gap-1 text-sm font-semibold text-red-600 dark:text-red-400">
                                                    <Flame className="h-4 w-4" />
                                                    {selectedAdmission.tbsa_percentage}%
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <form onSubmit={submit} className="space-y-6">
                                        {/* Section Accident */}
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
                                                <AlertTriangle className="h-4 w-4 text-red-500" />
                                                Circonstances de l'accident
                                            </h3>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Calendar className="h-4 w-4 text-gray-400" />
                                                        Date & heure de l'accident
                                                    </label>
                                                    <input
                                                        type="datetime-local"
                                                        value={form.data.accident_at}
                                                        onChange={(e) => form.setData('accident_at', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.accident_at} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <MapPin className="h-4 w-4 text-gray-400" />
                                                        Lieu
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={form.data.accident_place}
                                                        onChange={(e) => form.setData('accident_place', e.target.value)}
                                                        placeholder="Domicile, travail, extérieur..."
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.accident_place} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Flame className="h-4 w-4 text-orange-500" />
                                                        Cause
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={form.data.burn_cause}
                                                        onChange={(e) => form.setData('burn_cause', e.target.value)}
                                                        placeholder="Thermique, chimique, électrique..."
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.burn_cause} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Droplets className="h-4 w-4 text-blue-500" />
                                                        Agent responsable
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={form.data.responsible_agent}
                                                        onChange={(e) => form.setData('responsible_agent', e.target.value)}
                                                        placeholder="Feu, liquide chaud, produit chimique..."
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.responsible_agent} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        <Clock className="h-4 w-4 text-gray-400" />
                                                        Durée d'exposition
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={form.data.exposure_duration}
                                                        onChange={(e) => form.setData('exposure_duration', e.target.value)}
                                                        placeholder="ex: 2 minutes / inconnue"
                                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    />
                                                    <InputError className="mt-1" message={form.errors.exposure_duration} />
                                                </div>

                                                <div className="sm:col-span-2">
                                                    <label className="flex items-center gap-2 text-sm font-medium bg-gray-50 p-3 rounded-xl border border-gray-200 dark:bg-gray-700/50 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                        <input
                                                            type="checkbox"
                                                            checked={form.data.loss_of_consciousness}
                                                            onChange={(e) => form.setData('loss_of_consciousness', e.target.checked)}
                                                            className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                                                        />
                                                        <div className="flex items-center gap-2">
                                                            <AlertCircle className="h-4 w-4 text-red-500" />
                                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                                Perte de connaissance
                                                            </span>
                                                        </div>
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-t border-gray-200 dark:border-gray-700" />

                                        {/* Section Premiers soins */}
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                                <Heart className="h-4 w-4 text-green-500" />
                                                Premiers soins
                                            </h3>

                                            <div className="space-y-3">
                                                <label className="flex items-center gap-2 text-sm font-medium bg-gray-50 p-3 rounded-xl border border-gray-200 dark:bg-gray-700/50 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={form.data.first_aid_cooling}
                                                        onChange={(e) => form.setData('first_aid_cooling', e.target.checked)}
                                                        className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <Droplets className="h-4 w-4 text-blue-500" />
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Refroidissement de la brûlure
                                                        </span>
                                                    </div>
                                                </label>

                                                <label className="flex items-center gap-2 text-sm font-medium bg-gray-50 p-3 rounded-xl border border-gray-200 dark:bg-gray-700/50 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={form.data.first_aid_antiseptics}
                                                        onChange={(e) => form.setData('first_aid_antiseptics', e.target.checked)}
                                                        className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <Pill className="h-4 w-4 text-purple-500" />
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Application d'antiseptiques
                                                        </span>
                                                    </div>
                                                </label>

                                                <label className="flex items-center gap-2 text-sm font-medium bg-gray-50 p-3 rounded-xl border border-gray-200 dark:bg-gray-700/50 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={form.data.first_aid_emergency_dressing}
                                                        onChange={(e) => form.setData('first_aid_emergency_dressing', e.target.checked)}
                                                        className="rounded border-gray-300 text-red-600 focus:ring-red-500"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <Bandage className="h-4 w-4 text-amber-500" />
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Pansement d'urgence
                                                        </span>
                                                    </div>
                                                </label>
                                            </div>

                                            <div className="space-y-1">
                                                <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    <Info className="h-4 w-4 text-gray-400" />
                                                    Autres gestes
                                                </label>
                                                <textarea
                                                    value={form.data.first_aid_other}
                                                    onChange={(e) => form.setData('first_aid_other', e.target.value)}
                                                    rows="3"
                                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    placeholder="Décrivez les autres gestes de premiers secours effectués..."
                                                />
                                                <InputError className="mt-1" message={form.errors.first_aid_other} />
                                            </div>

                                            <div className="space-y-1">
                                                <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    <Info className="h-4 w-4 text-gray-400" />
                                                    Notes / détails
                                                </label>
                                                <textarea
                                                    value={form.data.first_aid_notes}
                                                    onChange={(e) => form.setData('first_aid_notes', e.target.value)}
                                                    rows="4"
                                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    placeholder="Informations complémentaires sur l'accident et les premiers soins..."
                                                />
                                                <InputError className="mt-1" message={form.errors.first_aid_notes} />
                                            </div>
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
                                                        Mettre à jour l'anamnèse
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
                                        Sélectionnez une admission dans la liste de gauche pour remplir l'anamnèse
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
