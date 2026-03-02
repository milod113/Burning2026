import React from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AppLayout from '@/Layouts/AppLayout';
import {
    Calendar,
    User,
    Clock,
    FileText,
    MapPin,
    AlertCircle,
    Stethoscope,
    Hash,
    Users,
    Phone,
    Activity
} from 'lucide-react';
import InputError from '@/Components/InputError';

export default function Create({ admissions, doctors, statuses = ['scheduled', 'completed', 'cancelled', 'no_show'], selectedAdmission }) {
    const { data, setData, post, processing, errors } = useForm({
        admission_id: selectedAdmission?.id ?? "",
        doctor_id: "",
        scheduled_at: "",
        duration_minutes: "",
        status: "scheduled",
        reason: "",
        notes: "",
        location: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("appointments.store"));
    };

    // Fonction pour obtenir le libellé du statut
    const getStatusLabel = (status) => {
        const labels = {
            'scheduled': 'Planifié',
            'completed': 'Effectué',
            'cancelled': 'Annulé',
            'no_show': 'Absent',
        };
        return labels[status] || status;
    };

    return (
        <AppLayout title="Nouveau Rendez-vous">
            <Head title="Nouveau Rendez-vous" />

            <div className="py-6">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    {/* Header avec progression */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Calendar className="h-8 w-8 text-blue-500" />
                                    Nouveau Rendez-vous
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Planifiez un nouveau rendez-vous pour un patient
                                </p>
                            </div>
                            <Link
                                href={route("appointments.index")}
                                className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                ← Retour à la liste
                            </Link>
                        </div>

                        {/* Barre de progression */}
                        <div className="mt-6 flex items-center gap-2">
                            <div className="h-2 flex-1 rounded-full bg-gradient-to-r from-blue-500 to-blue-400"></div>
                            <div className="h-2 flex-1 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                            <div className="h-2 flex-1 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                        </div>
                        <div className="mt-2 flex justify-between text-xs text-gray-600 dark:text-gray-400">
                            <span className="font-medium text-blue-500">Informations principales</span>
                            <span>Détails du rendez-vous</span>
                            <span>Notes et localisation</span>
                        </div>
                    </div>

                    {/* Formulaire principal */}
                    <form onSubmit={submit} className="space-y-6">
                        {/* Section 1: Sélection du patient */}
                        <div className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-blue-100 p-2.5 dark:bg-blue-900/30">
                                    <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Patient concerné
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Sélectionnez l'admission du patient
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {selectedAdmission ? (
                                    <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                                        <div className="flex items-start gap-3">
                                            <div className="rounded-lg bg-blue-500 p-2">
                                                <User className="h-4 w-4 text-white" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900 dark:text-white">
                                                    {selectedAdmission.patient?.first_name} {selectedAdmission.patient?.last_name}
                                                </p>
                                                <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-600 dark:text-gray-400">
                                                    <span className="flex items-center gap-1">
                                                        <Hash className="h-3 w-3" />
                                                        IPP: {selectedAdmission.patient?.ipp}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <FileText className="h-3 w-3" />
                                                        IEP: {selectedAdmission.visit_number}
                                                    </span>
                                                </div>
                                                <input
                                                    type="hidden"
                                                    value={data.admission_id}
                                                    onChange={() => {}}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Admission <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            value={data.admission_id}
                                            onChange={(e) => setData('admission_id', e.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            required
                                        >
                                            <option value="">Sélectionnez une admission</option>
                                            {admissions.map((admission) => (
                                                <option key={admission.id} value={admission.id}>
                                                    #{admission.visit_number} - {admission.patient?.first_name} {admission.patient?.last_name}
                                                    {admission.patient?.ipp ? ` (IPP: ${admission.patient.ipp})` : ''}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.admission_id} />
                                        <p className="text-xs text-gray-500">Sélectionnez l'admission du patient concerné</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Section 2: Informations principales */}
                        <div className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-green-100 p-2.5 dark:bg-green-900/30">
                                    <Clock className="h-5 w-5 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Date et intervenant
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Planification du rendez-vous
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Médecin <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.doctor_id}
                                        onChange={(e) => setData('doctor_id', e.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        required
                                    >
                                        <option value="">Sélectionnez un médecin</option>
                                        {doctors.map((doctor) => (
                                            <option key={doctor.id} value={doctor.id}>
                                                Dr. {doctor.last_name} {doctor.first_name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.doctor_id} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Statut
                                    </label>
                                    <select
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                    >
                                        {statuses.map((status) => (
                                            <option key={status} value={status}>
                                                {getStatusLabel(status)}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.status} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Date et heure <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="datetime-local"
                                            value={data.scheduled_at}
                                            onChange={(e) => setData('scheduled_at', e.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            required
                                        />
                                        <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.scheduled_at} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Durée (minutes)
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={data.duration_minutes}
                                            onChange={(e) => setData('duration_minutes', e.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="30"
                                            min="1"
                                        />
                                        <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.duration_minutes} />
                                    <p className="text-xs text-gray-500">Laissez vide pour la durée par défaut</p>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Lieu et motif */}
                        <div className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-amber-100 p-2.5 dark:bg-amber-900/30">
                                    <MapPin className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Localisation et motif
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Où et pourquoi ?
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Lieu / Salle
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={data.location}
                                            onChange={(e) => setData('location', e.target.value)}
                                            className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                            placeholder="Ex: Salle de consultation 3, Bloc opératoire 2..."
                                        />
                                        <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    </div>
                                    <InputError message={errors.location} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        <Stethoscope className="h-4 w-4 text-blue-500" />
                                        Motif du rendez-vous
                                    </label>
                                    <textarea
                                        value={data.reason}
                                        onChange={(e) => setData('reason', e.target.value)}
                                        rows="3"
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        placeholder="Ex: Consultation de suivi, Pansement, Évaluation brûlure..."
                                    />
                                    <InputError message={errors.reason} />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                        <FileText className="h-4 w-4 text-purple-500" />
                                        Notes complémentaires
                                    </label>
                                    <textarea
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        rows="3"
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                        placeholder="Informations supplémentaires pour le médecin..."
                                    />
                                    <InputError message={errors.notes} />
                                </div>
                            </div>
                        </div>

                        {/* Boutons d'action */}
                        <div className="flex items-center justify-end gap-3 rounded-2xl border border-gray-200 bg-white/90 p-4 shadow-lg dark:border-gray-700 dark:bg-gray-800/90">
                            <Link
                                href={route("appointments.index")}
                                className="rounded-xl border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                Annuler
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-2.5 text-sm font-medium text-white shadow-lg transition-all hover:from-blue-700 hover:to-blue-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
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
                                        <Calendar className="h-4 w-4" />
                                        Créer le rendez-vous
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
