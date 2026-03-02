import React from "react";
import { Head, Link, router } from "@inertiajs/react";
import AppLayout from '@/Layouts/AppLayout';
import {
    Calendar,
    Clock,
    Users,
    User,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    ListFilter,
    FileText,
    Calendar as CalendarIcon,
    XCircle,
    CheckCircle,
    Clock as ClockIcon,
    AlertCircle
} from 'lucide-react';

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

function toQuery(data) {
    return Object.entries(data).reduce((accumulator, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            accumulator[key] = value;
        }
        return accumulator;
    }, {});
}

// Fonction pour obtenir la couleur du statut
const getStatusColor = (status) => {
    const colors = {
        'scheduled': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
        'completed': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
        'cancelled': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        'no_show': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
};

// Fonction pour obtenir l'icône du statut
const getStatusIcon = (status) => {
    switch(status) {
        case 'scheduled':
            return <Clock className="h-3 w-3" />;
        case 'completed':
            return <CheckCircle className="h-3 w-3" />;
        case 'cancelled':
            return <XCircle className="h-3 w-3" />;
        case 'no_show':
            return <AlertCircle className="h-3 w-3" />;
        default:
            return <Calendar className="h-3 w-3" />;
    }
};

// Fonction pour traduire le statut
const getStatusLabel = (status) => {
    const labels = {
        'scheduled': 'Planifié',
        'completed': 'Effectué',
        'cancelled': 'Annulé',
        'no_show': 'Absent',
    };
    return labels[status] || status;
};

export default function Index({ appointments = { data: [] }, filters = {}, doctors = [] }) {
    const rows = Array.isArray(appointments?.data) ? appointments.data : [];

    const [localFilters, setLocalFilters] = React.useState({
        doctor_id: filters?.doctor_id ?? "",
        status: filters?.status ?? "",
        from: filters?.from ?? "",
        to: filters?.to ?? "",
        search: filters?.search ?? "",
    });

    function applyFilters(e) {
        e.preventDefault();
        router.get(route("appointments.index"), toQuery(localFilters), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    function resetFilters() {
        const cleared = { doctor_id: "", status: "", from: "", to: "", search: "" };
        setLocalFilters(cleared);
        router.get(route("appointments.index"), cleared, {
            preserveState: true,
            preserveScroll: true,
            replace: true
        });
    }

    // Statistiques
    const stats = {
        scheduled: rows.filter(r => r.status === 'scheduled').length,
        completed: rows.filter(r => r.status === 'completed').length,
        cancelled: rows.filter(r => r.status === 'cancelled').length,
        noShow: rows.filter(r => r.status === 'no_show').length,
        today: rows.filter(r => {
            const today = new Date().toDateString();
            return new Date(r.scheduled_at).toDateString() === today;
        }).length
    };

    return (
        <AppLayout title="Rendez-vous">
            <Head title="Rendez-vous" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Calendar className="h-8 w-8 text-blue-500" />
                                    Gestion des Rendez-vous
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Planifiez et gérez les rendez-vous des patients
                                </p>
                            </div>
                            <Link
                                href={route("appointments.create")}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-all hover:from-blue-700 hover:to-blue-600 hover:shadow-xl"
                            >
                                + Nouveau rendez-vous
                            </Link>
                        </div>

                        {/* Stats rapides */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-4 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-blue-500 p-2">
                                        <Calendar className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-blue-600 dark:text-blue-400">Aujourd'hui</p>
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                            {stats.today}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-amber-500 p-2">
                                        <Clock className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-amber-600 dark:text-amber-400">Planifiés</p>
                                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                                            {stats.scheduled}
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
                                        <p className="text-xs text-green-600 dark:text-green-400">Effectués</p>
                                        <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            {stats.completed}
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
                                        <p className="text-xs text-red-600 dark:text-red-400">Annulés</p>
                                        <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                                            {stats.cancelled}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-4 dark:from-purple-900/20 dark:to-purple-800/10 border border-purple-200 dark:border-purple-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-500 p-2">
                                        <Users className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-purple-600 dark:text-purple-400">Total</p>
                                        <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                            {rows.length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Liste des rendez-vous */}
                    <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <div className="mb-6 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                            <div className="rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-2.5 shadow-lg">
                                <ListFilter className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Rendez-vous
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Recherche, filtrage et gestion des rendez-vous
                                </p>
                            </div>
                        </div>

                        {/* Filtres */}
                        <form onSubmit={applyFilters} className="mb-6 grid gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50 sm:grid-cols-2 lg:grid-cols-6">
                            <div className="lg:col-span-2">
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Recherche
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={localFilters.search}
                                        onChange={(e) => setLocalFilters(p => ({ ...p, search: e.target.value }))}
                                        placeholder="Patient, médecin, admission..."
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 pl-10 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                    />
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Médecin
                                </label>
                                <select
                                    value={localFilters.doctor_id}
                                    onChange={(e) => setLocalFilters(p => ({ ...p, doctor_id: e.target.value }))}
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                >
                                    <option value="">Tous</option>
                                    {doctors.map((doctor) => (
                                        <option key={doctor.id} value={doctor.id}>
                                            Dr. {doctor.last_name} {doctor.first_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Statut
                                </label>
                                <select
                                    value={localFilters.status}
                                    onChange={(e) => setLocalFilters(p => ({ ...p, status: e.target.value }))}
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                >
                                    <option value="">Tous</option>
                                    <option value="scheduled">Planifié</option>
                                    <option value="completed">Effectué</option>
                                    <option value="cancelled">Annulé</option>
                                    <option value="no_show">Absent</option>
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Du
                                </label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={localFilters.from}
                                        onChange={(e) => setLocalFilters(p => ({ ...p, from: e.target.value }))}
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 pl-10 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                    />
                                    <CalendarIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Au
                                </label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={localFilters.to}
                                        onChange={(e) => setLocalFilters(p => ({ ...p, to: e.target.value }))}
                                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2 pl-10 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                                    />
                                    <CalendarIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>
                            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-6">
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
                                >
                                    <Filter className="h-4 w-4" />
                                    Filtrer
                                </button>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    Réinitialiser
                                </button>
                            </div>
                        </form>

                        {/* Tableau des rendez-vous */}
                        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 dark:bg-gray-800">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Date & Heure</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Patient</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Médecin</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Admission</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Statut</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {rows.map((appointment) => (
                                            <tr key={appointment.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <span className="inline-flex items-center gap-1 text-gray-900 dark:text-white">
                                                        <ClockIcon className="h-3 w-3 text-gray-400" />
                                                        {formatDateTime(appointment.scheduled_at)}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900 dark:text-white">
                                                    <div className="flex items-center gap-2">
                                                        <User className="h-4 w-4 text-gray-400" />
                                                        {appointment.admission?.patient ? (
                                                            `${appointment.admission.patient.first_name ?? ""} ${appointment.admission.patient.last_name ?? ""}`.trim()
                                                        ) : (
                                                            <span className="text-gray-400">Patient non trouvé</span>
                                                        )}
                                                    </div>
                                                    {appointment.admission?.patient?.ipp && (
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                                            IPP: {appointment.admission.patient.ipp}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                                                    {appointment.doctor ? (
                                                        <span className="font-medium">
                                                            Dr. {appointment.doctor.last_name} {appointment.doctor.first_name}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400">Médecin #{appointment.doctor_id}</span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <Link
                                                        href={route("secretariat.admissions.show", appointment.admission_id)}
                                                        className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                                                    >
                                                        <FileText className="h-3 w-3" />
                                                        #{appointment.admission_id}
                                                    </Link>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(appointment.status)}`}>
                                                        {getStatusIcon(appointment.status)}
                                                        {getStatusLabel(appointment.status)}
                                                    </span>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <Link
                                                            href={route("appointments.show", appointment.id)}
                                                            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:from-blue-700 hover:to-blue-600 hover:shadow"
                                                        >
                                                            Voir
                                                        </Link>
                                                        <Link
                                                            href={route("appointments.edit", appointment.id)}
                                                            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                                                        >
                                                            Modifier
                                                        </Link>
                                                        <button
                                                            onClick={() => {
                                                                if (confirm("Êtes-vous sûr de vouloir supprimer ce rendez-vous ?")) {
                                                                    router.delete(route("appointments.destroy", appointment.id));
                                                                }
                                                            }}
                                                            className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                                                            type="button"
                                                        >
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
                                                        <Calendar className="h-8 w-8 text-gray-400" />
                                                        <p>Aucun rendez-vous trouvé</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Pagination */}
                        {appointments.links && appointments.links.length > 3 && (
                            <div className="mt-4 flex items-center justify-between">
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Page {appointments.current_page ?? 1} sur {appointments.last_page ?? 1}
                                </p>
                                <div className="flex items-center gap-2">
                                    {appointments.prev_page_url ? (
                                        <Link
                                            href={appointments.prev_page_url}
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
                                    {appointments.next_page_url ? (
                                        <Link
                                            href={appointments.next_page_url}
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
                        )}
                    </article>
                </div>
            </div>
        </AppLayout>
    );
}
