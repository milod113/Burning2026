import { useEffect, useMemo, useState } from 'react';
import BurnBodyMap from '../../Components/BurnBodyMap';
import WoundGallery from '../../Components/WoundGallery';
import AppLayout from '../../Layouts/AppLayout';

function reorderPlanning(items, draggedId, targetId) {
    const sourceIndex = items.findIndex((item) => item.id === draggedId);
    const targetIndex = items.findIndex((item) => item.id === targetId);

    if (sourceIndex === -1 || targetIndex === -1 || sourceIndex === targetIndex) {
        return items;
    }

    const clone = [...items];
    const [moved] = clone.splice(sourceIndex, 1);
    clone.splice(targetIndex, 0, moved);
    return clone;
}

export default function Chirurgie({ planning = [] }) {
    const [queue, setQueue] = useState(planning);
    const [draggedId, setDraggedId] = useState(null);
    const [selectedAdmissionId, setSelectedAdmissionId] = useState(planning[0]?.id ?? null);
    const [bodyMapData, setBodyMapData] = useState({ zones: [], tbsa_percentage: 0 });

    useEffect(() => {
        setQueue(planning);
    }, [planning]);

    useEffect(() => {
        if (!selectedAdmissionId && planning[0]) {
            setSelectedAdmissionId(planning[0].id);
        }
    }, [planning, selectedAdmissionId]);

    const selectedAdmission = useMemo(
        () => queue.find((item) => item.id === selectedAdmissionId) ?? null,
        [queue, selectedAdmissionId],
    );

    const goToGallery = (admissionId) => {
        setSelectedAdmissionId(admissionId);
        document.getElementById('gallery-zone')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });
    };

    return (
        <AppLayout title="Dashboard Chirurgie">
            <section className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
                <article className="space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div>
                        <h3 className="font-display text-xl font-bold">Planning Bloc Opératoire</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            Réorganisez la file en glisser-déposer.
                        </p>
                    </div>

                    <div className="space-y-3">
                        {queue.map((item, index) => (
                            <button
                                key={item.id}
                                type="button"
                                draggable
                                onDragStart={() => setDraggedId(item.id)}
                                onDragOver={(event) => event.preventDefault()}
                                onDrop={() => {
                                    setQueue((previous) => reorderPlanning(previous, draggedId, item.id));
                                    setDraggedId(null);
                                }}
                                onClick={() => setSelectedAdmissionId(item.id)}
                                className={`w-full rounded-xl border p-4 text-left transition ${
                                    selectedAdmissionId === item.id
                                        ? 'border-red-500 bg-red-50 shadow-md dark:border-red-400 dark:bg-red-500/10'
                                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-semibold">
                                        #{index + 1} • {item.patient_name}
                                    </p>
                                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                                        {item.visit_number}
                                    </span>
                                </div>
                                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                    TBSA {item.tbsa_percentage}%{' '}
                                    {item.inhalation_injury ? '• Lésion inhalation' : ''}
                                </p>
                                <div className="mt-3 flex items-center justify-between">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            item.has_j0_photo
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100'
                                                : 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-100'
                                        }`}
                                    >
                                        {item.has_j0_photo ? 'J0 validée' : 'J0 obligatoire'}
                                    </span>
                                    <span className="text-xs text-slate-500">Déplacer</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </article>

                <article className="space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h3 className="font-display text-xl font-bold">Patient sélectionné</h3>
                            <p className="text-sm text-slate-600 dark:text-slate-300">
                                Actions rapides chirurgie reconstructrice.
                            </p>
                        </div>
                        {selectedAdmission ? (
                            <button
                                type="button"
                                onClick={() => goToGallery(selectedAdmission.id)}
                                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-red-600/30 transition hover:bg-red-700"
                            >
                                Ajouter Photo J0
                            </button>
                        ) : null}
                    </div>

                    {selectedAdmission ? (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
                            <p className="text-sm font-semibold">{selectedAdmission.patient_name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-300">
                                {selectedAdmission.visit_number} • Zones: {selectedAdmission.body_parts.join(', ') || 'N/A'}
                            </p>
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500 dark:text-slate-300">
                            Aucun patient planifié au bloc pour le moment.
                        </p>
                    )}

                    <BurnBodyMap onChange={setBodyMapData} />

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/60">
                        <p className="font-semibold">Synthèse cartographie locale</p>
                        <p className="mt-1 text-slate-600 dark:text-slate-300">
                            TBSA simulé: {bodyMapData.tbsa_percentage.toFixed(2)}%
                        </p>
                    </div>
                </article>
            </section>

            <div id="gallery-zone">
                {selectedAdmission ? (
                    <WoundGallery
                        admissionId={selectedAdmission.id}
                        photos={selectedAdmission.wound_photos}
                        bodyParts={selectedAdmission.body_parts}
                    />
                ) : null}
            </div>
        </AppLayout>
    );
}
