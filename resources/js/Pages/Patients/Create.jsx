import InputError from '@/Components/InputError';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Calendar, User, Phone, MapPin, AlertCircle, FileText, Heart, Activity, PhoneCall, Home, Hash, Users } from 'lucide-react';

export default function Create({ genderOptions = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        ipp: '',
        first_name: '',
        last_name: '',
        birth_date: '',
        gender: genderOptions[0] ?? 'homme',

        // Nouveaux champs
        medical_record_number: '',
        address: '',
        phone: '',
        emergency_contact_name: '',
        emergency_contact_phone: '',
        known_allergies: '',
        medical_history: '',
        surgical_history: '',
    });

    const submit = (event) => {
        event.preventDefault();
        post(route('patients.store'));
    };

    return (
        <AppLayout title="Nouveau Patient">
            <Head title="Nouveau Patient" />

            <div className="py-6">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    {/* Header avec progression */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Users className="h-8 w-8 text-red-500" />
                                    Nouveau Patient
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Créez une nouvelle fiche patient dans le registre permanent
                                </p>
                            </div>
                            <Link
                                href={route('patients.index')}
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
                            <span className="font-medium text-red-500">Informations personnelles</span>
                            <span>Coordonnées</span>
                            <span>Antécédents médicaux</span>
                        </div>
                    </div>

                    {/* Formulaire principal */}
                    <form onSubmit={submit} className="space-y-6">
                        {/* Section 1: Identifiants */}
                        <div className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-red-100 p-2.5 dark:bg-red-900/30">
                                    <Hash className="h-5 w-5 text-red-600 dark:text-red-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Identifiants médicaux
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Numéros d'identification uniques du patient
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        IPP <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={data.ipp}
                                            onChange={(e) => setData('ipp', e.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-red-400"
                                            placeholder="Ex: 2024001"
                                            required
                                        />
                                        <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.ipp} />
                                    <p className="text-xs text-gray-500">Identifiant Permanent Patient</p>
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        N° Dossier médical
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={data.medical_record_number}
                                            onChange={(e) => setData('medical_record_number', e.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="Optionnel"
                                        />
                                        <FileText className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.medical_record_number} />
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Informations personnelles */}
                        <div className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-blue-100 p-2.5 dark:bg-blue-900/30">
                                    <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Informations personnelles
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        État civil et données démographiques
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Prénom <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.first_name}
                                        onChange={(e) => setData('first_name', e.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        placeholder="Jean"
                                        required
                                    />
                                    <InputError message={errors.first_name} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Nom <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.last_name}
                                        onChange={(e) => setData('last_name', e.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        placeholder="Dupont"
                                        required
                                    />
                                    <InputError message={errors.last_name} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Date de naissance <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            value={data.birth_date}
                                            onChange={(e) => setData('birth_date', e.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            required
                                        />
                                        <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.birth_date} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Genre <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.gender}
                                        onChange={(e) => setData('gender', e.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        required
                                    >
                                        {genderOptions.map((option) => (
                                            <option key={option} value={option}>
                                                {option.charAt(0).toUpperCase() + option.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.gender} />
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Coordonnées */}
                        <div className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-green-100 p-2.5 dark:bg-green-900/30">
                                    <Phone className="h-5 w-5 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Coordonnées
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Informations de contact
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Adresse complète
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="123 Rue de la Paix, 75001 Paris"
                                        />
                                        <Home className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.address} />
                                </div>

                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Téléphone
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="tel"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="06 12 34 56 78"
                                            />
                                            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        <InputError message={errors.phone} />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Contact d'urgence - Nom
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={data.emergency_contact_name}
                                                onChange={(e) => setData('emergency_contact_name', e.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="Marie Dupont"
                                            />
                                            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        <InputError message={errors.emergency_contact_name} />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Téléphone d'urgence
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="tel"
                                                value={data.emergency_contact_phone}
                                                onChange={(e) => setData('emergency_contact_phone', e.target.value)}
                                                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                                placeholder="06 98 76 54 32"
                                            />
                                            <PhoneCall className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                        </div>
                                        <InputError message={errors.emergency_contact_phone} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 4: Allergies et antécédents */}
                        <div className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-amber-100 p-2.5 dark:bg-amber-900/30">
                                    <Heart className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Informations médicales
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Allergies, antécédents et notes importantes
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-6">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        <AlertCircle className="h-4 w-4 text-red-500" />
                                        Allergies connues
                                    </label>
                                    <textarea
                                        value={data.known_allergies}
                                        onChange={(e) => setData('known_allergies', e.target.value)}
                                        rows="3"
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        placeholder="Listez les allergies connues (ex: Pénicilline, Arachides, Latex...)"
                                    />
                                    <InputError message={errors.known_allergies} />
                                </div>

                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            <Activity className="h-4 w-4 text-blue-500" />
                                            Antécédents médicaux
                                        </label>
                                        <textarea
                                            value={data.medical_history}
                                            onChange={(e) => setData('medical_history', e.target.value)}
                                            rows="4"
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="Maladies chroniques, conditions particulières..."
                                        />
                                        <InputError message={errors.medical_history} />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            <Activity className="h-4 w-4 text-purple-500" />
                                            Antécédents chirurgicaux
                                        </label>
                                        <textarea
                                            value={data.surgical_history}
                                            onChange={(e) => setData('surgical_history', e.target.value)}
                                            rows="4"
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="Interventions chirurgicales antérieures..."
                                        />
                                        <InputError message={errors.surgical_history} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Boutons d'action */}
                        <div className="flex items-center justify-end gap-3 rounded-2xl border border-gray-200 bg-white/90 p-4 shadow-lg dark:border-gray-700 dark:bg-gray-800/90">
                            <Link
                                href={route('patients.index')}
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
                                        Création en cours...
                                    </>
                                ) : (
                                    <>
                                        <Users className="h-4 w-4" />
                                        Créer le patient
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
