import WoundGallery from '@/Components/WoundGallery';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Users,
    Search,
    Filter,
    FileText,
    Camera,
    User,
    Hash,
    CheckCircle,
    XCircle,
    Grid,
    Map,
    Layers,
    Check,
    X,
    AlertTriangle,
    Info,
    Upload,
    Flame
} from 'lucide-react';

function toQuery(data) {
    return Object.entries(data).reduce((carry, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            carry[key] = value;
        }
        return carry;
    }, {});
}

// Fonction pour obtenir la couleur du statut
const getStatusColor = (status) => {
    const colors = {
        'urgences': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        'hospitalise': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
        'sortie': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
        'transfert': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
};

export default function PhotosInitiales({
    admissions = { data: [] },
    filters = {},
    statusOptions = [],
    selectedAdmission = null,
    canUpload = false,
}) {
    const rows = Array.isArray(admissions?.data) ? admissions.data : [];
    const filterForm = useForm({
        search: filters.search ?? '',
        status: filters.status ?? '',
    });

    const submitFilters = (event) => {
        event.preventDefault();

        router.get(
            route('modules.photos-initiales'),
            toQuery({
                ...filterForm.data,
                admission_id: selectedAdmission?.id ?? '',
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
        });

        router.get(route('modules.photos-initiales'), {}, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const selectAdmission = (id) => {
        router.get(
            route('modules.photos-initiales'),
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

    return (
        <AppLayout title="Photos initiales">
            <Head title="Photos initiales" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Camera className="h-8 w-8 text-red-500" />
                                    Photos initiales
                                </h1>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                    Baseline J0 obligatoire et suivi évolutif sécurisé
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={route('modules.brulures')}
                                    className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    <Map className="h-4 w-4" />
                                    Cartographie
                                </Link>
                                <Link
                                    href={route('modules.classifications')}
                                    className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    <Layers className="h-4 w-4" />
                                    Classifications
                                </Link>
                            </div>
                        </div>

                        {/* Stats rapides - indicateurs photos */}
                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-4 dark:from-emerald-900/20 dark:to-emerald-800/10 border border-emerald-200 dark:border-emerald-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-emerald-500 p-2">
                                        <CheckCircle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-emerald-600 dark:text-emerald-400">J0 présent</p>
                                        <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                                            {rows.filter(r => r.has_j0_photo).length}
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
                                        <p className="text-xs text-red-600 dark:text-red-400">J0 manquant</p>
                                        <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                                            {rows.filter(r => !r.has_j0_photo).length}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 p-4 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-200 dark:border-blue-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-blue-500 p-2">
                                        <Camera className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-blue-600 dark:text-blue-400">Photos totales</p>
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                            {rows.reduce((acc, r) => acc + (r.wound_photos?.length || 0), 0)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/50 p-4 dark:from-purple-900/20 dark:to-purple-800/10 border border-purple-200 dark:border-purple-800/30">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-500 p-2">
                                        <Grid className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-purple-600 dark:text-purple-400">Zones cartographiées</p>
                                        <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                            {rows.reduce((acc, r) => acc + (r.body_parts_count || 0), 0)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filtres */}
                    <article className="mb-6 rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                        <form onSubmit={submitFilters} className="grid gap-4 md:grid-cols-[1.8fr_1fr_auto_auto]">
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Recherche
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={filterForm.data.search}
                                        onChange={(event) => filterForm.setData('search', event.target.value)}
                                        placeholder="IEP, IPP, nom, prénom"
                                        className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 pl-10 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                    />
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                                    Statut
                                </label>
                                <select
                                    value={filterForm.data.status}
                                    onChange={(event) => filterForm.setData('status', event.target.value)}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-sm transition-all focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                                >
                                    <option value="">Tous</option>
                                    {statusOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option.charAt(0).toUpperCase() + option.slice(1)}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center gap-2 self-end rounded-xl bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
                            >
                                <Filter className="h-4 w-4" />
                                Filtrer
                            </button>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="self-end rounded-xl border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                Réinitialiser
                            </button>
                        </form>
                    </article>

                    {/* Section principale */}
                    <section className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
                        {/* Liste des patients */}
                        <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white/90 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                            <div className="border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white px-6 py-4 dark:border-gray-700 dark:from-gray-800 dark:to-gray-800/50">
                                <div className="flex items-center gap-2">
                                    <Users className="h-5 w-5 text-red-500" />
                                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                                        Admissions ({rows.length})
                                    </p>
                                </div>
                            </div>
                            <div className="max-h-[42rem] overflow-y-auto divide-y divide-gray-200 dark:divide-gray-700">
                                {rows.map((row) => (
                                    <button
                                        key={row.id}
                                        type="button"
                                        onClick={() => selectAdmission(row.id)}
                                        className={`w-full px-6 py-4 text-left transition-all hover:shadow-md ${
                                            selectedAdmission?.id === row.id
                                                ? 'bg-gradient-to-r from-red-50 to-red-100/50 dark:from-red-900/20 dark:to-red-800/10 border-l-4 border-red-500'
                                                : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                                    <User className="h-4 w-4 text-gray-400" />
                                                    {row.patient?.full_name}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-3">
                                                    <span className="flex items-center gap-1">
                                                        <Hash className="h-3 w-3" />
                                                        {row.patient?.ipp}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <FileText className="h-3 w-3" />
                                                        {row.visit_number}
                                                    </span>
                                                </p>
                                            </div>
                                            <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(row.status)}`}>
                                                {row.status}
                                            </span>
                                        </div>
                                        <div className="mt-3 flex items-center gap-3">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
                                                    row.has_j0_photo
                                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                }`}
                                            >
                                                {row.has_j0_photo ? (
                                                    <Check className="h-3 w-3" />
                                                ) : (
                                                    <X className="h-3 w-3" />
                                                )}
                                                {row.has_j0_photo ? 'J0 présent' : 'J0 manquant'}
                                            </span>
                                            <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                <Grid className="h-3 w-3" />
                                                Zones: {row.body_parts_count || 0}
                                            </span>
                                            <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                <Camera className="h-3 w-3" />
                                                Photos: {row.wound_photos?.length || 0}
                                            </span>
                                        </div>
                                    </button>
                                ))}
                                {rows.length === 0 && (
                                    <div className="px-6 py-12 text-center">
                                        <Camera className="mx-auto h-12 w-12 text-gray-400" />
                                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                            Aucune admission trouvée
                                        </p>
                                    </div>
                                )}
                            </div>
                        </article>

                        {/* Galerie photos */}
                        <article className="space-y-4">
                            {selectedAdmission ? (
                                <>
                                    {/* En-tête admission sélectionnée */}
                                    <div className="rounded-2xl border border-gray-200 bg-white/90 p-6 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <p className="text-xs uppercase tracking-[0.2em] text-red-600 dark:text-red-400 flex items-center gap-1">
                                                    <Camera className="h-3 w-3" />
                                                    Admission sélectionnée
                                                </p>
                                                <h3 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                                                    {selectedAdmission.patient?.full_name}
                                                </h3>
                                                <div className="mt-2 flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300">
                                                    <span className="flex items-center gap-1">
                                                        <Hash className="h-3 w-3" />
                                                        {selectedAdmission.patient?.ipp}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <FileText className="h-3 w-3" />
                                                        IEP {selectedAdmission.visit_number}
                                                    </span>
                                                    <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                                                        <Flame className="h-3 w-3" />
                                                        TBSA {selectedAdmission.tbsa_percentage}%
                                                    </span>
                                                </div>
                                            </div>
                                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(selectedAdmission.status)}`}>
                                                {selectedAdmission.status}
                                            </span>
                                        </div>

                                        {/* Alerte si pas de zones cartographiées */}
                                        {selectedAdmission.body_parts?.length === 0 && (
                                            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-800/30 dark:bg-amber-900/10">
                                                <div className="flex items-center gap-2">
                                                    <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                                    <p className="text-sm text-amber-800 dark:text-amber-300">
                                                        Aucune zone de brûlure cartographiée. Complétez d'abord la cartographie.
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Badge permissions upload */}
                                        {canUpload && (
                                            <div className="mt-3 flex items-center gap-2">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                                    <Upload className="h-3 w-3" />
                                                    Upload autorisé
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Composant galerie */}
                                    <WoundGallery
                                        admissionId={selectedAdmission.id}
                                        photos={selectedAdmission.wound_photos}
                                        bodyParts={selectedAdmission.body_parts}
                                        canUpload={canUpload}
                                    />
                                </>
                            ) : (
                                <div className="rounded-2xl border border-gray-200 bg-white/90 p-12 shadow-xl backdrop-blur-sm dark:border-gray-700 dark:bg-gray-800/90">
                                    <div className="flex flex-col items-center justify-center text-center">
                                        <div className="rounded-full bg-gray-100 p-4 dark:bg-gray-700">
                                            <Camera className="h-12 w-12 text-gray-400" />
                                        </div>
                                        <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 max-w-xs">
                                            Sélectionnez une admission dans la liste de gauche pour visualiser et gérer les photos initiales
                                        </p>
                                        <div className="mt-6 flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
                                            <Info className="h-3 w-3" />
                                            Les photos J0 sont obligatoires pour le suivi
                                        </div>
                                    </div>
                                </div>
                            )}
                        </article>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
