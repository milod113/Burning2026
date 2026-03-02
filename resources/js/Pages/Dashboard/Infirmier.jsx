import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import AppLayout from '../../Layouts/AppLayout';
import {
    Users,
    Clock,
    Activity,
    Heart,
    Droplets,
    Thermometer,
    Gauge,
    User,
    Hash,
    FileText,
    Calendar,
    Save,
    Stethoscope,
    Bed,
    Weight,
    TrendingUp,
    TrendingDown,
    AlertCircle,
    CheckCircle,
    XCircle,
    Info,
    PlusCircle,
    Syringe,
    Pill,
    TestTube as Flask,
    Droplet,
    Wind,
    Zap,
    HeartPulse,
    Timer,
    Watch
} from 'lucide-react';

export default function Infirmier({ admissions = [] }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        admission_id: admissions[0]?.id ?? '',
        hour_number: '',
        fluids_in_ml: '',
        urine_out_ml: '',
        map_pressure: '',
        recorded_at: new Date().toISOString().slice(0, 16),
    });

    useEffect(() => {
        if (!data.admission_id && admissions[0]) {
            setData('admission_id', admissions[0].id);
        }
    }, [admissions, data.admission_id, setData]);

    const submit = (event) => {
        event.preventDefault();
        post('/fluid-logs', {
            onSuccess: () => {
                reset('hour_number', 'fluids_in_ml', 'urine_out_ml', 'map_pressure');
            },
        });
    };

    // Calculer les statistiques rapides
    const totalPatients = admissions.length;
    const patientsAvecMesures = admissions.filter(a => a.last_measurement).length;

    return (
        <AppLayout title="Dashboard Infirmier">
            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Stethoscope className="h-8 w-8 text-red-500" />
                                    Dashboard Infirmier
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Suivi horaire des perfusions et surveillance des patients brûlés
                                </p>
                            </div>
                        </div>

                        {/* Stats rapides */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-4 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-blue-500 p-2">
                                        <Users className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-blue-600 dark:text-blue-400">Patients actifs</p>
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                            {totalPatients}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-green-50 to-green-100/50 p-4 dark:from-green-900/20 dark:to-green-800/10 border border-green-200 dark:border-green-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-green-500 p-2">
                                        <Activity className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-green-600 dark:text-green-400">Avec mesures</p>
                                        <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            {patientsAvecMesures}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-4 dark:from-purple-900/20 dark:to-purple-800/10 border border-purple-200 dark:border-purple-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-500 p-2">
                                        <Timer className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-purple-600 dark:text-purple-400">Heure courante</p>
                                        <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                            H{new Date().getHours()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-amber-500 p-2">
                                        <Calendar className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-amber-600 dark:text-amber-400">Date</p>
                                        <p className="text-lg font-bold text-amber-700 dark:text-amber-300">
                                            {new Date().toLocaleDateString('fr-FR')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <section className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
                        {/* Liste des patients */}
                        <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90 h-fit">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-2.5 shadow-lg">
                                    <Bed className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Patients actifs
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Sélection rapide au lit du patient
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-2">
                                {admissions.map((admission) => (
                                    <button
                                        key={admission.id}
                                        type="button"
                                        onClick={() => setData('admission_id', admission.id)}
                                        className={`w-full rounded-xl border p-4 text-left transition-all hover:shadow-md ${
                                            Number(data.admission_id) === admission.id
                                                ? 'border-red-500 bg-gradient-to-r from-red-50 to-red-100/50 dark:border-red-400 dark:from-red-900/20 dark:to-red-800/10 ring-2 ring-red-500/20'
                                                : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={`rounded-full p-2 ${
                                                    Number(data.admission_id) === admission.id
                                                        ? 'bg-red-100 dark:bg-red-900/30'
                                                        : 'bg-gray-100 dark:bg-gray-700'
                                                }`}>
                                                    <User className={`h-5 w-5 ${
                                                        Number(data.admission_id) === admission.id
                                                            ? 'text-red-600 dark:text-red-400'
                                                            : 'text-gray-500 dark:text-gray-400'
                                                    }`} />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white">
                                                        {admission.patient_name}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-300 flex items-center gap-2">
                                                        <span className="flex items-center gap-1">
                                                            <Hash className="h-3 w-3" />
                                                            {admission.visit_number}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Weight className="h-3 w-3" />
                                                            {admission.weight_kg} kg
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>
                                            {admission.last_measurement && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                                    <CheckCircle className="h-3 w-3" />
                                                    H{admission.last_measurement}
                                                </span>
                                            )}
                                        </div>

                                        {/* Dernière mesure */}
                                        {admission.last_measurement_data && (
                                            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                                                <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700/50">
                                                    <p className="text-gray-500 dark:text-gray-400">Perfusé</p>
                                                    <p className="font-semibold text-gray-700 dark:text-gray-200">
                                                        {admission.last_measurement_data.fluids} ml
                                                    </p>
                                                </div>
                                                <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700/50">
                                                    <p className="text-gray-500 dark:text-gray-400">Diurèse</p>
                                                    <p className="font-semibold text-gray-700 dark:text-gray-200">
                                                        {admission.last_measurement_data.urine} ml
                                                    </p>
                                                </div>
                                                <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700/50">
                                                    <p className="text-gray-500 dark:text-gray-400">MAP</p>
                                                    <p className="font-semibold text-gray-700 dark:text-gray-200">
                                                        {admission.last_measurement_data.map} mmHg
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </button>
                                ))}

                                {admissions.length === 0 && (
                                    <div className="py-12 text-center">
                                        <Bed className="mx-auto h-12 w-12 text-gray-400" />
                                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                            Aucun patient actif
                                        </p>
                                    </div>
                                )}
                            </div>
                        </article>

                        {/* Formulaire de saisie */}
                        <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-gradient-to-r from-red-500 to-red-600 p-2.5 shadow-lg">
                                    <PlusCircle className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Saisie horaire mobile
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Formulaire simplifié pour la tournée infirmière
                                    </p>
                                </div>
                            </div>

                            <form onSubmit={submit} className="space-y-5">
                                {/* Sélection patient */}
                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        <User className="h-4 w-4 text-gray-400" />
                                        Patient <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.admission_id}
                                        onChange={(event) => setData('admission_id', event.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        required
                                    >
                                        <option value="">Sélectionner un patient</option>
                                        {admissions.map((admission) => (
                                            <option key={admission.id} value={admission.id}>
                                                {admission.patient_name} - {admission.visit_number} ({admission.weight_kg} kg)
                                            </option>
                                        ))}
                                    </select>
                                    {errors.admission_id && (
                                        <p className="text-xs text-red-600 flex items-center gap-1">
                                            <AlertCircle className="h-3 w-3" />
                                            {errors.admission_id}
                                        </p>
                                    )}
                                </div>

                                {/* Grille de saisie */}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            <Clock className="h-4 w-4 text-gray-400" />
                                            Heure (H1, H2...) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                min="1"
                                                value={data.hour_number}
                                                onChange={(event) => setData('hour_number', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="Ex: 1"
                                                required
                                            />
                                            <Timer className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.hour_number && (
                                            <p className="text-xs text-red-600">{errors.hour_number}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            <Droplets className="h-4 w-4 text-blue-500" />
                                            Poche perfusée (mL) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                min="0"
                                                value={data.fluids_in_ml}
                                                onChange={(event) => setData('fluids_in_ml', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="Ex: 500"
                                                required
                                            />
                                            <Syringe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.fluids_in_ml && (
                                            <p className="text-xs text-red-600">{errors.fluids_in_ml}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            <Droplet className="h-4 w-4 text-amber-500" />
                                            Diurèse horaire (mL) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                min="0"
                                                value={data.urine_out_ml}
                                                onChange={(event) => setData('urine_out_ml', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="Ex: 100"
                                                required
                                            />
                                            <Flask className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.urine_out_ml && (
                                            <p className="text-xs text-red-600">{errors.urine_out_ml}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            <Gauge className="h-4 w-4 text-purple-500" />
                                            MAP (mmHg) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                min="0"
                                                value={data.map_pressure}
                                                onChange={(event) => setData('map_pressure', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="Ex: 85"
                                                required
                                            />
                                            <HeartPulse className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.map_pressure && (
                                            <p className="text-xs text-red-600">{errors.map_pressure}</p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-2 space-y-2">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            <Calendar className="h-4 w-4 text-gray-400" />
                                            Horodatage <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="datetime-local"
                                                value={data.recorded_at}
                                                onChange={(event) => setData('recorded_at', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                required
                                            />
                                            <Watch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                    </div>
                                </div>

                                {/* Indicateurs de surveillance */}
                                <div className="rounded-xl bg-blue-50/50 p-4 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800/30">
                                    <h4 className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1">
                                        <Activity className="h-3 w-3" />
                                        Objectifs de réanimation
                                    </h4>
                                    <div className="grid grid-cols-3 gap-2 text-xs">
                                        <div className="text-center">
                                            <p className="text-gray-600 dark:text-gray-400">Diurèse</p>
                                            <p className="font-bold text-blue-600 dark:text-blue-400">0.5-1 ml/kg/h</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-gray-600 dark:text-gray-400">MAP</p>
                                            <p className="font-bold text-blue-600 dark:text-blue-400">>65 mmHg</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-gray-600 dark:text-gray-400">Parkland</p>
                                            <p className="font-bold text-blue-600 dark:text-blue-400">4 ml/kg/%</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Bouton de soumission */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing ? (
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
                                            Enregistrer la mesure
                                        </>
                                    )}
                                </button>
                            </form>

                            {/* Message d'aide */}
                            <div className="mt-4 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                <Info className="h-3 w-3" />
                                Saisie rapide pour la tournée - les données sont horodatées automatiquement
                            </div>
                        </article>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
