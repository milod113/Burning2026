import { useEffect, useMemo, useState } from 'react';
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import CriticalAlertToast from '../../Components/CriticalAlertToast';
import AppLayout from '../../Layouts/AppLayout';
import {
    Activity,
    Users,
    AlertCircle,
    CheckCircle,
    Timer,
    TrendingUp,
Droplets as Kidney,
    User,
    Calendar,
    ChevronDown,
    Info
} from 'lucide-react';

function formatDuration(ms) {
    const totalSeconds = Math.max(Math.floor(ms / 1000), 0);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export default function Reanimation({ patients = [], server_now }) {
    const [selectedAdmissionId, setSelectedAdmissionId] = useState(patients[0]?.id ?? null);
    const [now, setNow] = useState(server_now ? new Date(server_now) : new Date());
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        if (!selectedAdmissionId && patients[0]) {
            setSelectedAdmissionId(patients[0].id);
        }
    }, [patients, selectedAdmissionId]);

    useEffect(() => {
        const interval = window.setInterval(() => setNow(new Date()), 1000);
        return () => window.clearInterval(interval);
    }, []);

    useEffect(() => {
        if (!window.Echo) {
            return undefined;
        }

        const channel = window.Echo.channel('critical-vital-signs');
        const listener = (event) => {
            const alertAudio = new Audio('/alert.mp3');
            alertAudio.play().catch(() => null);

            setAlerts((previous) => [
                {
                    id: `${Date.now()}-${Math.random()}`,
                    message: event.message ?? 'Signe vital critique',
                    occurredAt: new Date(event.occurred_at ?? Date.now()).toLocaleString('fr-FR'),
                },
                ...previous,
            ]);
        };

        channel.listen('.CriticalVitalSign', listener);

        return () => {
            channel.stopListening('.CriticalVitalSign');
        };
    }, []);

    const selectedPatient = useMemo(
        () => patients.find((patient) => patient.id === selectedAdmissionId) ?? null,
        [patients, selectedAdmissionId],
    );

    const countdownData = useMemo(() => {
        if (!selectedPatient?.burn_occurred_at) {
            return { label: 'N/A', isExpired: true };
        }

        const burnTime = new Date(selectedPatient.burn_occurred_at).getTime();
        const deadline = burnTime + 8 * 60 * 60 * 1000;
        const remaining = deadline - now.getTime();

        return {
            label: remaining <= 0 ? 'Fenêtre des 8h terminée' : formatDuration(remaining),
            isExpired: remaining <= 0,
            deadlineLabel: new Date(deadline).toLocaleString('fr-FR'),
        };
    }, [selectedPatient, now]);

    return (
        <AppLayout title="Dashboard Réanimation">
            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Activity className="h-8 w-8 text-red-500" />
                                    Dashboard Réanimation
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Surveillance en temps réel des paramètres vitaux et de la réanimation liquidienne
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
                                            {patients.length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-red-50 to-red-100/50 p-4 dark:from-red-900/20 dark:to-red-800/10 border border-red-200 dark:border-red-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-red-500 p-2">
                                        <AlertCircle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-red-600 dark:text-red-400">Alertes rénales</p>
                                        <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                                            {patients.filter(p => p.is_kidney_alert).length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-amber-500 p-2">
                                        <Timer className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-amber-600 dark:text-amber-400">Fenêtre 8h</p>
                                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                                            {patients.filter(p => {
                                                if (!p.burn_occurred_at) return false;
                                                const burnTime = new Date(p.burn_occurred_at).getTime();
                                                const deadline = burnTime + 8 * 60 * 60 * 1000;
                                                return deadline > now.getTime();
                                            }).length}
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
                                        <p className="text-xs text-green-600 dark:text-green-400">Diurèse normale</p>
                                        <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            {patients.filter(p => !p.is_kidney_alert).length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
                        {/* Fluid Clock */}
                        <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">
                                        Fluid Clock
                                    </p>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                        Fenêtre initiale de perfusion
                                    </h3>
                                </div>
                                <div className="relative">
                                    <select
                                        value={selectedAdmissionId ?? ''}
                                        onChange={(event) => setSelectedAdmissionId(Number(event.target.value))}
                                        className="w-64 rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white appearance-none"
                                    >
                                        {patients.map((patient) => (
                                            <option key={patient.id} value={patient.id}>
                                                {patient.patient.last_name} {patient.patient.first_name} - {patient.visit_number}
                                            </option>
                                        ))}
                                    </select>
                                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                    <ChevronDown className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>

                            <div className="mt-6 flex items-center gap-4">
                                <div className="flex-1">
                                    <p
                                        className={`font-display text-5xl font-bold ${
                                            countdownData.isExpired ? 'text-gray-500 dark:text-gray-400' : 'text-red-600'
                                        }`}
                                    >
                                        {countdownData.label}
                                    </p>
                                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        Deadline 8h: {countdownData.deadlineLabel ?? 'N/A'}
                                    </p>
                                </div>
                                <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-700/50">
                                    <div className="text-center">
                                        <Timer className="h-8 w-8 text-red-500 mx-auto" />
                                        <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">T0 Brûlure</p>
                                        <p className="text-sm font-semibold">
                                            {selectedPatient?.burn_occurred_at
                                                ? new Date(selectedPatient.burn_occurred_at).toLocaleTimeString('fr-FR')
                                                : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {selectedPatient?.parkland && (
                                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                                    <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-4 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                        <p className="text-xs uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">Total 24h</p>
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                            {selectedPatient.parkland.total_24h} mL
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 dark:from-amber-900/20 dark:to-amber-800/10 border border-amber-200 dark:border-amber-800/30">
                                        <p className="text-xs uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400">1ères 8h</p>
                                        <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                                            {selectedPatient.parkland.first_8h} mL
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-4 dark:from-emerald-900/20 dark:to-emerald-800/10 border border-emerald-200 dark:border-emerald-800/30">
                                        <p className="text-xs uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">16h suivantes</p>
                                        <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                                            {selectedPatient.parkland.next_16h} mL
                                        </p>
                                    </div>
                                </div>
                            )}
                        </article>

                        {/* Monitorage rénal */}
                        <article className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="mb-4 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                                <div className="rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 p-2.5 shadow-lg">
                                    <Kidney className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Monitorage rénal actif
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Surbrillance rouge si diurèse &lt; 0.5 mL/kg/h
                                    </p>
                                </div>
                            </div>

                            <div className="max-h-80 overflow-auto rounded-xl border border-gray-200 dark:border-gray-700">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 dark:bg-gray-800">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Patient</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Diurèse</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Statut</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {patients.map((patient) => (
                                            <tr
                                                key={patient.id}
                                                className={`transition-colors ${
                                                    patient.is_kidney_alert
                                                        ? 'bg-red-50 animate-pulse dark:bg-red-900/20'
                                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                                }`}
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`rounded-full p-1 ${
                                                            patient.is_kidney_alert
                                                                ? 'bg-red-100 dark:bg-red-900/30'
                                                                : 'bg-gray-100 dark:bg-gray-700'
                                                        }`}>
                                                            <User className={`h-4 w-4 ${
                                                                patient.is_kidney_alert
                                                                    ? 'text-red-600 dark:text-red-400'
                                                                    : 'text-gray-500 dark:text-gray-400'
                                                            }`} />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900 dark:text-white">
                                                                {patient.patient.last_name} {patient.patient.first_name}
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                {patient.visit_number}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`font-semibold ${
                                                        patient.is_kidney_alert
                                                            ? 'text-red-600 dark:text-red-400'
                                                            : 'text-gray-700 dark:text-gray-300'
                                                    }`}>
                                                        {patient.latest_log?.urine_out_ml ?? 'N/A'} mL
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    {patient.is_kidney_alert ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
                                                            <AlertCircle className="h-3 w-3" />
                                                            Insuffisance Rénale
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                                            <CheckCircle className="h-3 w-3" />
                                                            {patient.kidney_status}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        {patients.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                                    <Kidney className="mx-auto h-8 w-8 text-gray-400" />
                                                    <p className="mt-2">Aucun patient en réanimation</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Indicateur de seuil */}
                            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                                <Info className="h-3 w-3" />
                                <span>Seuil d'alerte: diurèse &lt; 0.5 mL/kg/h</span>
                            </div>
                        </article>
                    </section>

                    {/* Graphique MAP vs Diurèse */}
                    <section className="mt-6 rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <div className="mb-4 flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
                            <div className="rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 p-2.5 shadow-lg">
                                <TrendingUp className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    MAP vs Diurèse (24h)
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Corrélation tension artérielle moyenne et débit urinaire
                                </p>
                            </div>
                        </div>

                        {selectedPatient?.chart_points?.length > 0 ? (
                            <div className="h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={selectedPatient.chart_points}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#64748b33" />
                                        <XAxis
                                            dataKey="time"
                                            stroke="#64748b"
                                            tick={{ fill: '#64748b', fontSize: 12 }}
                                        />
                                        <YAxis
                                            yAxisId="left"
                                            label={{
                                                value: 'MAP (mmHg)',
                                                angle: -90,
                                                position: 'insideLeft',
                                                style: { fill: '#64748b', fontSize: 12 }
                                            }}
                                            stroke="#2563eb"
                                            tick={{ fill: '#2563eb' }}
                                        />
                                        <YAxis
                                            yAxisId="right"
                                            orientation="right"
                                            label={{
                                                value: 'Diurèse (mL)',
                                                angle: 90,
                                                position: 'insideRight',
                                                style: { fill: '#64748b', fontSize: 12 }
                                            }}
                                            stroke="#dc2626"
                                            tick={{ fill: '#dc2626' }}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                                border: 'none',
                                                borderRadius: '0.75rem',
                                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                                                padding: '0.75rem'
                                            }}
                                        />
                                        <Legend
                                            verticalAlign="top"
                                            height={36}
                                            formatter={(value) => {
                                                return <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{value}</span>;
                                            }}
                                        />
                                        <Line
                                            yAxisId="left"
                                            type="monotone"
                                            dataKey="map"
                                            stroke="#2563eb"
                                            strokeWidth={3}
                                            dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }}
                                            activeDot={{ r: 6, fill: '#2563eb' }}
                                            name="MAP"
                                        />
                                        <Line
                                            yAxisId="right"
                                            type="monotone"
                                            dataKey="urine"
                                            stroke="#dc2626"
                                            strokeWidth={3}
                                            dot={{ r: 4, fill: '#dc2626', strokeWidth: 0 }}
                                            activeDot={{ r: 6, fill: '#dc2626' }}
                                            name="Diurèse"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <TrendingUp className="h-12 w-12 text-gray-400" />
                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                    Aucune donnée de surveillance disponible
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500">
                                    Sélectionnez un patient pour voir son évolution
                                </p>
                            </div>
                        )}
                    </section>
                </div>
            </div>

            <CriticalAlertToast
                alerts={alerts}
                onDismiss={(alertId) =>
                    setAlerts((previous) => previous.filter((alert) => alert.id !== alertId))
                }
            />
        </AppLayout>
    );
}
