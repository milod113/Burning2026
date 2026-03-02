import AppLayout from '@/Layouts/AppLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';

/* ---------------- helpers ---------------- */
function toQuery(data) {
  return Object.entries(data).reduce((carry, [key, value]) => {
    if (value !== null && value !== undefined && value !== '') carry[key] = value;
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

function formatDate(value) {
  if (!value) return 'N/A';
  return new Date(value).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function categoryLabel(value) {
  const labels = {
    'medicale': 'Médicale',
    'infirmiere': 'Infirmière',
    'chirurgicale': 'Chirurgicale',
    'transmission': 'Transmission',
    'evolution': "Note d'évolution"
  };
  return labels[value] || value;
}

function categoryColor(value) {
  const colors = {
    'medicale': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 ring-1 ring-blue-600/20',
    'infirmiere': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 ring-1 ring-emerald-600/20',
    'chirurgicale': 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400 ring-1 ring-purple-600/20',
    'transmission': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 ring-1 ring-amber-600/20',
    'evolution': 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 ring-1 ring-rose-600/20'
  };
  return colors[value] || 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200';
}

function buildEvolutionNote({ clinical_evaluation, vitals, treatment_changes, doctor_comment }) {
  const parts = [
    `📋 Évaluation clinique:\n${clinical_evaluation || '—'}`,
    `❤️ Paramètres vitaux:\n${vitals || '—'}`,
    `💊 Changements traitement:\n${treatment_changes || '—'}`,
    `👨‍⚕️ Commentaire médecin:\n${doctor_comment || '—'}`,
  ];
  return parts.join('\n\n');
}

function isEvolutionCategory(cat) {
  return cat === 'evolution';
}

function getStatusColor(status) {
  const colors = {
    'active': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    'discharged': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    'transferred': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    'deceased': 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
  };
  return colors[status?.toLowerCase()] || 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200';
}

/* ---------------- UI Components ---------------- */
function StatCard({ icon, label, value, color = 'blue' }) {
  const colors = {
    blue: 'from-blue-500/10 to-blue-600/5 text-blue-600 dark:text-blue-400',
    red: 'from-red-500/10 to-red-600/5 text-red-600 dark:text-red-400',
    amber: 'from-amber-500/10 to-amber-600/5 text-amber-600 dark:text-amber-400',
    emerald: 'from-emerald-500/10 to-emerald-600/5 text-emerald-600 dark:text-emerald-400'
  };

  return (
    <div className={`
      rounded-2xl bg-gradient-to-br ${colors[color]} p-5
      border border-slate-200 dark:border-slate-700
      backdrop-blur-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-lg
    `}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
    </div>
  );
}

function FilterBadge({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`
        rounded-full px-3 py-1.5 text-xs font-medium transition-all
        ${active
          ? 'bg-red-600 text-white shadow-md shadow-red-600/25'
          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
        }
      `}
    >
      {children}
    </button>
  );
}

function AdmissionCard({ admission, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full border-b border-slate-200 p-4 text-left transition-all
        hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50
        ${isSelected
          ? 'bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/30'
          : 'bg-white dark:bg-slate-900'
        }
      `}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            {admission.patient?.full_name}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {admission.patient?.ipp} • {admission.visit_number}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(admission.status)}`}>
          {admission.status}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs dark:bg-slate-800">
          <span className="text-slate-600 dark:text-slate-400">📝</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">{admission.observations_count}</span>
        </div>

        {admission.critical_count > 0 && (
          <div className="flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1.5 text-xs dark:bg-rose-900/30">
            <span className="text-rose-600 dark:text-rose-400">🚨</span>
            <span className="font-medium text-rose-700 dark:text-rose-300">{admission.critical_count}</span>
          </div>
        )}

        {admission.tbsa_percentage && (
          <div className="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs dark:bg-amber-900/30">
            <span className="text-amber-600 dark:text-amber-400">🔥</span>
            <span className="font-medium text-amber-700 dark:text-amber-300">{admission.tbsa_percentage}%</span>
          </div>
        )}
      </div>

      {admission.days_since_burn > 0 && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          J+{admission.days_since_burn} post-brûlure
        </p>
      )}
    </button>
  );
}

function ObservationCard({ observation }) {
  const isEvo = isEvolutionCategory(observation.category);
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`
      rounded-xl border p-4 transition-all hover:shadow-md
      ${observation.is_critical
        ? 'border-rose-200 bg-rose-50/50 dark:border-rose-800 dark:bg-rose-950/20'
        : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900/50'
      }
    `}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${categoryColor(observation.category)}`}>
            {categoryLabel(observation.category)}
          </span>
          {observation.is_critical && (
            <span className="flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
              <span>🚨</span> Critique
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <span>👤</span> {observation.author?.name ?? 'N/A'}
          </span>
          <span className="flex items-center gap-1">
            <span>🕐</span> {formatDateTime(observation.observed_at)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="mt-3">
        {isEvo ? (
          <div className="space-y-3">
            {!expanded ? (
              <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                {observation.clinical_evaluation || observation.vitals || '—'}
              </p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-lg bg-white/60 p-3 dark:bg-slate-800/40">
                  <p className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">📋 Clinique</p>
                  <p className="text-sm">{observation.clinical_evaluation || '—'}</p>
                </div>
                <div className="rounded-lg bg-white/60 p-3 dark:bg-slate-800/40">
                  <p className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">❤️ Vitaux</p>
                  <p className="text-sm">{observation.vitals || '—'}</p>
                </div>
                <div className="rounded-lg bg-white/60 p-3 dark:bg-slate-800/40">
                  <p className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">💊 Traitement</p>
                  <p className="text-sm">{observation.treatment_changes || '—'}</p>
                </div>
                <div className="rounded-lg bg-white/60 p-3 dark:bg-slate-800/40">
                  <p className="mb-1 text-xs font-semibold text-slate-500 dark:text-slate-400">👨‍⚕️ Commentaire</p>
                  <p className="text-sm">{observation.doctor_comment || '—'}</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className={`text-sm text-slate-700 dark:text-slate-200 ${!expanded ? 'line-clamp-3' : ''}`}>
            {observation.note}
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
        >
          {expanded ? 'Voir moins ↑' : 'Voir plus ↓'}
        </button>

        {observation.attachments_count > 0 && (
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <span>📎</span> {observation.attachments_count} pièce(s) jointe(s)
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------------- page ---------------- */
export default function Index({
  admissions = { data: [] },
  filters = {},
  statusOptions = [],
  categoryOptions = [],
  selectedAdmission = null,
}) {
  const rows = Array.isArray(admissions?.data) ? admissions.data : [];
  const selectedId = selectedAdmission?.id ?? null;
  const [showFilters, setShowFilters] = useState(false);

  const filterForm = useForm({
    search: filters.search ?? '',
    status: filters.status ?? '',
    category: filters.category ?? '',
    critical: filters.critical ?? '',
  });

  const createForm = useForm({
    category: categoryOptions[0] ?? 'medicale',
    observed_at: new Date().toISOString().slice(0, 16),
    is_critical: false,
    note: '',
    clinical_evaluation: '',
    vitals: '',
    treatment_changes: '',
    doctor_comment: '',
  });

  // Reset form when selected admission changes
  useEffect(() => {
    if (selectedAdmission) {
      createForm.reset();
      createForm.setData({
        category: categoryOptions[0] ?? 'medicale',
        observed_at: new Date().toISOString().slice(0, 16),
        is_critical: false,
        note: '',
        clinical_evaluation: '',
        vitals: '',
        treatment_changes: '',
        doctor_comment: '',
      });
    }
  }, [selectedId]);

  const submitFilters = (event) => {
    event.preventDefault();
    router.get(
      route('modules.observations'),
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
    filterForm.setData({
      search: '',
      status: '',
      category: '',
      critical: '',
    });

    router.get(route('modules.observations'), {}, {
      preserveState: true,
      preserveScroll: true,
      replace: true,
    });
  };

  const selectAdmission = (id) => {
    router.get(
      route('modules.observations'),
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

  const submitObservation = (event) => {
    event.preventDefault();
    if (!selectedId) return;

    if (isEvolutionCategory(createForm.data.category)) {
      const autoNote = buildEvolutionNote(createForm.data);
      createForm.setData('note', autoNote);
    }

    createForm.post(route('modules.observations.store', selectedId), {
      preserveScroll: true,
      onSuccess: () => {
        createForm.reset();
        createForm.setData({
          category: categoryOptions[0] ?? 'medicale',
          observed_at: new Date().toISOString().slice(0, 16),
          is_critical: false,
          note: '',
          clinical_evaluation: '',
          vitals: '',
          treatment_changes: '',
          doctor_comment: '',
        });
      },
    });
  };

  const onCategoryChange = (value) => {
    createForm.setData('category', value);

    if (!isEvolutionCategory(value)) {
      createForm.setData('clinical_evaluation', '');
      createForm.setData('vitals', '');
      createForm.setData('treatment_changes', '');
      createForm.setData('doctor_comment', '');
    } else {
      createForm.setData('note', '');
    }
  };

  // Calculate stats
  const totalObservations = selectedAdmission?.observations?.length ?? 0;
  const criticalCount = selectedAdmission?.observations?.filter(o => o.is_critical).length ?? 0;
  const evolutionCount = selectedAdmission?.observations?.filter(o => isEvolutionCategory(o.category)).length ?? 0;

  return (
    <AppLayout title="Observations cliniques">
      <Head title="Observations cliniques" />

      <div className="space-y-6 pb-8">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 shadow-2xl">
          <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:50px_50px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

          <div className="relative">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/30">
                <span className="text-3xl filter drop-shadow-lg">📋</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Observations cliniques</h1>
                <p className="mt-1 text-slate-300">
                  Journal médical et infirmier lié aux hospitalisations actives
                </p>
              </div>
            </div>

            {/* Quick Stats */}
            {selectedAdmission && (
              <div className="mt-6 grid gap-4 sm:grid-cols-4">
                <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4">
                  <p className="text-sm text-slate-300">Total observations</p>
                  <p className="text-2xl font-bold text-white">{totalObservations}</p>
                </div>
                <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4">
                  <p className="text-sm text-slate-300">Critiques</p>
                  <p className="text-2xl font-bold text-rose-400">{criticalCount}</p>
                </div>
                <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4">
                  <p className="text-sm text-slate-300">Notes d'évolution</p>
                  <p className="text-2xl font-bold text-amber-400">{evolutionCount}</p>
                </div>
                <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4">
                  <p className="text-sm text-slate-300">Dernière observation</p>
                  <p className="text-lg font-semibold text-white">
                    {selectedAdmission.observations?.[0]?.observed_at
                      ? formatDate(selectedAdmission.observations[0].observed_at)
                      : 'N/A'
                    }
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              <span className="text-lg">🔍</span>
              Filtres de recherche
              <svg
                className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            <div className="flex gap-2">
              <FilterBadge active={filterForm.data.critical === '1'} onClick={() => {
                filterForm.setData('critical', filterForm.data.critical === '1' ? '' : '1');
                submitFilters(new Event('submit'));
              }}>
                🚨 Critiques
              </FilterBadge>
              <FilterBadge active={filterForm.data.category === 'evolution'} onClick={() => {
                filterForm.setData('category', filterForm.data.category === 'evolution' ? '' : 'evolution');
                submitFilters(new Event('submit'));
              }}>
                📋 Évolutions
              </FilterBadge>
            </div>
          </div>

          {showFilters && (
            <form onSubmit={submitFilters} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="relative">
                  <input
                    type="text"
                    value={filterForm.data.search}
                    onChange={(event) => filterForm.setData('search', event.target.value)}
                    placeholder="Rechercher (IPP, nom, IEP...)"
                    className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 pl-10 text-sm backdrop-blur-sm placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                  />
                  <span className="absolute left-3 top-3 text-slate-400">🔍</span>
                </div>

                <select
                  value={filterForm.data.status}
                  onChange={(event) => filterForm.setData('status', event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                >
                  <option value="">Tous les statuts</option>
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>

                <select
                  value={filterForm.data.category}
                  onChange={(event) => filterForm.setData('category', event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                >
                  <option value="">Toutes les catégories</option>
                  {categoryOptions.map((option) => (
                    <option key={option} value={option}>
                      {categoryLabel(option)}
                    </option>
                  ))}
                </select>

                <select
                  value={filterForm.data.critical}
                  onChange={(event) => filterForm.setData('critical', event.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                >
                  <option value="">Toutes les observations</option>
                  <option value="1">Critiques uniquement</option>
                  <option value="0">Non critiques uniquement</option>
                </select>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 hover:shadow dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Réinitialiser
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-red-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5 hover:from-red-600 hover:to-rose-700"
                >
                  Appliquer les filtres
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Main Content */}
        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          {/* Admissions List */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900 overflow-hidden">
            <div className="bg-gradient-to-r from-slate-50 to-white p-4 border-b border-slate-200 dark:from-slate-800 dark:to-slate-900 dark:border-slate-700">
              <h2 className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                Hospitalisations ({rows.length})
              </h2>
            </div>

            <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-700">
              {rows.map((row) => (
                <AdmissionCard
                  key={row.id}
                  admission={row}
                  isSelected={selectedId === row.id}
                  onClick={() => selectAdmission(row.id)}
                />
              ))}

              {rows.length === 0 && (
                <div className="p-8 text-center">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Aucune hospitalisation trouvée
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel */}
          <div className="space-y-6">
            {selectedAdmission ? (
              <>
                {/* Selected Admission Header */}
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 shadow-lg dark:border-slate-700 dark:from-slate-900 dark:to-slate-900/90">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-red-600 dark:text-red-400 font-semibold">
                        Hospitalisation sélectionnée
                      </p>
                      <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
                        {selectedAdmission.patient?.full_name}
                      </h2>
                      <div className="mt-2 flex flex-wrap gap-3">
                        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium dark:bg-slate-800">
                          IPP: {selectedAdmission.patient?.ipp}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium dark:bg-slate-800">
                          IEP: {selectedAdmission.visit_number}
                        </span>
                        <span className={`rounded-full px-3 py-1.5 text-xs font-medium ${getStatusColor(selectedAdmission.status)}`}>
                          {selectedAdmission.status}
                        </span>
                      </div>
                    </div>

                    {selectedAdmission.tbsa_percentage && (
                      <div className="text-right">
                        <p className="text-sm text-slate-500 dark:text-slate-400">TBSA</p>
                        <p className="text-3xl font-bold text-red-600 dark:text-red-400">
                          {selectedAdmission.tbsa_percentage}%
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Create Observation Form */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Nouvelle observation
                  </h3>

                  <form onSubmit={submitObservation} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                          Catégorie
                        </label>
                        <select
                          value={createForm.data.category}
                          onChange={(event) => onCategoryChange(event.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                          required
                        >
                          {categoryOptions.map((option) => (
                            <option key={option} value={option}>
                              {categoryLabel(option)}
                            </option>
                          ))}
                        </select>
                        {createForm.errors.category && (
                          <p className="mt-1 text-xs text-red-600">{createForm.errors.category}</p>
                        )}
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                          Date et heure
                        </label>
                        <input
                          type="datetime-local"
                          value={toDateTimeLocal(createForm.data.observed_at)}
                          onChange={(event) => createForm.setData('observed_at', event.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                          required
                        />
                        {createForm.errors.observed_at && (
                          <p className="mt-1 text-xs text-red-600">{createForm.errors.observed_at}</p>
                        )}
                      </div>
                    </div>

                    <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                      <input
                        type="checkbox"
                        checked={createForm.data.is_critical}
                        onChange={(event) => createForm.setData('is_critical', event.target.checked)}
                        className="h-5 w-5 rounded border-slate-300 text-red-600 focus:ring-red-500 dark:border-slate-600"
                      />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Observation critique (alerte en temps réel)
                      </span>
                    </label>

                    {isEvolutionCategory(createForm.data.category) ? (
                      <div className="space-y-4">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                            📋 Évaluation clinique
                          </label>
                          <textarea
                            value={createForm.data.clinical_evaluation}
                            onChange={(event) => createForm.setData('clinical_evaluation', event.target.value)}
                            rows={3}
                            className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                            placeholder="Cicatrisation, état général, signes d'infection, douleur..."
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                            ❤️ Paramètres vitaux
                          </label>
                          <textarea
                            value={createForm.data.vitals}
                            onChange={(event) => createForm.setData('vitals', event.target.value)}
                            rows={2}
                            className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                            placeholder="TA, FC, FR, T°, SpO2, diurèse..."
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                            💊 Changements traitement
                          </label>
                          <textarea
                            value={createForm.data.treatment_changes}
                            onChange={(event) => createForm.setData('treatment_changes', event.target.value)}
                            rows={2}
                            className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                            placeholder="Modifications posologie, nouveaux médicaments..."
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                            👨‍⚕️ Commentaire médecin
                          </label>
                          <textarea
                            value={createForm.data.doctor_comment}
                            onChange={(event) => createForm.setData('doctor_comment', event.target.value)}
                            rows={2}
                            className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                            placeholder="Analyse, recommandations..."
                          />
                        </div>

                        {/* Preview */}
                        <div className="rounded-xl bg-gradient-to-br from-slate-50 to-white p-4 dark:from-slate-800 dark:to-slate-900">
                          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Aperçu
                          </p>
                          <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">
                            {buildEvolutionNote(createForm.data)}
                          </pre>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                          Observation
                        </label>
                        <textarea
                          value={createForm.data.note}
                          onChange={(event) => createForm.setData('note', event.target.value)}
                          rows={4}
                          className="w-full rounded-xl border border-slate-300 bg-white/50 px-4 py-3 text-sm backdrop-blur-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                          placeholder="Saisir l'observation clinique..."
                          required
                        />
                        {createForm.errors.note && (
                          <p className="mt-1 text-xs text-red-600">{createForm.errors.note}</p>
                        )}
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={createForm.processing}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-red-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5 hover:from-red-600 hover:to-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {createForm.processing ? (
                          <>
                            <span className="animate-spin">⏳</span>
                            Enregistrement...
                          </>
                        ) : (
                          <>
                            <span>💾</span>
                            Enregistrer l'observation
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Observations List */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    Historique des observations ({selectedAdmission.observations.length})
                  </h3>

                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {selectedAdmission.observations.map((observation) => (
                      <ObservationCard key={observation.id} observation={observation} />
                    ))}

                    {selectedAdmission.observations.length === 0 && (
                      <div className="rounded-xl bg-slate-50 p-8 text-center dark:bg-slate-800">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Aucune observation enregistrée pour cette hospitalisation
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-lg dark:border-slate-700 dark:bg-slate-900">
                <div className="mx-auto mb-4 h-20 w-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center dark:from-slate-800 dark:to-slate-700">
                  <span className="text-4xl">📋</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Aucune hospitalisation sélectionnée
                </h3>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  Sélectionnez une hospitalisation dans la liste de gauche pour voir et ajouter des observations
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .bg-grid-white {
          background-image: linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </AppLayout>
  );
}
