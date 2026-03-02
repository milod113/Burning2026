import { useForm } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

const stageOptions = [
    { value: 'J0_initial', label: 'J0 initial' },
    { value: 'pre_op', label: 'Pre-operatoire' },
    { value: 'post_graft', label: 'Post-greffe' },
    { value: 'healing', label: 'Cicatrisation' },
    { value: 'scar', label: 'Cicatrice' },
];

function formatStage(stage) {
    return stageOptions.find((option) => option.value === stage)?.label ?? stage;
}

function formatPhotoDate(value) {
    if (!value) {
        return 'Date inconnue';
    }

    return new Date(value).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export default function WoundGallery({
    admissionId,
    photos = [],
    bodyParts = [],
    canUpload = true,
}) {
    const baselinePhoto = useMemo(
        () => photos.find((photo) => photo.stage === 'J0_initial') ?? null,
        [photos],
    );

    const orderedRecentPhotos = useMemo(
        () =>
            photos
                .filter((photo) => photo.id !== baselinePhoto?.id)
                .sort((a, b) => new Date(b.taken_at) - new Date(a.taken_at)),
        [photos, baselinePhoto],
    );

    const [comparisonIndex, setComparisonIndex] = useState(0);
    const selectedPhoto = orderedRecentPhotos[comparisonIndex] ?? null;

    const initialBodyPart = bodyParts[0] ?? '';
    const { data, setData, post, processing, errors, reset } = useForm({
        admission_id: admissionId,
        body_part: initialBodyPart,
        stage: 'J0_initial',
        image: null,
        notes: '',
        taken_at: new Date().toISOString().slice(0, 16),
    });

    useEffect(() => {
        setData('admission_id', admissionId);
        if (!bodyParts.includes(data.body_part)) {
            setData('body_part', bodyParts[0] ?? '');
        }
    }, [admissionId, bodyParts, data.body_part, setData]);

    const submit = (event) => {
        event.preventDefault();

        if (!canUpload) {
            return;
        }

        post('/wound-photos', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset('image', 'notes');
            },
        });
    };

    return (
        <section className={`grid gap-6 ${canUpload ? 'xl:grid-cols-[2fr_1fr]' : ''}`}>
            <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                        <h3 className="font-display text-xl font-bold">Comparateur Avant / Apres</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            La colonne gauche conserve la reference J0 initiale.
                        </p>
                    </div>
                    <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold dark:bg-slate-700">
                        Vue chirurgie
                    </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    <article className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                            J0 initial
                        </p>
                        <div className="aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                            {baselinePhoto ? (
                                <img
                                    src={baselinePhoto.image_url}
                                    alt="Photo initiale"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center px-4 text-center text-sm text-slate-500 dark:text-slate-300">
                                    Photo J0 manquante
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-300">
                            {baselinePhoto
                                ? `${formatPhotoDate(baselinePhoto.taken_at)} | ${baselinePhoto.body_part}`
                                : 'Admission a completer'}
                        </p>
                    </article>

                    <article className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                            Suivi evolutif
                        </p>
                        <div className="aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                            {selectedPhoto ? (
                                <img
                                    src={selectedPhoto.image_url}
                                    alt="Photo de suivi"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center px-4 text-center text-sm text-slate-500 dark:text-slate-300">
                                    Aucune photo de comparaison
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-300">
                            {selectedPhoto
                                ? `${formatStage(selectedPhoto.stage)} | ${formatPhotoDate(selectedPhoto.taken_at)}`
                                : 'Ajouter J3 / J7 / post-op'}
                        </p>
                    </article>
                </div>

                <div className="mt-4">
                    <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                        Curseur temporel
                    </label>
                    <input
                        type="range"
                        min="0"
                        max={Math.max(orderedRecentPhotos.length - 1, 0)}
                        value={comparisonIndex}
                        onChange={(event) => setComparisonIndex(Number(event.target.value))}
                        disabled={orderedRecentPhotos.length === 0}
                        className="w-full accent-red-600 disabled:opacity-40"
                    />
                </div>
            </div>

            {canUpload ? (
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70"
                >
                    <div>
                        <h3 className="font-display text-lg font-bold">Ajouter une photo securisee</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            Le fichier est stocke sur un disque prive.
                        </p>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-semibold">Zone anatomique</label>
                        <select
                            value={data.body_part}
                            onChange={(event) => setData('body_part', event.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            required
                        >
                            {bodyParts.map((part) => (
                                <option key={part} value={part}>
                                    {part}
                                </option>
                            ))}
                        </select>
                        {errors.body_part ? (
                            <p className="text-xs font-semibold text-red-600">{errors.body_part}</p>
                        ) : null}
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-semibold">Stade</label>
                        <select
                            value={data.stage}
                            onChange={(event) => setData('stage', event.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                        >
                            {stageOptions.map((stage) => (
                                <option key={stage.value} value={stage.value}>
                                    {stage.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-semibold">Date de prise</label>
                        <input
                            type="datetime-local"
                            value={data.taken_at}
                            onChange={(event) => setData('taken_at', event.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            required
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-semibold">Fichier photo</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(event) => setData('image', event.target.files?.[0] ?? null)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            required
                        />
                        {errors.image ? <p className="text-xs font-semibold text-red-600">{errors.image}</p> : null}
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-semibold">Notes</label>
                        <textarea
                            value={data.notes}
                            onChange={(event) => setData('notes', event.target.value)}
                            className="min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                            placeholder="Observations chirurgicales"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing || bodyParts.length === 0}
                        className="w-full rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        {processing ? 'Envoi securise...' : 'Televerser la photo'}
                    </button>
                </form>
            ) : null}
        </section>
    );
}
