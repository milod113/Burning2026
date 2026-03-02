import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar,
    User,
    Clock,
    FileText,
    MapPin,
    AlertCircle,
    Stethoscope,
    Hash,
    Phone,
    Mail,
    CheckCircle,
    XCircle,
    Clock as ClockIcon,
    Edit,
    Trash2,
    ArrowLeft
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
            return <ClockIcon className="h-4 w-4" />;
        case 'completed':
            return <CheckCircle className="h-4 w-4" />;
        case 'cancelled':
            return <XCircle className="h-4 w-4" />;
        case 'no_show':
            return <AlertCircle className="h-4 w-4" />;
        default:
            return <Calendar className="h-4 w-4" />;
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

export default function Show({ appointment }) {
    const handleDelete = () => {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce rendez-vous ?')) {
            router.delete(route('appointments.destroy', appointment.id));
        }
    };

    return (
        <AppLayout title={`Rendez-vous #${appointment.id}`}>
            <Head title={`Rendez-vous #${appointment.id}`} />

            <div className="py-6">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <section className="space-y-6">
                        {/* En-tête avec informations principales */}
                        <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/70">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">
                                        Rendez-vous
                                    </p>
                                    <h2 className="mt-2 font-display text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                        <Calendar className="h-6 w-6 text-blue-500" />
                                        Consultation #{appointment.id}
                                    </h2>
                                    <div className="mt-2 flex items-center gap-2">
                                        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(appointment.status)}`}>
                                            {getStatusIcon(appointment.status)}
                                            {getStatusLabel(appointment.status)}
                                        </span>
                                        <span className="text-sm text-slate-600 dark:text-slate-300">
                                            {formatDateTime(appointment.scheduled_at)}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href={route('appointments.index')}
                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Retour liste
                                    </Link>
                                    <Link
                                        href={route('appointments.edit', appointment.id)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                                    >
                                        <Edit className="h-4 w-4" />
                                        Modifier
                                    </Link>
                                    <button
                                        onClick={handleDelete}
                                        className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        Supprimer
                                    </button>
                                </div>
                            </div>

                            {/* Grille d'informations rapides */}
                            <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-4">
                                <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                                    <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        Durée
                                    </dt>
                                    <dd className="font-semibold">
                                        {appointment.duration_minutes ? `${appointment.duration_minutes} min` : '30 min (par défaut)'}
                                    </dd>
                                </div>
                                <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                                    <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                        <MapPin className="h-3 w-3" />
                                        Lieu
                                    </dt>
                                    <dd className="font-semibold">{appointment.location || 'Non spécifié'}</dd>
                                </div>
                                <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                                    <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                        <Stethoscope className="h-3 w-3" />
                                        Médecin
                                    </dt>
                                    <dd className="font-semibold">
                                        {appointment.doctor ? (
                                            <>Dr. {appointment.doctor.last_name} {appointment.doctor.first_name}</>
                                        ) : (
                                            'Non assigné'
                                        )}
                                    </dd>
                                </div>
                                <div className="rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800">
                                    <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                        <FileText className="h-3 w-3" />
                                        Admission
                                    </dt>
                                    <dd className="font-semibold">
                                        <Link
                                            href={route('secretariat.admissions.show', appointment.admission_id)}
                                            className="text-blue-600 hover:underline dark:text-blue-400"
                                        >
                                            #{appointment.admission_id}
                                        </Link>
                                    </dd>
                                </div>
                            </dl>
                        </article>

                        {/* Informations patient */}
                        {appointment.admission?.patient && (
                            <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/70">
                                <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
                                    <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
                                        <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">
                                        Patient concerné
                                    </h3>
                                </div>

                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <p className="text-sm text-slate-600 dark:text-slate-300">
                                            {appointment.admission.patient.first_name} {appointment.admission.patient.last_name}
                                        </p>
                                        <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                                            <span className="flex items-center gap-1">
                                                <Hash className="h-3 w-3" />
                                                IPP: {appointment.admission.patient.ipp}
                                            </span>
                                            {appointment.admission.patient.birth_date && (
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    Né(e) le: {new Date(appointment.admission.patient.birth_date).toLocaleDateString('fr-FR')}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <Link
                                        href={route('patients.show', appointment.admission.patient.id)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                    >
                                        Voir profil patient
                                    </Link>
                                </div>

                                {/* Informations admission */}
                                <div className="mt-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Admission en cours
                                    </p>
                                    <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
                                        <div>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">IEP</span>
                                            <p className="font-mono font-medium">{appointment.admission.visit_number}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Admis le</span>
                                            <p className="font-medium">{formatDateTime(appointment.admission.admitted_at)}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-slate-500 dark:text-slate-400">Statut</span>
                                            <p className="font-medium">{appointment.admission.status}</p>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        )}

                        {/* Motif et notes */}
                        <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/70">
                            <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
                                <div className="rounded-lg bg-amber-100 p-2 dark:bg-amber-900/30">
                                    <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">
                                    Détails du rendez-vous
                                </h3>
                            </div>

                            <div className="space-y-4">
                                {appointment.reason && (
                                    <div>
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                            <Stethoscope className="h-4 w-4 text-blue-500" />
                                            Motif
                                        </h4>
                                        <p className="mt-1 rounded-lg bg-slate-50 p-3 text-sm text-gray-600 dark:bg-slate-800 dark:text-gray-300">
                                            {appointment.reason}
                                        </p>
                                    </div>
                                )}

                                {appointment.notes && (
                                    <div>
                                        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                            <FileText className="h-4 w-4 text-purple-500" />
                                            Notes complémentaires
                                        </h4>
                                        <p className="mt-1 rounded-lg bg-slate-50 p-3 text-sm text-gray-600 dark:bg-slate-800 dark:text-gray-300 whitespace-pre-wrap">
                                            {appointment.notes}
                                        </p>
                                    </div>
                                )}

                                {!appointment.reason && !appointment.notes && (
                                    <p className="text-sm text-slate-500 dark:text-slate-400 italic">
                                        Aucune information supplémentaire fournie pour ce rendez-vous.
                                    </p>
                                )}
                            </div>
                        </article>

                        {/* Métadonnées */}
                        <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/70">
                            <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
                                <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                                    <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                </div>
                                <h3 className="font-display text-lg font-bold text-gray-900 dark:text-white">
                                    Informations système
                                </h3>
                            </div>

                            <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Créé le</dt>
                                    <dd className="font-medium">{formatDateTime(appointment.created_at)}</dd>
                                </div>
                                <div>
                                    <dt className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Modifié le</dt>
                                    <dd className="font-medium">{formatDateTime(appointment.updated_at)}</dd>
                                </div>
                            </dl>
                        </article>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
