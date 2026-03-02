import { useEffect, useMemo, useState } from 'react';
import {
    Map,
    Eye,
    RotateCcw,
    Plus,
    Minus,
    Layers,
    Info,
    Activity,
    ChevronDown,
    X
} from 'lucide-react';

const zoneDefinitions = {
    head: { label: 'Tête', percentage: 9, icon: '🧠' },
    torso_front: { label: 'Tronc antérieur', percentage: 18, icon: '👤' },
    torso_back: { label: 'Tronc postérieur', percentage: 18, icon: '👥' },
    left_arm: { label: 'Bras gauche', percentage: 9, icon: '💪' },
    right_arm: { label: 'Bras droit', percentage: 9, icon: '💪' },
    left_leg: { label: 'Jambe gauche', percentage: 18, icon: '🦵' },
    right_leg: { label: 'Jambe droite', percentage: 18, icon: '🦵' },
    perineum: { label: 'Périnée', percentage: 1, icon: '🔴' },
};

const frontShapes = [
    { key: 'front_head', bodyPart: 'head', type: 'ellipse', cx: 70, cy: 20, rx: 16, ry: 14 },
    { key: 'front_torso', bodyPart: 'torso_front', type: 'rect', x: 52, y: 40, width: 36, height: 58 },
    { key: 'front_left_arm', bodyPart: 'left_arm', type: 'rect', x: 24, y: 42, width: 18, height: 58 },
    { key: 'front_right_arm', bodyPart: 'right_arm', type: 'rect', x: 98, y: 42, width: 18, height: 58 },
    { key: 'front_left_leg', bodyPart: 'left_leg', type: 'rect', x: 53, y: 102, width: 16, height: 78 },
    { key: 'front_right_leg', bodyPart: 'right_leg', type: 'rect', x: 71, y: 102, width: 16, height: 78 },
    { key: 'front_perineum', bodyPart: 'perineum', type: 'rect', x: 61, y: 92, width: 18, height: 9 },
];

const backShapes = [
    { key: 'back_head', bodyPart: 'head', type: 'ellipse', cx: 70, cy: 20, rx: 16, ry: 14 },
    { key: 'back_torso', bodyPart: 'torso_back', type: 'rect', x: 52, y: 40, width: 36, height: 58 },
    { key: 'back_left_arm', bodyPart: 'left_arm', type: 'rect', x: 24, y: 42, width: 18, height: 58 },
    { key: 'back_right_arm', bodyPart: 'right_arm', type: 'rect', x: 98, y: 42, width: 18, height: 58 },
    { key: 'back_left_leg', bodyPart: 'left_leg', type: 'rect', x: 53, y: 102, width: 16, height: 78 },
    { key: 'back_right_leg', bodyPart: 'right_leg', type: 'rect', x: 71, y: 102, width: 16, height: 78 },
];

const degreeOptions = [
    { value: '1st', label: '1er degré', icon: '🌡️', description: 'Érythème, douleur' },
    { value: '2nd_superficial', label: '2ème superficiel', icon: '💧', description: 'Phlyctènes, douleur intense' },
    { value: '2nd_deep', label: '2ème profond', icon: '🔥', description: 'Phlyctènes, douleur modérée' },
    { value: '3rd', label: '3ème degré', icon: '⚫', description: 'Nécrose, indolore' },
    { value: 'donor', label: 'Site donneur', icon: '🩺', description: 'Zone de prélèvement' },
];

const degreeColors = {
    '1st': '#fbbf24',
    '2nd_superficial': '#facc15',
    '2nd_deep': '#f97316',
    '3rd': '#dc2626',
    donor: '#16a34a',
};

function drawShape(shape, fill, onClick, isSelected, isHovered) {
    const commonProps = {
        key: shape.key,
        className: `cursor-pointer stroke-slate-600 stroke-1 transition-all duration-200
            ${isSelected ? 'stroke-2 stroke-red-500 filter drop-shadow-lg' : ''}
            ${isHovered ? 'stroke-2 stroke-blue-500 opacity-90' : ''}
            hover:opacity-85 dark:stroke-slate-300`,
        fill,
        onClick,
        style: {
            transition: 'all 0.2s ease',
            filter: isSelected ? 'drop-shadow(0 4px 6px rgba(220, 38, 38, 0.3))' : 'none',
        },
    };

    if (shape.type === 'ellipse') {
        return <ellipse {...commonProps} cx={shape.cx} cy={shape.cy} rx={shape.rx} ry={shape.ry} />;
    }

    return (
        <rect
            {...commonProps}
            x={shape.x}
            y={shape.y}
            width={shape.width}
            height={shape.height}
            rx="6"
            ry="6"
        />
    );
}

