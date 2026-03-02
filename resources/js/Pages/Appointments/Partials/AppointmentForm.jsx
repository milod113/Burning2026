import React from "react";

export default function AppointmentForm({ form, admissions, doctors, statuses, submitLabel }) {
  const { data, setData, errors, processing } = form;

  return (
    <div className="bg-white rounded shadow p-4 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Admission */}
        <div>
          <label className="text-sm">Admission</label>
          <select
            className="w-full border rounded px-3 py-2"
            value={data.admission_id ?? ""}
            onChange={(e) => setData("admission_id", e.target.value)}
          >
            <option value="">Select admission</option>
            {admissions?.map((ad) => (
              <option key={ad.id} value={ad.id}>
                #{ad.id} — {ad.patient ? `${ad.patient.first_name ?? ""} ${ad.patient.last_name ?? ""}` : "Patient"}
                {ad.visit_number ? ` (Visit ${ad.visit_number})` : ""}
              </option>
            ))}
          </select>
          {errors.admission_id && <div className="text-red-600 text-sm mt-1">{errors.admission_id}</div>}
        </div>

        {/* Doctor */}
        <div>
          <label className="text-sm">Doctor</label>
          <select
            className="w-full border rounded px-3 py-2"
            value={data.doctor_id ?? ""}
            onChange={(e) => setData("doctor_id", e.target.value)}
          >
            <option value="">Select doctor</option>
            {doctors?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          {errors.doctor_id && <div className="text-red-600 text-sm mt-1">{errors.doctor_id}</div>}
        </div>

        {/* Scheduled at */}
        <div>
          <label className="text-sm">Scheduled at</label>
          <input
            type="datetime-local"
            className="w-full border rounded px-3 py-2"
            value={data.scheduled_at ?? ""}
            onChange={(e) => setData("scheduled_at", e.target.value)}
          />
          {errors.scheduled_at && <div className="text-red-600 text-sm mt-1">{errors.scheduled_at}</div>}
        </div>

        {/* Duration */}
        <div>
          <label className="text-sm">Duration (minutes)</label>
          <input
            type="number"
            min="5"
            max="480"
            className="w-full border rounded px-3 py-2"
            value={data.duration_minutes ?? ""}
            onChange={(e) => setData("duration_minutes", e.target.value)}
            placeholder="e.g. 30"
          />
          {errors.duration_minutes && <div className="text-red-600 text-sm mt-1">{errors.duration_minutes}</div>}
        </div>

        {/* Status */}
        <div>
          <label className="text-sm">Status</label>
          <select
            className="w-full border rounded px-3 py-2"
            value={data.status ?? "scheduled"}
            onChange={(e) => setData("status", e.target.value)}
          >
            {statuses?.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {errors.status && <div className="text-red-600 text-sm mt-1">{errors.status}</div>}
        </div>

        {/* Location */}
        <div>
          <label className="text-sm">Location</label>
          <input
            className="w-full border rounded px-3 py-2"
            value={data.location ?? ""}
            onChange={(e) => setData("location", e.target.value)}
            placeholder="Room / Service"
          />
          {errors.location && <div className="text-red-600 text-sm mt-1">{errors.location}</div>}
        </div>
      </div>

      {/* Reason */}
      <div>
        <label className="text-sm">Reason</label>
        <input
          className="w-full border rounded px-3 py-2"
          value={data.reason ?? ""}
          onChange={(e) => setData("reason", e.target.value)}
          placeholder="Motif"
        />
        {errors.reason && <div className="text-red-600 text-sm mt-1">{errors.reason}</div>}
      </div>

      {/* Notes */}
      <div>
        <label className="text-sm">Notes</label>
        <textarea
          className="w-full border rounded px-3 py-2"
          rows="4"
          value={data.notes ?? ""}
          onChange={(e) => setData("notes", e.target.value)}
          placeholder="Notes..."
        />
        {errors.notes && <div className="text-red-600 text-sm mt-1">{errors.notes}</div>}
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={processing}
          className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
