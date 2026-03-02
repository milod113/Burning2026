import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function Welcome({ auth, canLogin }) {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <>
            <Head title="Accueil - Service des Brûlés" />

            {/* Animated background */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-red-50 via-slate-50 to-orange-50 dark:from-red-950/20 dark:via-slate-950 dark:to-orange-950/20" />
                <div className="absolute top-0 -left-4 h-96 w-96 animate-pulse rounded-full bg-red-200/30 blur-3xl dark:bg-red-500/10" />
                <div className="absolute bottom-0 -right-4 h-96 w-96 animate-pulse rounded-full bg-orange-200/30 blur-3xl dark:bg-orange-500/10" />
            </div>

            {/* Floating particles effect */}
            <div className="fixed inset-0 -z-5 overflow-hidden">
                {[...Array(20)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute animate-float rounded-full bg-red-400/10 dark:bg-red-400/5"
                        style={{
                            width: `${Math.random() * 10 + 5}px`,
                            height: `${Math.random() * 10 + 5}px`,
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 5}s`,
                            animationDuration: `${Math.random() * 10 + 10}s`,
                        }}
                    />
                ))}
            </div>

            {/* Header */}
            <header className={`fixed top-0 z-50 w-full transition-all duration-300 ${
                scrolled ? 'bg-white/80 backdrop-blur-xl shadow-lg dark:bg-slate-900/80' : 'bg-transparent'
            }`}>
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                    <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg shadow-red-500/30">
                            <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="font-display text-xs font-bold uppercase tracking-[0.3em] text-red-600 dark:text-red-400">
                                Service des Brûlés
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                CHU - Centre de référence
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl dark:from-slate-100 dark:to-slate-200 dark:text-slate-900"
                            >
                                <span className="relative z-10">Tableau de bord</span>
                                <div className="absolute inset-0 -translate-x-full transform bg-gradient-to-r from-red-500 to-orange-500 transition-transform group-hover:translate-x-0" />
                            </Link>
                        ) : canLogin ? (
                            <Link
                                href={route('login')}
                                className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-500/30 transition-all hover:shadow-xl hover:shadow-red-500/40"
                            >
                                <span className="relative z-10">Se connecter</span>
                                <div className="absolute inset-0 -translate-x-full transform bg-gradient-to-r from-red-600 to-orange-600 transition-transform group-hover:translate-x-0" />
                            </Link>
                        ) : null}
                    </div>
                </div>
            </header>

            <main className="relative min-h-screen">
                <div className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-6 py-24 lg:py-32">
                    {/* Hero Section */}
                    <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
                        {/* Left Content */}
                        <div className="space-y-8">
                            <div className="inline-flex items-center gap-2 rounded-full bg-red-100 px-4 py-2 text-sm font-medium text-red-700 dark:bg-red-900/30 dark:text-red-300">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
                                </span>
                                Urgences & Soins Intensifs 24/7
                            </div>

                            <h1 className="font-display text-5xl font-bold leading-tight lg:text-7xl">
                                Plateforme de{' '}
                                <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                                    Soins aux Brûlés
                                </span>
                            </h1>

                            <p className="text-lg text-slate-600 dark:text-slate-300 max-w-xl">
                                Système intégré de suivi des admissions, réanimation liquidienne,
                                cartographie des brûlures et évolution photographique.
                            </p>

                            <div className="flex flex-wrap gap-4">
                                {canLogin ? (
                                    <Link
                                        href={route('login')}
                                        className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 px-8 py-4 text-lg font-semibold text-white shadow-2xl shadow-red-500/30 transition-all hover:shadow-2xl hover:shadow-red-500/40"
                                    >
                                        <span className="relative z-10">Accès Personnel</span>
                                        <div className="absolute inset-0 -translate-x-full transform bg-gradient-to-r from-red-700 to-orange-700 transition-transform group-hover:translate-x-0" />
                                    </Link>
                                ) : null}
                                <button className="group relative overflow-hidden rounded-2xl border-2 border-slate-300 px-8 py-4 text-lg font-semibold text-slate-700 transition-all hover:border-red-500 dark:border-slate-600 dark:text-slate-200">
                                    <span className="relative z-10">Inscription réservée</span>
                                    <div className="absolute inset-0 -translate-x-full transform bg-slate-100 transition-transform group-hover:translate-x-0 dark:bg-slate-800" />
                                </button>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-6 pt-8">
                                {[
                                    { label: 'Patients suivis', value: '2,500+' },
                                    { label: 'Interventions', value: '1,200+' },
                                    { label: 'Taux de réussite', value: '98%' },
                                ].map((stat, i) => (
                                    <div key={i}>
                                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</div>
                                        <div className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Content - Cards Grid */}
                        <div className="grid gap-6">
                            {/* Main Feature Card */}
                            <div className="group relative overflow-hidden rounded-3xl bg-white/80 p-8 backdrop-blur-xl shadow-2xl dark:bg-slate-900/80">
                                <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 transform rounded-full bg-gradient-to-br from-red-500/20 to-orange-500/20 blur-2xl" />

                                <div className="relative">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 shadow-lg">
                                        <svg className="h-7 w-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                        </svg>
                                    </div>

                                    <h3 className="mb-2 text-xl font-bold">Accès Initial</h3>
                                    <p className="mb-6 text-sm text-slate-600 dark:text-slate-300">
                                        Compte administrateur pré-configuré pour la gestion des accès
                                    </p>

                                    <div className="space-y-3 rounded-2xl bg-slate-100 p-4 dark:bg-slate-800">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">Utilisateur:</span>
                                            <code className="rounded-lg bg-white px-3 py-1 text-sm font-mono dark:bg-slate-900">admin</code>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium">Mot de passe:</span>
                                            <code className="rounded-lg bg-white px-3 py-1 text-sm font-mono dark:bg-slate-900">admin123</code>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Feature Grid */}
                            <div className="grid grid-cols-2 gap-6">
                                {[
                                    {
                                        icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
                                        title: 'Cartographie',
                                        color: 'from-red-500 to-orange-500',
                                    },
                                    {
                                        icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
                                        title: 'Suivi temps réel',
                                        color: 'from-orange-500 to-red-500',
                                    },
                                ].map((feature, i) => (
                                    <div key={i} className="group relative overflow-hidden rounded-2xl bg-white/80 p-6 backdrop-blur-xl shadow-xl dark:bg-slate-900/80">
                                        <div className={`mb-3 h-10 w-10 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg`}>
                                            <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                                            </svg>
                                        </div>
                                        <h4 className="text-sm font-semibold">{feature.title}</h4>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Footer Note */}
                    <div className="mt-16 text-center text-sm text-slate-500 dark:text-slate-400">
                        <p>© 2024 Service des Brûlés - Tous droits réservés</p>
                        <p className="mt-1">Accès strictement réservé au personnel médical autorisé</p>
                    </div>
                </div>
            </main>

            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-20px) rotate(5deg); }
                }
                .animate-float {
                    animation: float linear infinite;
                }
            `}</style>
        </>
    );
}
