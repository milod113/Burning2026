import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

/* ---------------- helpers ---------------- */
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

function calculateAge(birthDate) {
  if (!birthDate) return null;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

function yesNo(v) {
  if (v === null || v === undefined) return 'N/A';
  return v ? 'Oui' : 'Non';
}

function valueOrNA(v, suffix = '') {
  if (v === null || v === undefined || v === '') return 'N/A';
  return `${v}${suffix}`;
}

function humanizeKey(key) {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatAny(value) {
  if (value === true) return 'Oui';
  if (value === false) return 'Non';

  if (typeof value === 'string' && value.includes('T') && (value.includes('Z') || value.includes('+'))) {
    return formatDateTime(value);
  }

  return String(value);
}

function getStatusBadgeColor(status) {
  const colors = {
    'active': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 ring-1 ring-emerald-600/20',
    'discharged': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 ring-1 ring-blue-600/20',
    'transferred': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 ring-1 ring-amber-600/20',
    'deceased': 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 ring-1 ring-rose-600/20'
  };
  return colors[status?.toLowerCase()] || 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400 ring-1 ring-slate-600/20';
}

function getVitalStatus(value, type) {
  const ranges = {
    heart_rate: { low: 60, high: 100 },
    resp_rate: { low: 12, high: 20 },
    temperature: { low: 36.5, high: 37.5 },
    spo2: { low: 95, high: 100 },
    systolic_bp: { low: 90, high: 140 },
    diastolic_bp: { low: 60, high: 90 }
  };

  const range = ranges[type];
  if (!range || value === null || value === undefined) return 'normal';

  if (value < range.low) return 'low';
  if (value > range.high) return 'high';
  return 'normal';
}

/* ---------------- UI components ---------------- */
function Card({ title, actions, children, className = '', gradient = false }) {
  return (
    <article className={`
      rounded-2xl border border-slate-200 bg-white p-6 shadow-sm
      transition-all duration-200 hover:shadow-md
      dark:border-slate-700 dark:bg-slate-900
      ${gradient ? 'bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-900/90' : ''}
      ${className}
    `}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
          {title}
        </h2>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="mt-5">{children}</div>
    </article>
  );
}

function StatCard({ label, value, icon: Icon, trend, trendValue, color = 'blue' }) {
  const colors = {
    blue: 'from-blue-500/10 to-blue-600/5 text-blue-600 dark:text-blue-400',
    red: 'from-red-500/10 to-red-600/5 text-red-600 dark:text-red-400',
    amber: 'from-amber-500/10 to-amber-600/5 text-amber-600 dark:text-amber-400',
    emerald: 'from-emerald-500/10 to-emerald-600/5 text-emerald-600 dark:text-emerald-400'
  };

  return (
    <div className={`
      rounded-2xl bg-gradient-to-br ${colors[color]} p-6
      border border-slate-200 dark:border-slate-700
      backdrop-blur-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-lg
    `}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
        {Icon && <Icon className="h-5 w-5 opacity-60" />}
      </div>
      <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{value ?? 0}</p>
      {trend && (
        <p className={`mt-2 flex items-center gap-1 text-xs font-medium ${trend > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
          <span>{trend > 0 ? '↑' : '↓'}</span>
          {Math.abs(trendValue)}% vs hier
        </p>
      )}
    </div>
  );
}

function Field({ label, children, colSpan = 1, badge = false }) {
  return (
    <div className={`col-span-${colSpan} group`}>
      <div className="rounded-xl bg-slate-50 px-4 py-3 transition-all duration-200 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-800">
        <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
          {label}
        </dt>
        <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {badge ? (
            <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-medium shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
              {children}
            </span>
          ) : children}
        </dd>
      </div>
    </div>
  );
}

function KeyValueCard({ title, data, columns = 2, hideKeys = [] }) {
  if (!data) return null;

  const entries = Object.entries(data)
    .filter(([k]) => !hideKeys.includes(k))
    .filter(([_, v]) => v !== null && v !== undefined);

  if (entries.length === 0) return null;

  return (
    <Card title={title} gradient>
      <dl className={`grid grid-cols-1 gap-3 text-sm ${columns === 3 ? 'md:grid-cols-3' : columns === 4 ? 'md:grid-cols-4' : 'md:grid-cols-2'}`}>
        {entries.map(([key, value]) => (
          <div key={key} className="rounded-xl bg-slate-50/80 px-4 py-3 backdrop-blur-sm transition-all hover:bg-slate-100 dark:bg-slate-800/30 dark:hover:bg-slate-800/50">
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {humanizeKey(key)}
            </dt>
            <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
              {formatAny(value)}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function VitalSignsCard({ data }) {
  const vitals = [
    {
      label: 'Tension artérielle',
      value: data.systolic_bp && data.diastolic_bp ? `${data.systolic_bp}/${data.diastolic_bp}` : null,
      unit: 'mmHg',
      icon: '❤️',
      status: getVitalStatus(data.systolic_bp, 'systolic_bp')
    },
    {
      label: 'Fréquence cardiaque',
      value: data.heart_rate,
      unit: 'bpm',
      icon: '💓',
      status: getVitalStatus(data.heart_rate, 'heart_rate')
    },
    {
      label: 'Fréquence respiratoire',
      value: data.resp_rate,
      unit: '/min',
      icon: '🌬️',
      status: getVitalStatus(data.resp_rate, 'resp_rate')
    },
    {
      label: 'Température',
      value: data.temperature,
      unit: '°C',
      icon: '🌡️',
      status: getVitalStatus(data.temperature, 'temperature')
    },
    {
      label: 'SpO2',
      value: data.spo2,
      unit: '%',
      icon: '🫁',
      status: getVitalStatus(data.spo2, 'spo2')
    },
    {
      label: 'EVA',
      value: data.pain_eva,
      unit: '/10',
      icon: '😖',
      status: data.pain_eva > 5 ? 'high' : 'normal'
    }
  ];

  const validVitals = vitals.filter(v => v.value !== null && v.value !== undefined);

  const getStatusColor = (status) => {
    const colors = {
      low: 'border-amber-200 bg-amber-50 dark:bg-amber-900/20',
      high: 'border-rose-200 bg-rose-50 dark:bg-rose-900/20',
      normal: 'border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20'
    };
    return colors[status] || 'border-slate-200 bg-white dark:bg-slate-900';
  };

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      {validVitals.map((vital) => (
        <div
          key={vital.label}
          className={`
            rounded-2xl border-2 p-5 text-center
            transition-all duration-300 hover:scale-105 hover:shadow-xl
            ${getStatusColor(vital.status)}
          `}
        >
          <span className="text-3xl filter drop-shadow-lg">{vital.icon}</span>
          <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-400">{vital.label}</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
            {vital.value}
            <span className="ml-0.5 text-xs font-normal text-slate-500">{vital.unit}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

function BurnSeverityIndicator({ tbsa, inhalation, age }) {
  let severity = 'mineure';
  let colors = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';

  if (tbsa > 40 || inhalation || (tbsa > 20 && age > 65)) {
    severity = 'critique';
    colors = 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400';
  } else if (tbsa > 20 || (tbsa > 10 && age > 65)) {
    severity = 'modérée';
    colors = 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-slate-300">Sévérité:</span>
      <span className={`rounded-full px-4 py-1.5 text-sm font-semibold ${colors} ring-1 ring-current/20`}>
        {severity.toUpperCase()}
      </span>
    </div>
  );
}

/* ---------------- page ---------------- */
export default function Show({ hospitalisation, canManage = false, canSeePatient = false }) {
  const [activeTab, setActiveTab] = useState('overview');
  const patient = hospitalisation.patient;
  const lit = hospitalisation.lit;
  const age = patient?.birth_date ? calculateAge(patient.birth_date) : null;

  const headerActions = (
    <div className="flex flex-wrap gap-2">
      <Link
        href={route('hospitalisations.index')}
        className="inline-flex items-center rounded-xl border border-slate-300 bg-white/80 backdrop-blur-sm px-4 py-2.5 text-sm font-medium text-slate-700 transition-all hover:bg-white hover:shadow-lg hover:-translate-y-0.5 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Retour
      </Link>

      <Link
        href={route('modules.plan-traitement', { admission_id: hospitalisation.id })}
        className="inline-flex items-center rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-red-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5 hover:from-red-600 hover:to-rose-700"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Plan traitement
      </Link>

      <Link
        href={route('modules.anamnese-brulure', { admission_id: hospitalisation.id })}
        className="inline-flex items-center rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-amber-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5 hover:from-amber-600 hover:to-orange-700"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
        </svg>
        Anamnèse brûlure
      </Link>

      {canSeePatient && patient?.id && (
        <Link
          href={route('patients.show', patient.id)}
          className="inline-flex items-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-cyan-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5 hover:from-cyan-600 hover:to-blue-700"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          Fiche patient
        </Link>
      )}

      {canManage && (
        <Link
          href={route('hospitalisations.edit', hospitalisation.id)}
          className="inline-flex items-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-xl hover:-translate-y-0.5 hover:from-indigo-600 hover:to-purple-700"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Modifier
        </Link>
      )}
    </div>
  );

  return (
    <AppLayout title={`Hospitalisation ${hospitalisation.visit_number}`}>
      <Head title={`Hospitalisation ${hospitalisation.visit_number}`} />

      <div className="space-y-6 pb-8">
        {/* Hero Section with Gradient Background */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 shadow-2xl">
          <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:50px_50px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg shadow-red-500/30">
                <span className="text-3xl filter drop-shadow-lg">🏥</span>
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-bold text-white">
                    Hospitalisation #{hospitalisation.visit_number}
                  </h1>
                  <span className={`rounded-full px-4 py-1.5 text-sm font-semibold ${getStatusBadgeColor(hospitalisation.status)}`}>
                    {hospitalisation.status}
                  </span>
                </div>
                <p className="mt-1 text-slate-300">
                  Patient: {patient ? `${patient.first_name} ${patient.last_name}` : 'N/A'} • IPP: {patient?.ipp}
                </p>
              </div>
            </div>
            {headerActions}
          </div>

          {/* Quick Stats Row */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4">
              <p className="text-sm text-slate-300">Heure brûlure</p>
              <p className="text-lg font-semibold text-white">{formatDateTime(hospitalisation.burn_occurred_at)}</p>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4">
              <p className="text-sm text-slate-300">Admission</p>
              <p className="text-lg font-semibold text-white">{formatDateTime(hospitalisation.admitted_at)}</p>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur-sm p-4">
              <p className="text-sm text-slate-300">J+ brûlure</p>
              <p className="text-2xl font-bold text-white">{hospitalisation.days_since_burn ?? 0}</p>
            </div>
            <div className="rounded-xl bg-gradient-to-r from-red-500/20 to-rose-600/20 backdrop-blur-sm p-4">
              <p className="text-sm text-slate-300">Âge patient</p>
              <p className="text-2xl font-bold text-white">{age ? `${age} ans` : 'N/A'}</p>
            </div>
          </div>

          {/* Burn Severity Indicator */}
          {hospitalisation.tbsa_percentage && (
            <div className="mt-6 flex items-center justify-between rounded-xl bg-white/5 backdrop-blur-sm p-4">
              <BurnSeverityIndicator
                tbsa={hospitalisation.tbsa_percentage}
                inhalation={hospitalisation.inhalation_injury}
                age={age}
              />
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-300">TBSA:</span>
                <span className="text-2xl font-bold text-white">{hospitalisation.tbsa_percentage}%</span>
              </div>
            </div>
          )}
        </div>

        {/* Tabs Navigation */}
        <div className="border-b border-slate-200 dark:border-slate-700">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: 'Vue d\'ensemble', icon: '📊' },
              { id: 'observations', label: 'Observations', icon: '📝' },
              { id: 'vitals', label: 'Constantes', icon: '❤️' },
              { id: 'respiratory', label: 'Respiratoire', icon: '🫁' },
              { id: 'modules', label: 'Modules', icon: '📦' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  group relative flex items-center gap-2 border-b-2 px-1 py-4 text-sm font-medium transition-all
                  ${activeTab === tab.id
                    ? 'border-red-500 text-red-600 dark:border-red-400 dark:text-red-400'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                  }
                `}
              >
                <span className="text-lg">{tab.icon}</span>
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500 animate-pulse" />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <section className="space-y-6 animate-fadeIn">
          {activeTab === 'overview' && (
            <>
              {/* Statistics Cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Fluid logs"
                  value={hospitalisation.counts?.fluid_logs ?? 0}
                  icon={() => <span className="text-2xl">💧</span>}
                  color="blue"
                />
                <StatCard
                  label="Cartographie brûlures"
                  value={hospitalisation.counts?.burn_injuries ?? 0}
                  icon={() => <span className="text-2xl">🗺️</span>}
                  color="red"
                />
                <StatCard
                  label="Photos plaies"
                  value={hospitalisation.counts?.wound_photos ?? 0}
                  icon={() => <span className="text-2xl">📸</span>}
                  color="amber"
                />
                <StatCard
                  label="TBSA"
                  value={hospitalisation.tbsa_percentage ? `${hospitalisation.tbsa_percentage}%` : 0}
                  icon={() => <span className="text-2xl">📏</span>}
                  color="emerald"
                />
              </div>

              {/* Patient and Bed Info */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Informations patient" gradient>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg">
                      <span className="text-3xl">👤</span>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {patient ? `${patient.first_name} ${patient.last_name}` : 'N/A'}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">IPP: {patient?.ipp}</p>
                    </div>
                  </div>
                  <dl className="grid grid-cols-2 gap-3">
                    <Field label="IPP">{valueOrNA(patient?.ipp)}</Field>
                    <Field label="Âge">{age ? `${age} ans` : 'N/A'}</Field>
                    <Field label="Date naissance">{patient?.birth_date ? formatDate(patient.birth_date) : 'N/A'}</Field>
                    <Field label="Sexe">{valueOrNA(patient?.gender)}</Field>
                  </dl>
                </Card>

                <Card title="Lit & Salle" gradient>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                      <span className="text-3xl">🛏️</span>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {lit?.code || 'N/A'}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{lit?.salle?.name || 'N/A'}</p>
                    </div>
                  </div>
                  <dl className="grid grid-cols-2 gap-3">
                    <Field label="Lit">{valueOrNA(lit?.code)}</Field>
                    <Field label="Statut lit">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusBadgeColor(lit?.status)}`}>
                        {valueOrNA(lit?.status)}
                      </span>
                    </Field>
                    <Field label="Salle code">{valueOrNA(lit?.salle?.code)}</Field>
                    <Field label="Salle nom">{valueOrNA(lit?.salle?.name)}</Field>
                  </dl>
                </Card>
              </div>

              {/* General Info */}
              <Card title="Informations générales" gradient>
                <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <Field label="Poids">{valueOrNA(hospitalisation.weight_kg, ' kg')}</Field>
                  <Field label="Taille">{valueOrNA(hospitalisation.height_cm, ' cm')}</Field>
                  <Field label="IMC">
                    <div className="flex items-center gap-2">
                      {hospitalisation.weight_kg && hospitalisation.height_cm
                        ? (hospitalisation.weight_kg / Math.pow(hospitalisation.height_cm / 100, 2)).toFixed(1)
                        : 'N/A'}
                      {hospitalisation.weight_kg && hospitalisation.height_cm && (
                        <span className="text-xs text-slate-500">
                          ({hospitalisation.weight_kg}kg / {hospitalisation.height_cm}cm)
                        </span>
                      )}
                    </div>
                  </Field>
                  <Field label="Inhalation">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                      hospitalisation.inhalation_injury
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                    }`}>
                      {yesNo(hospitalisation.inhalation_injury)}
                    </span>
                  </Field>
                </dl>
              </Card>
            </>
          )}

          {activeTab === 'observations' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Total observations"
                  value={hospitalisation.counts?.observations_total ?? hospitalisation.observations?.length ?? 0}
                  icon={() => <span className="text-2xl">📝</span>}
                  color="blue"
                />
                <StatCard
                  label="Observations critiques"
                  value={hospitalisation.counts?.observations_critical ?? 0}
                  icon={() => <span className="text-2xl">🚨</span>}
                  color="red"
                />
              </div>

              <Card title="Répartition par catégorie" gradient>
                {hospitalisation.counts?.observations_by_category &&
                Object.keys(hospitalisation.counts.observations_by_category).length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(hospitalisation.counts.observations_by_category).map(([cat, n]) => (
                      <span
                        key={cat}
                        className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3 py-1 text-sm font-medium text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800/40 dark:text-slate-200 dark:ring-slate-700"
                      >
                        <span className="text-slate-500 dark:text-slate-400">{cat}</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-900 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700">
                          {n}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-300">Aucune donnée.</p>
                )}
              </Card>

              <Card title="Liste des observations" gradient>
                {hospitalisation.observations?.length > 0 ? (
                  <div className="space-y-3">
                    {hospitalisation.observations.map((o, idx) => (
                      <div
                        key={o.id ?? idx}
                        className={`rounded-2xl border p-4 transition-all ${
                          o.is_critical
                            ? 'border-rose-200 bg-rose-50/70 dark:border-rose-800 dark:bg-rose-900/20'
                            : 'border-slate-200 bg-white/60 dark:border-slate-700 dark:bg-slate-950/20'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {o.category ?? 'Observation'}
                            </span>
                            {o.is_critical && (
                              <span className="rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
                                Critique
                              </span>
                            )}
                          </div>

                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {o.observed_at ? formatDateTime(o.observed_at) : 'N/A'} • {o.user?.name ?? 'N/A'}
                          </div>
                        </div>

{String(o.category ?? '').toLowerCase() === 'evolution' ? (
  <div className="mt-3 grid gap-3 md:grid-cols-2">
    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/40">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Évaluation clinique</p>
      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
        {o.clinical_evaluation ?? '—'}
      </p>
    </div>

    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/40">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Paramètres vitaux</p>
      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
        {o.vitals ?? '—'}
      </p>
    </div>

    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/40 md:col-span-2">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Changements traitement</p>
      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
        {o.treatment_changes ?? '—'}
      </p>
    </div>

    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/40 md:col-span-2">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Commentaire médecin</p>
      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
        {o.doctor_comment ?? '—'}
      </p>
    </div>
  </div>
) : (
  <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
    {o.note ?? '—'}
  </p>
)}

                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-300">Aucune observation.</p>
                )}
              </Card>
            </div>
          )}

          {activeTab === 'vitals' && (
            <>
              <VitalSignsCard data={hospitalisation} />

              <Card title="Évaluation initiale" gradient>
                <dl className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                  <Field label="Glasgow" badge>
                    {valueOrNA(hospitalisation.glasgow_score)}
                  </Field>
                  <Field label="État général" badge>
                    {valueOrNA(hospitalisation.general_state)}
                  </Field>
                  <Field label="État psycho" badge>
                    {valueOrNA(hospitalisation.psychological_state)}
                  </Field>
                  <Field label="Douleur EVA" badge>
                    {valueOrNA(hospitalisation.pain_eva, '/10')}
                  </Field>
                </dl>
              </Card>
            </>
          )}

          {activeTab === 'respiratory' && (
            <Card title="Évaluation respiratoire" gradient>
              <div className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      Signes cliniques
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="Brûlure VAS">{yesNo(hospitalisation.airway_burn_signs)}</Field>
                      <Field label="Suie nez/bouche">{yesNo(hospitalisation.soot_in_nostrils_or_mouth)}</Field>
                      <Field label="Dysphonie">{yesNo(hospitalisation.hoarseness_or_dysphonia)}</Field>
                      <Field label="Dyspnée">{yesNo(hospitalisation.dyspnea)}</Field>
                      <Field label="Expectorations">{yesNo(hospitalisation.sooty_sputum_or_hemoptysis)}</Field>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                      Oxygénothérapie
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <Field label="O2 nécessaire">{yesNo(hospitalisation.oxygen_therapy_needed)}</Field>
                      <Field label="Débit O2">{valueOrNA(hospitalisation.oxygen_flow_lpm, ' L/min')}</Field>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-purple-500" />
                    Gaz du sang
                  </h3>
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <Field label="pH">{valueOrNA(hospitalisation.abg_ph)}</Field>
                    <Field label="pCO2">{valueOrNA(hospitalisation.abg_pco2, ' mmHg')}</Field>
                    <Field label="pO2">{valueOrNA(hospitalisation.abg_po2, ' mmHg')}</Field>
                    <Field label="HCO3">{valueOrNA(hospitalisation.abg_hco3, ' mmol/L')}</Field>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-slate-500" />
                    Résultat radio thorax
                  </h3>
                  <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
                    <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">
                      {valueOrNA(hospitalisation.chest_xray_results)}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'modules' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <KeyValueCard
                title="Plan de traitement"
                data={hospitalisation.treatment_plan}
                columns={2}
                hideKeys={['id', 'admission_id', 'created_at', 'updated_at']}
              />

              <KeyValueCard
                title="Anamnèse brûlure"
                data={hospitalisation.burn_anamnese}
                columns={2}
                hideKeys={['id', 'admission_id', 'created_at', 'updated_at']}
              />

              {hospitalisation.initial_assessment && (
                <KeyValueCard
                  title="Initial Assessment"
                  data={hospitalisation.initial_assessment}
                  columns={2}
                  hideKeys={['id', 'admission_id', 'created_at', 'updated_at']}
                />
              )}
            </div>
          )}
        </section>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .bg-grid-white {
          background-image: linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
        }
      `}</style>
    </AppLayout>
  );
}
