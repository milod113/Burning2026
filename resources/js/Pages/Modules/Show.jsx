import AppLayout from '@/Layouts/AppLayout';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Info, ShieldAlert } from 'lucide-react';

export default function Show({ module }) {
    return (
        <AppLayout title={module?.title ?? 'Module'}>
            <Head title={module?.title ?? 'Module'} />

            <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <article className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                    <div className="mb-5 flex items-start justify-between gap-3">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-600 dark:text-red-400">
                                {module?.category ?? 'Module'}
                            </p>
                            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                                {module?.title ?? 'Module'}
                            </h2>
                        </div>
                        <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/10 dark:text-amber-200">
                            En migration
                        </span>
                    </div>

                    <p className="mb-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {module?.description ?? 'Ce module est en cours de migration depuis la version reference.'}
                    </p>

                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 dark:border-blue-500/30 dark:bg-blue-500/10">
                        <p className="flex items-center gap-2 text-sm font-semibold text-blue-800 dark:text-blue-200">
                            <Info className="h-4 w-4" />
                            Strategie d integration
                        </p>
                        <p className="mt-2 text-sm text-blue-700 dark:text-blue-200/90">
                            La navigation et les droits d acces sont actifs. Les ecrans sont integres
                            progressivement en respectant les roles et la securite des donnees.
                        </p>
                    </div>
                </article>

                <aside className="space-y-4">
                    <article className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg dark:border-slate-700 dark:bg-slate-900/70">
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Actions rapides
                        </p>
                        <div className="mt-4 space-y-2">
                            <Link
                                href={route('dashboard')}
                                className="flex items-center justify-between rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Retour Tableau de bord
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                            <Link
                                href={route('profile.edit')}
                                className="block rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Mon profil
                            </Link>
                        </div>
                    </article>

                    <article className="rounded-2xl border border-red-200 bg-red-50/70 p-5 shadow-lg dark:border-red-500/30 dark:bg-red-500/10">
                        <p className="flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-200">
                            <ShieldAlert className="h-4 w-4" />
                            Securite et role
                        </p>
                        <p className="mt-2 text-sm text-red-700/90 dark:text-red-200/90">
                            L acces a ce module est protege par middleware role-based.
                        </p>
                    </article>
                </aside>
            </section>
        </AppLayout>
    );
}
