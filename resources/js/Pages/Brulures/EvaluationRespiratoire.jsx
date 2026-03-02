import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  FileText,
  Clock,
  Wind,
  AlertCircle,
  Activity,
  Heart,
  Thermometer,
  Brain,
  Gauge,
  Droplets,
  Flame,
  User,
  Hash,
  Stethoscope,
Wind as Lungs,
  Zap,
  Eye,
  Ear,
  Radio,
  Microscope,
  XCircle,
  CheckCircle,
  AlertTriangle,
  Save,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Syringe,
  Pill,
  ThermometerSnowflake,
  ThermometerSun,
  Wind as WindIcon,
  Waves,
  CloudRain,
  Cloud,
  Sun,
  Moon,
  Star,
  HeartPulse,
  Activity as ActivityIcon,
} from "lucide-react";


function toQuery(data) {
    return Object.entries(data).reduce((carry, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            carry[key] = value;
        }
        return carry;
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

export default function EvaluationRespiratoire({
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

    const respiratoryForm = useForm({
        // nouveaux champs (directement sur admissions)
        airway_burn_signs: Boolean(selectedAdmission?.airway_burn_signs),
        soot_in_nostrils_or_mouth: Boolean(selectedAdmission?.soot_in_nostrils_or_mouth),
        hoarseness_or_dysphonia: Boolean(selectedAdmission?.hoarseness_or_dysphonia),
        dyspnea: Boolean(selectedAdmission?.dyspnea),
        oxygen_therapy_needed: Boolean(selectedAdmission?.oxygen_therapy_needed),
        oxygen_flow_lpm: selectedAdmission?.oxygen_flow_lpm ?? '',
        sooty_sputum_or_hemoptysis: Boolean(selectedAdmission?.sooty_sputum_or_hemoptysis),

        // Gaz du sang
        abg_ph: selectedAdmission?.abg_ph ?? '',
        abg_pco2: selectedAdmission?.abg_pco2 ?? '',
        abg_po2: selectedAdmission?.abg_po2 ?? '',
        abg_hco3: selectedAdmission?.abg_hco3 ?? '',

        // Radio thorax
        chest_xray_results: selectedAdmission?.chest_xray_results ?? '',
    });

    useEffect(() => {
        respiratoryForm.setData({
            airway_burn_signs: Boolean(selectedAdmission?.airway_burn_signs),
            soot_in_nostrils_or_mouth: Boolean(selectedAdmission?.soot_in_nostrils_or_mouth),
            hoarseness_or_dysphonia: Boolean(selectedAdmission?.hoarseness_or_dysphonia),
            dyspnea: Boolean(selectedAdmission?.dyspnea),
            oxygen_therapy_needed: Boolean(selectedAdmission?.oxygen_therapy_needed),
            oxygen_flow_lpm: selectedAdmission?.oxygen_flow_lpm ?? '',
            sooty_sputum_or_hemoptysis: Boolean(selectedAdmission?.sooty_sputum_or_hemoptysis),

            abg_ph: selectedAdmission?.abg_ph ?? '',
            abg_pco2: selectedAdmission?.abg_pco2 ?? '',
            abg_po2: selectedAdmission?.abg_po2 ?? '',
            abg_hco3: selectedAdmission?.abg_hco3 ?? '',

            chest_xray_results: selectedAdmission?.chest_xray_results ?? '',
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedAdmission?.id]);

    const submitFilters = (event) => {
        event.preventDefault();

        router.get(
            route('modules.evaluation-respiratoire'),
            toQuery({
                ...filterForm.data,
                admission_id: selectedId ?? '',
            }),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const resetFilters = () => {
        filterForm.setData({ search: '', status: '' });

        router.get(route('modules.evaluation-respiratoire'), {}, { preserveState: true, preserveScroll: true, replace: true });
    };

    const selectAdmission = (id) => {
        router.get(
            route('modules.evaluation-respiratoire'),
            toQuery({
                ...filterForm.data,
                admission_id: id,
            }),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const submitRespiratory = (event) => {
        event.preventDefault();
        if (!selectedId) return;

        respiratoryForm.patch(route('modules.evaluation-respiratoire.update', selectedId), {
            preserveScroll: true,
        });
    };

    // Fonction pour interpréter le pH
    const interpretPH = (ph) => {
        if (!ph) return null;
        const value = parseFloat(ph);
        if (value < 7.35) return { text: 'Acidose', color: 'text-red-600 dark:text-red-400', icon: AlertTriangle };
        if (value > 7.45) return { text: 'Alcalose', color: 'text-blue-600 dark:text-blue-400', icon: AlertCircle };
        return { text: 'Normal', color: 'text-green-600 dark:text-green-400', icon: CheckCircle };
    };

    return (
        <AppLayout title="Évaluation respiratoire">
            <Head title="Évaluation respiratoire" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Lungs className="h-8 w-8 text-red-500" />
                                    Évaluation respiratoire
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Signes d'inhalation, gaz du sang et radiographie thoracique
                                </p>
                            </div>
                        </div>

                        {/* Stats rapides - indicateurs respiratoires */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-4 dark:from-purple-900/20 dark:to-purple-800/10 border border-purple-200 dark:border-purple-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-500 p-2">
                                        <Wind className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-purple-600 dark:text-purple-400">Inhalations</p>
                                        <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                            {rows.filter(r => r.airway_burn_signs).length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-4 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-blue-500 p-2">
                                        <Zap className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-blue-600 dark:text-blue-400">Oxygénothérapie</p>
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                            {rows.filter(r => r.oxygen_therapy_needed).length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-amber-500 p-2">
                                        <ActivityIcon className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-amber-600 dark:text-amber-400">Dyspnée</p>
                                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                                            {rows.filter(r => r.dyspnea).length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-red-50 to-red-100/50 p-4 dark:from-red-900/20 dark:to-red-800/10 border border-red-200 dark:border-red-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-red-500 p-2">
                                        <HeartPulse className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-red-600 dark:text-red-400">Enrouement</p>
                                        <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                                            {rows.filter(r => r.hoarseness_or_dysphonia).length}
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
                                    <option value="">Tous les statuts</option>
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
                    <section className="grid gap-6 lg:grid-cols-[1fr_1.7fr]">
                        {/* Liste des patients */}
                        <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white/90 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white px-6 py-4 dark:border-gray-700 dark:from-gray-800 dark:to-gray-800/50">
                                <div className="flex items-center gap-2">
                                    <Users className="h-5 w-5 text-red-500" />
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
                                            {row.airway_burn_signs && (
                                                <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                                                    <Wind className="h-3 w-3" />
                                                    Inhalation
                                                </span>
                                            )}
                                            {row.oxygen_therapy_needed && (
                                                <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                                                    <Zap className="h-3 w-3" />
                                                    O2 {row.oxygen_flow_lpm}L/min
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                ))}
                                {rows.length === 0 && (
                                    <div className="px-6 py-12 text-center">
                                        <Lungs className="mx-auto h-12 w-12 text-gray-400" />
                                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                            Aucune admission trouvée
                                        </p>
                                    </div>
                                )}
                            </div>
                        </article>

                        {/* Formulaire d'évaluation respiratoire */}
                        <article className="space-y-6 rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            {selectedAdmission ? (
                                <>
                                    {/* En-tête patient */}
                                    <div className="rounded-xl bg-gradient-to-br from-gray-50 to-white p-4 dark:from-gray-800 dark:to-gray-800/50 border border-gray-200 dark:border-gray-700">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="text-xs uppercase tracking-[0.2em] text-red-600 dark:text-red-400 flex items-center gap-1">
                                                    <Lungs className="h-3 w-3" />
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

                                    <form onSubmit={submitRespiratory} className="space-y-6">
                                        {/* Section Signes d'inhalation */}
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
                                                <Wind className="h-4 w-4 text-purple-500" />
                                                Signes d'inhalation
                                            </h3>

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={respiratoryForm.data.airway_burn_signs}
                                                        onChange={(e) => respiratoryForm.setData('airway_burn_signs', e.target.checked)}
                                                        className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <Flame className="h-4 w-4 text-red-500" />
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Signes de brûlure des voies aériennes
                                                        </span>
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.airway_burn_signs} />
                                                </label>

                                                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={respiratoryForm.data.soot_in_nostrils_or_mouth}
                                                        onChange={(e) => respiratoryForm.setData('soot_in_nostrils_or_mouth', e.target.checked)}
                                                        className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <Cloud className="h-4 w-4 text-gray-500" />
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Suie dans les narines ou la bouche
                                                        </span>
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.soot_in_nostrils_or_mouth} />
                                                </label>

                                                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={respiratoryForm.data.hoarseness_or_dysphonia}
                                                        onChange={(e) => respiratoryForm.setData('hoarseness_or_dysphonia', e.target.checked)}
                                                        className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <Ear className="h-4 w-4 text-amber-500" />
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Enrouement / dysphonie
                                                        </span>
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.hoarseness_or_dysphonia} />
                                                </label>

                                                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={respiratoryForm.data.dyspnea}
                                                        onChange={(e) => respiratoryForm.setData('dyspnea', e.target.checked)}
                                                        className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <ActivityIcon className="h-4 w-4 text-blue-500" />
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Dyspnée
                                                        </span>
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.dyspnea} />
                                                </label>

                                                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={respiratoryForm.data.oxygen_therapy_needed}
                                                        onChange={(e) => respiratoryForm.setData('oxygen_therapy_needed', e.target.checked)}
                                                        className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <Zap className="h-4 w-4 text-yellow-500" />
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Oxygénothérapie nécessaire
                                                        </span>
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.oxygen_therapy_needed} />
                                                </label>

                                                <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                                    <input
                                                        type="checkbox"
                                                        checked={respiratoryForm.data.sooty_sputum_or_hemoptysis}
                                                        onChange={(e) => respiratoryForm.setData('sooty_sputum_or_hemoptysis', e.target.checked)}
                                                        className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700"
                                                    />
                                                    <div className="flex items-center gap-2">
                                                        <Droplets className="h-4 w-4 text-red-500" />
                                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                            Toux productive de suie ou hémoptysie
                                                        </span>
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.sooty_sputum_or_hemoptysis} />
                                                </label>
                                            </div>

                                            {respiratoryForm.data.oxygen_therapy_needed && (
                                                <div className="mt-2">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Débit O2 (L/min)
                                                    </label>
                                                    <div className="relative mt-1">
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max="50"
                                                            step="0.5"
                                                            value={respiratoryForm.data.oxygen_flow_lpm}
                                                            onChange={(e) => respiratoryForm.setData('oxygen_flow_lpm', e.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            placeholder="Ex: 5"
                                                        />
                                                        <Zap className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.oxygen_flow_lpm} />
                                                </div>
                                            )}
                                        </div>

                                        {/* Section Gaz du sang */}
                                        <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                                <Activity className="h-4 w-4 text-green-500" />
                                                Gaz du sang
                                            </h3>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        pH
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={respiratoryForm.data.abg_ph}
                                                            onChange={(e) => respiratoryForm.setData('abg_ph', e.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            placeholder="Ex: 7.40"
                                                        />
                                                        <Droplets className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    {respiratoryForm.data.abg_ph && interpretPH(respiratoryForm.data.abg_ph) && (
                                                        <p className={`mt-1 text-xs flex items-center gap-1 ${interpretPH(respiratoryForm.data.abg_ph).color}`}>
                                                            {interpretPH(respiratoryForm.data.abg_ph).text}
                                                        </p>
                                                    )}
                                                    <InputError className="mt-1" message={respiratoryForm.errors.abg_ph} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        pCO₂ (mmHg)
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            value={respiratoryForm.data.abg_pco2}
                                                            onChange={(e) => respiratoryForm.setData('abg_pco2', e.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            placeholder="Ex: 40"
                                                        />
                                                        <WindIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.abg_pco2} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        pO₂ (mmHg)
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            value={respiratoryForm.data.abg_po2}
                                                            onChange={(e) => respiratoryForm.setData('abg_po2', e.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            placeholder="Ex: 90"
                                                        />
                                                        <Sun className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.abg_po2} />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        HCO₃ (mmol/L)
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            step="0.1"
                                                            value={respiratoryForm.data.abg_hco3}
                                                            onChange={(e) => respiratoryForm.setData('abg_hco3', e.target.value)}
                                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                            placeholder="Ex: 24.0"
                                                        />
                                                        <Waves className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                    <InputError className="mt-1" message={respiratoryForm.errors.abg_hco3} />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Section Radiographie thoracique */}
                                        <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                                <Radio className="h-4 w-4 text-indigo-500" />
                                                Radiographie thoracique
                                            </h3>

                                            <div className="space-y-1">
                                                <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Résultats
                                                </label>
                                                <textarea
                                                    value={respiratoryForm.data.chest_xray_results}
                                                    onChange={(e) => respiratoryForm.setData('chest_xray_results', e.target.value)}
                                                    rows="4"
                                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                    placeholder="Décrire les résultats de la radiographie thoracique..."
                                                />
                                                <InputError className="mt-1" message={respiratoryForm.errors.chest_xray_results} />
                                            </div>
                                        </div>

                                        {/* Bouton de soumission */}
                                        <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <button
                                                type="submit"
                                                disabled={respiratoryForm.processing}
                                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {respiratoryForm.processing ? (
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
                                                        Mettre à jour l'évaluation respiratoire
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <div className="rounded-full bg-gray-100 p-4 dark:bg-gray-700">
                                        <Lungs className="h-12 w-12 text-gray-400" />
                                    </div>
                                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                                        Sélectionnez une admission dans la liste de gauche pour commencer l'évaluation respiratoire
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
