import React from "react";
import { Link } from "@inertiajs/react";
import {
  Calendar,
  User,
  Clock,
  FileText,
  MapPin,
  Stethoscope,
  Hash,
  Users,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
} from "lucide-react";
import InputError from "@/Components/InputError";

// Fonction pour obtenir le libellé du statut
const getStatusLabel = (status) => {
  const labels = {
    scheduled: "Planifié",
    completed: "Effectué",
    cancelled: "Annulé",
    no_show: "Absent",
  };
  return labels[status] || status;
};

// Fonction pour obtenir l'icône du statut
const getStatusIcon = (status) => {
  switch (status) {
    case "scheduled":
      return <ClockIcon className="h-4 w-4" />;
    case "completed":
      return <CheckCircle className="h-4 w-4" />;
    case "cancelled":
      return <XCircle className="h-4 w-4" />;
    case "no_show":
      return <AlertCircle className="h-4 w-4" />;
    default:
      return <Calendar className="h-4 w-4" />;
  }
};

export default function AppointmentForm({
  form,
  admissions,
  doctors,
  statuses,
  submitLabel = "Créer",
  isEdit = false,
  currentAppointment = null,
}) {
  // ✅ garde-fou (sans changer UI)
  if (!form || !form.data || !form.setData) {
    return null;
  }

  const safeAdmissions = Array.isArray(admissions) ? admissions : [];
  const safeDoctors = Array.isArray(doctors) ? doctors : [];
  const safeStatuses = Array.isArray(statuses)
    ? statuses
    : ["scheduled", "completed", "cancelled", "no_show"];

  return (
    <div className="space-y-6">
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
              {isEdit
                ? "Admission associée à ce rendez-vous"
                : "Sélectionnez l'admission du patient"}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {isEdit && currentAppointment?.admission ? (
            <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-500 p-2">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {currentAppointment.admission.patient?.first_name}{" "}
                    {currentAppointment.admission.patient?.last_name}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-600 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Hash className="h-3 w-3" />
                      IPP: {currentAppointment.admission.patient?.ipp ?? "-"}
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      IEP: {currentAppointment.admission.visit_number ?? "-"}
                    </span>
                  </div>

                  <input type="hidden" value={form.data.admission_id ?? ""} readOnly />
                </div>

                {currentAppointment.admission.patient?.id ? (
                  <Link
                    href={`/patients/${currentAppointment.admission.patient.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 shadow-sm transition hover:bg-blue-50 dark:bg-gray-800 dark:text-blue-400 dark:hover:bg-gray-700"
                  >
                    Voir profil
                  </Link>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                Admission <span className="text-red-500">*</span>
              </label>
              <select
                value={form.data.admission_id ?? ""}
                onChange={(e) => form.setData("admission_id", e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                required
              >
                <option value="">Sélectionnez une admission</option>
                {safeAdmissions.map((admission) => (
                  <option key={admission.id} value={admission.id}>
                    #{admission.visit_number} - {admission.patient?.first_name}{" "}
                    {admission.patient?.last_name}
                    {admission.patient?.ipp ? ` (IPP: ${admission.patient.ipp})` : ""}
                  </option>
                ))}
              </select>
              <InputError message={form.errors?.admission_id} />
              <p className="text-xs text-gray-500">
                Sélectionnez l'admission du patient concerné
              </p>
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
              {isEdit
                ? "Modifiez la planification du rendez-vous"
                : "Planification du rendez-vous"}
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
              Médecin <span className="text-red-500">*</span>
            </label>
            <select
              value={form.data.doctor_id ?? ""}
              onChange={(e) => form.setData("doctor_id", e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
            >
              <option value="">Sélectionnez un médecin</option>
              {safeDoctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.name}
                </option>
              ))}
            </select>
            <InputError message={form.errors?.doctor_id} />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
              Statut
            </label>
            <div className="relative">
              <select
                value={form.data.status ?? "scheduled"}
                onChange={(e) => form.setData("status", e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white appearance-none"
              >
                {safeStatuses.map((status) => (
                  <option key={status} value={status}>
                    {getStatusLabel(status)}
                  </option>
                ))}
              </select>
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                {getStatusIcon(form.data.status ?? "scheduled")}
              </div>
            </div>
            <InputError message={form.errors?.status} />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
              Date et heure <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="datetime-local"
                value={form.data.scheduled_at ?? ""}
                onChange={(e) => form.setData("scheduled_at", e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                required
              />
              <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
            <InputError message={form.errors?.scheduled_at} />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
              Durée (minutes)
            </label>
            <div className="relative">
              <input
                type="number"
                value={form.data.duration_minutes ?? ""}
                onChange={(e) => form.setData("duration_minutes", e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                placeholder="30"
                min="1"
              />
              <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
            <InputError message={form.errors?.duration_minutes} />
            <p className="text-xs text-gray-500">
              Laissez vide pour la durée par défaut
            </p>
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
                value={form.data.location ?? ""}
                onChange={(e) => form.setData("location", e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 pl-10 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                placeholder="Ex: Salle de consultation 3, Bloc opératoire 2..."
              />
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
            <InputError message={form.errors?.location} />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <Stethoscope className="h-4 w-4 text-blue-500" />
              Motif du rendez-vous
            </label>
            <textarea
              value={form.data.reason ?? ""}
              onChange={(e) => form.setData("reason", e.target.value)}
              rows="3"
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Ex: Consultation de suivi, Pansement, Évaluation brûlure..."
            />
            <InputError message={form.errors?.reason} />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <FileText className="h-4 w-4 text-purple-500" />
              Notes complémentaires
            </label>
            <textarea
              value={form.data.notes ?? ""}
              onChange={(e) => form.setData("notes", e.target.value)}
              rows="3"
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-sm transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Informations supplémentaires pour le médecin..."
            />
            <InputError message={form.errors?.notes} />
          </div>
        </div>
      </div>
    </div>
  );
}