export default function BurnBodyMap({ value = [], onChange }) {
    const [selectedZones, setSelectedZones] = useState(() =>
        value.reduce((carry, zone) => {
            carry[zone.body_part] = zone.degree;
            return carry;
        }, {}),
    );
    const [activeZone, setActiveZone] = useState(null);
    const [hoveredZone, setHoveredZone] = useState(null);
    const [viewMode, setViewMode] = useState('both');
    const [showLegend, setShowLegend] = useState(true);
    const [zoomLevel, setZoomLevel] = useState(1);

    useEffect(() => {
        if (onChange) {
            const zones = Object.entries(selectedZones).map(([bodyPart, degree]) => ({
                body_part: bodyPart,
                degree,
                surface_area: zoneDefinitions[bodyPart]?.percentage ?? 0,
            }));
            const tbsa = zones.reduce(
                (sum, zone) => (zone.degree === 'donor' ? sum : sum + zone.surface_area),
                0,
            );

            onChange({
                zones,
                tbsa_percentage: Number(tbsa.toFixed(2)),
            });
        }
    }, [selectedZones, onChange]);

    const tbsaPercentage = useMemo(
        () =>
            Number(
                Object.entries(selectedZones)
                    .reduce(
                        (sum, [bodyPart, degree]) =>
                            degree === 'donor'
                                ? sum
                                : sum + (zoneDefinitions[bodyPart]?.percentage ?? 0),
                        0,
                    )
                    .toFixed(2),
            ),
        [selectedZones],
    );

    const handleDegreeSelect = (degree) => {
        if (!activeZone) return;
        setSelectedZones((previous) => ({ ...previous, [activeZone]: degree }));
        setActiveZone(null);
    };

    const clearZone = () => {
        if (!activeZone) return;
        setSelectedZones((previous) => {
            const clone = { ...previous };
            delete clone[activeZone];
            return clone;
        });
        setActiveZone(null);
    };

    const resetAllZones = () => {
        setSelectedZones({});
        setActiveZone(null);
    };

    const getZoneStats = () => {
        const zones = Object.entries(selectedZones);
        const total = zones.length;
        const byDegree = zones.reduce((acc, [_, degree]) => {
            acc[degree] = (acc[degree] || 0) + 1;
            return acc;
        }, {});
        return { total, byDegree };
    };

    const stats = getZoneStats();

    const renderBody = (title, shapes, view) => (
        <div
            className={`rounded-2xl border border-gray-200 bg-white/90 p-4 shadow-lg backdrop-blur-sm transition-all duration-300
                dark:border-gray-700 dark:bg-gray-800/90
                ${viewMode !== 'both' && viewMode !== view ? 'hidden' : 'block'}
                hover:shadow-xl`}
        >
            <div className="mb-3 flex items-center justify-between">
                <h4 className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">
                    {title}
                </h4>
                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                    {Object.keys(selectedZones).filter(key =>
                        shapes.some(s => s.bodyPart === key)
                    ).length} zones
                </span>
            </div>
            <div className="relative flex justify-center">
                <svg
                    viewBox="0 0 140 190"
                    className="h-80 w-auto transition-transform duration-300"
                    style={{ transform: `scale(${zoomLevel})` }}
                >
                    {shapes.map((shape) =>
                        drawShape(
                            shape,
                            degreeColors[selectedZones[shape.bodyPart]] ?? '#e2e8f0',
                            () => setActiveZone(shape.bodyPart),
                            activeZone === shape.bodyPart,
                            hoveredZone === shape.bodyPart
                        ),
                    )}
                </svg>
            </div>
        </div>
    );

    return (
        <section className="space-y-6 rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50/50 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:from-gray-800 dark:to-gray-800/50">
            {/* En-tête */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-gradient-to-br from-red-500 to-red-600 p-3 shadow-lg">
                        <Map className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Cartographie des brûlures
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Cliquez sur une zone anatomique puis sélectionnez le degré
                        </p>
                    </div>
                </div>

                {/* TBSA */}
                <div className="group relative">
                    <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-red-600 to-red-400 opacity-75 blur transition duration-300 group-hover:opacity-100"></div>
                    <div className="relative rounded-xl bg-white px-6 py-4 dark:bg-gray-900">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-600 dark:text-red-400">
                            Surface brûlée
                        </p>
                        <p className="font-display text-3xl font-bold text-gray-900 dark:text-white">
                            {tbsaPercentage.toFixed(2)}%
                        </p>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {stats.total} zone{stats.total > 1 ? 's' : ''} affectée{stats.total > 1 ? 's' : ''}
                        </p>
                    </div>
                </div>
            </div>

            {/* Contrôles */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-700/50">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setViewMode('both')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            viewMode === 'both'
                                ? 'bg-red-500 text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200'
                        }`}
                    >
                        Les deux
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode('front')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            viewMode === 'front'
                                ? 'bg-red-500 text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200'
                        }`}
                    >
                        Face
                    </button>
                    <button
                        type="button"
                        onClick={() => setViewMode('back')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            viewMode === 'back'
                                ? 'bg-red-500 text-white'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200'
                        }`}
                    >
                        Dos
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setZoomLevel(z => Math.min(z + 0.1, 1.5))}
                        className="rounded-lg bg-gray-200 p-1.5 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200"
                    >
                        <Plus className="h-4 w-4" />
                    </button>
                    <span className="text-xs text-gray-600 dark:text-gray-400">
                        {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                        type="button"
                        onClick={() => setZoomLevel(z => Math.max(z - 0.1, 0.8))}
                        className="rounded-lg bg-gray-200 p-1.5 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200"
                    >
                        <Minus className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setShowLegend(!showLegend)}
                        className="ml-2 rounded-lg bg-gray-200 p-1.5 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200"
                    >
                        <Eye className={`h-4 w-4 ${!showLegend ? 'opacity-50' : ''}`} />
                    </button>
                    <button
                        type="button"
                        onClick={resetAllZones}
                        className="ml-2 rounded-lg bg-gray-200 p-1.5 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200"
                        title="Réinitialiser toutes les zones"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Corps */}
            <div className="grid gap-4 lg:grid-cols-2">
                {renderBody('Vue antérieure', frontShapes, 'front')}
                {renderBody('Vue postérieure', backShapes, 'back')}
            </div>

            {/* Légende */}
            {showLegend && (
                <div className="rounded-xl border border-gray-200 bg-gray-50/80 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                    <div className="mb-2 flex items-center gap-2">
                        <Layers className="h-4 w-4 text-gray-500" />
                        <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                            Légende des degrés
                        </h4>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                        {degreeOptions.map((option) => {
                            const count = stats.byDegree[option.value] || 0;
                            return (
                                <div
                                    key={option.value}
                                    className="group relative rounded-lg border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-gray-800"
                                >
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="h-4 w-4 rounded-full"
                                            style={{ backgroundColor: degreeColors[option.value] }}
                                        ></span>
                                        <div className="flex-1">
                                            <p className="text-xs font-medium text-gray-700 dark:text-gray-200">
                                                {option.label}
                                            </p>
                                            <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                                {option.description}
                                            </p>
                                        </div>
                                    </div>
                                    {count > 0 && (
                                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                                            {count}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Modal de sélection */}
            {activeZone && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900">
                        {/* En-tête */}
                        <div className="bg-gradient-to-r from-red-500 to-red-600 px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="rounded-full bg-white/20 p-2">
                                    <span className="text-2xl">{zoneDefinitions[activeZone]?.icon}</span>
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-white">
                                        {zoneDefinitions[activeZone]?.label ?? activeZone}
                                    </h4>
                                    <p className="text-sm text-white/90">
                                        Surface: {zoneDefinitions[activeZone]?.percentage ?? 0}% de la surface corporelle
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Liste des degrés */}
                        <div className="p-6">
                            <p className="mb-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                                Sélectionnez le degré de brûlure :
                            </p>
                            <div className="space-y-2">
                                {degreeOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => handleDegreeSelect(option.value)}
                                        className="group w-full rounded-xl border border-gray-200 bg-white p-3 text-left transition-all hover:border-red-500 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span
                                                className="h-5 w-5 rounded-full"
                                                style={{ backgroundColor: degreeColors[option.value] }}
                                            ></span>
                                            <div className="flex-1">
                                                <p className="font-semibold text-gray-800 dark:text-gray-200">
                                                    {option.label}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {option.description}
                                                </p>
                                            </div>
                                            <ChevronDown className="h-4 w-4 text-gray-400 transition-transform group-hover:translate-x-1" />
                                        </div>
                                    </button>
                                ))}
                            </div>

                            {/* Actions */}
                            <div className="mt-6 flex gap-2">
                                <button
                                    type="button"
                                    onClick={clearZone}
                                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200"
                                >
                                    Effacer cette zone
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveZone(null)}
                                    className="flex-1 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900"
                                >
                                    Fermer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Pied de page */}
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-2">
                    <Info className="h-3 w-3" />
                    <span>Cliquez sur une zone pour définir le degré de brûlure</span>
                </div>
                <div className="flex items-center gap-2">
                    <Activity className="h-3 w-3" />
                    <span>Règle des 9 - Wallace</span>
                </div>
            </div>
        </section>
    );
}
