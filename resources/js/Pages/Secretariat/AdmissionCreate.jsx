import AppLayout from '@/Layouts/AppLayout';
import { fetchLitsDisponibles } from '@/lib/lits';
import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import {
    Calendar,
    User,
    AlertCircle,
    FileText,
    Activity,
    Hash,
    Bed,
    Weight,
    Ruler,
    Clock,
    PlusCircle,
    Droplets,
    Wind,
    Flame,
    Clock3
} from 'lucide-react';

export default function Create({ genderOptions = [], statusOptions = [] }) {
    const [litsOptions, setLitsOptions] = useState([]);
    const [loadingLits, setLoadingLits] = useState(false);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
    } = useForm({
        ipp: '',
        first_name: '',
        last_name: '',
        birth_date: '',
        gender: genderOptions[0] ?? 'homme',
        lit_id: '',
        visit_number: '',
        weight_kg: '',
        height_cm: '',
        burn_occurred_at: new Date().toISOString().slice(0, 16),
        admitted_at: new Date().toISOString().slice(0, 16),
        tbsa_percentage: '',
        inhalation_injury: false,
        status: statusOptions[0] ?? 'urgences',
    });

    useEffect(() => {
        let mounted = true;

        setLoadingLits(true);
        fetchLitsDisponibles()
            .then((rows) => {
                if (!mounted) return;
                setLitsOptions(rows);
            })
            .catch(() => {
                if (!mounted) return;
                setLitsOptions([]);
            })
            .finally(() => {
                if (mounted) setLoadingLits(false);
            });

        return () => {
            mounted = false;
        };
    }, []);

    const submitCreate = (event) => {
        event.preventDefault();

        post(route('secretariat.admissions.store'), {
            onSuccess: () => {
                reset();
                setData('gender', genderOptions[0] ?? 'homme');
                setData('lit_id', '');
                setData('status', statusOptions[0] ?? 'urgences');
                setData('inhalation_injury', false);
                setData('burn_occurred_at', new Date().toISOString().slice(0, 16));
                setData('admitted_at', new Date().toISOString().slice(0, 16));
            },
        });
    };

    return (
        <AppLayout title="Nouvelle Admission">
            <Head title="Nouvelle Admission" />

            <div className="py-6">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <PlusCircle className="h-8 w-8 text-red-500" />
                                    Nouvelle Admission
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Créer une nouvelle admission pour patient brûlé
                                </p>
                            </div>
                            <Link
                                href={route('secretariat.admissions.index')}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                ← Retour à la liste
                            </Link>
                        </div>

                        {/* Barre de progression */}
                        <div className="mt-6 flex items-center gap-2">
                            <div className="h-2 flex-1 rounded-full bg-gradient-to-r from-red-500 to-red-400"></div>
                            <div className="h-2 flex-1 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                            <div className="h-2 flex-1 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                        </div>
                        <div className="mt-2 flex justify-between text-xs text-gray-600 dark:text-gray-400">
                            <span className="font-medium text-red-500">Identifiants</span>
                            <span>Informations patient</span>
                            <span>Données admission</span>
                        </div>
                    </div>

                    {/* Formulaire de création */}
                    <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <form onSubmit={submitCreate} className="space-y-6">
                            {/* Section Identifiants */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
                                    <Hash className="h-4 w-4 text-red-500" />
                                    Identifiants médicaux
                                </h3>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            IPP <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={data.ipp}
                                                onChange={(event) => setData('ipp', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="Ex: 2024001"
                                                required
                                            />
                                            <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.ipp && <p className="text-xs text-red-600">{errors.ipp}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            N° Venue (IEP) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={data.visit_number}
                                                onChange={(event) => setData('visit_number', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="Ex: V2024-001"
                                                required
                                            />
                                            <FileText className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.visit_number && <p className="text-xs text-red-600">{errors.visit_number}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Section Patient */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
                                    <User className="h-4 w-4 text-blue-500" />
                                    Informations patient
                                </h3>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Prénom <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={data.first_name}
                                            onChange={(event) => setData('first_name', event.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="Jean"
                                            required
                                        />
                                        {errors.first_name && <p className="text-xs text-red-600">{errors.first_name}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Nom <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={data.last_name}
                                            onChange={(event) => setData('last_name', event.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="Dupont"
                                            required
                                        />
                                        {errors.last_name && <p className="text-xs text-red-600">{errors.last_name}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Date naissance <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="date"
                                                value={data.birth_date}
                                                onChange={(event) => setData('birth_date', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                required
                                            />
                                            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.birth_date && <p className="text-xs text-red-600">{errors.birth_date}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Genre <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={data.gender}
                                            onChange={(event) => setData('gender', event.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            required
                                        >
                                            {genderOptions.map((option) => (
                                                <option key={option} value={option}>
                                                    {option.charAt(0).toUpperCase() + option.slice(1)}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.gender && <p className="text-xs text-red-600">{errors.gender}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Section Admission */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2 border-b border-gray-200 pb-2 dark:border-gray-700">
                                    <Activity className="h-4 w-4 text-green-500" />
                                    Données d'admission
                                </h3>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Lit <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <select
                                                value={data.lit_id}
                                                onChange={(event) => setData('lit_id', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                required
                                            >
                                                <option value="">
                                                    {loadingLits ? 'Chargement...' : 'Sélectionner un lit'}
                                                </option>
                                                {litsOptions.map((lit) => (
                                                    <option key={lit.id} value={lit.id}>
                                                        [{lit.salle?.code ?? 'S/N'}] {lit.code}
                                                    </option>
                                                ))}
                                            </select>
                                            <Bed className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.lit_id && <p className="text-xs text-red-600">{errors.lit_id}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Poids (kg) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={data.weight_kg}
                                                onChange={(event) => setData('weight_kg', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="70.5"
                                                required
                                            />
                                            <Weight className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.weight_kg && <p className="text-xs text-red-600">{errors.weight_kg}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Taille (cm) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={data.height_cm}
                                                onChange={(event) => setData('height_cm', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="175"
                                                required
                                            />
                                            <Ruler className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.height_cm && <p className="text-xs text-red-600">{errors.height_cm}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            TBSA (%) <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={data.tbsa_percentage}
                                                onChange={(event) => setData('tbsa_percentage', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="15.5"
                                                required
                                            />
                                            <Droplets className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.tbsa_percentage && <p className="text-xs text-red-600">{errors.tbsa_percentage}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Heure brûlure <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="datetime-local"
                                                value={data.burn_occurred_at}
                                                onChange={(event) => setData('burn_occurred_at', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                required
                                            />
                                            <Flame className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.burn_occurred_at && <p className="text-xs text-red-600">{errors.burn_occurred_at}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Heure admission <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="datetime-local"
                                                value={data.admitted_at}
                                                onChange={(event) => setData('admitted_at', event.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                required
                                            />
                                            <Clock3 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        {errors.admitted_at && <p className="text-xs text-red-600">{errors.admitted_at}</p>}
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Statut <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={data.status}
                                            onChange={(event) => setData('status', event.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            required
                                        >
                                            {statusOptions.map((option) => (
                                                <option key={option} value={option}>
                                                    {option.charAt(0).toUpperCase() + option.slice(1)}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.status && <p className="text-xs text-red-600">{errors.status}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Checkbox inhalation */}
                            <label className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={data.inhalation_injury}
                                    onChange={(event) => setData('inhalation_injury', event.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700"
                                />
                                <div className="flex items-center gap-2">
                                    <Wind className="h-4 w-4 text-purple-500" />
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Brûlure des voies respiratoires
                                    </span>
                                </div>
                            </label>

                            {/* Message si aucun lit disponible */}
                            {litsOptions.length === 0 && (
                                <div className="rounded-xl bg-amber-50 p-3 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
                                    <p className="text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" />
                                        Aucun lit disponible. Configurez les lits ou libérez un lit avant cette admission.
                                    </p>
                                </div>
                            )}

                            {/* Boutons d'action */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <Link
                                    href={route('secretariat.admissions.index')}
                                    className="rounded-xl border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    Annuler
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-6 py-2.5 text-sm font-medium text-white shadow-lg transition-all hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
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
                                            <PlusCircle className="h-4 w-4" />
                                            Créer l'admission
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </article>
                </div>
            </div>
        </AppLayout>
    );
}
