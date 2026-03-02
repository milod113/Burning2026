import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Activity,
    Heart,
    Shield,
    Droplets,
    Flame,
    Leaf,
    AlertCircle,
    ArrowRight,
    Stethoscope,
    Syringe,
    Thermometer,
    Pill,
    Ambulance,
    BadgePlus
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Connexion - Brûlure Care" />

            <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 relative overflow-hidden">

                {/* Animated Medical Background */}
                <div className="fixed inset-0 overflow-hidden pointer-events-none">
                    {/* Gradient Orbs */}
                    <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-gradient-to-br from-rose-300/30 to-amber-300/30 dark:from-rose-800/20 dark:to-amber-800/20 blur-3xl animate-pulse" />
                    <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-gradient-to-br from-blue-300/30 to-cyan-300/30 dark:from-blue-800/20 dark:to-cyan-800/20 blur-3xl animate-pulse delay-1000" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[800px] w-[800px] rounded-full bg-gradient-to-br from-purple-200/20 to-pink-200/20 dark:from-purple-900/10 dark:to-pink-900/10 blur-3xl animate-pulse delay-700" />

                    {/* Medical Cross Pattern */}
                    <div className="absolute inset-0 opacity-[0.02] dark:opacity-[0.05]"
                         style={{
                             backgroundImage: `radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)`,
                             backgroundSize: '40px 40px'
                         }} />

                    {/* Floating Medical Icons Background */}
                    <div className="absolute inset-0 opacity-10">
                        {[...Array(5)].map((_, i) => (
                            <div
                                key={i}
                                className="absolute animate-float"
                                style={{
                                    top: `${Math.random() * 100}%`,
                                    left: `${Math.random() * 100}%`,
                                    animationDelay: `${Math.random() * 5}s`,
                                    animationDuration: `${15 + Math.random() * 10}s`
                                }}
                            >
                                {i % 3 === 0 && <Stethoscope className="h-12 w-12 text-gray-600 dark:text-gray-400" />}
                                {i % 3 === 1 && <Syringe className="h-12 w-12 text-gray-600 dark:text-gray-400" />}
                                {i % 3 === 2 && <Pill className="h-12 w-12 text-gray-600 dark:text-gray-400" />}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Header with Emergency Banner */}
                <div className="relative z-10 bg-gradient-to-r from-rose-600 to-amber-600 dark:from-rose-800 dark:to-amber-800 text-white py-2">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1">
                                    <Ambulance className="h-4 w-4 animate-pulse" />
                                    <span className="font-medium">Urgences Brûlures: 15</span>
                                </div>
                                <span className="hidden sm:inline text-white/80">|</span>
                                <span className="hidden sm:block text-white/80">Centre de traitement 24/7</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <BadgePlus className="h-4 w-4" />
                                <span className="hidden sm:inline">Nouveau: Télémédecine disponible</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="relative z-20 flex min-h-[calc(100vh-40px)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
                    <div className="w-full max-w-7xl">
                        <div className={`grid lg:grid-cols-2 gap-8 items-center transition-all duration-1000 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>

                            {/* Left Side - Medical Branding with Floating Elements */}
                            <div className="hidden lg:block space-y-8">
                                <div className="relative">
                                    {/* Animated Floating Icons */}
                                    <div className="absolute -top-24 -left-24 animate-float-slow">
                                        <div className="h-28 w-28 rounded-3xl bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center shadow-2xl shadow-rose-500/40 rotate-12 hover:rotate-0 transition-transform duration-500">
                                            <Flame className="h-14 w-14" />
                                        </div>
                                    </div>
                                    <div className="absolute top-40 -right-16 animate-float-medium delay-300">
                                        <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white flex items-center justify-center shadow-2xl shadow-blue-500/40 -rotate-12 hover:rotate-0 transition-transform duration-500">
                                            <Droplets className="h-10 w-10" />
                                        </div>
                                    </div>
                                    <div className="absolute bottom-32 left-32 animate-float-fast delay-700">
                                        <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-500 text-white flex items-center justify-center shadow-2xl shadow-emerald-500/40 rotate-45 hover:rotate-0 transition-transform duration-500">
                                            <Leaf className="h-8 w-8" />
                                        </div>
                                    </div>
                                    <div className="absolute top-1/2 -left-20 animate-float-medium delay-500">
                                        <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white flex items-center justify-center shadow-2xl shadow-purple-500/40">
                                            <Heart className="h-7 w-7" />
                                        </div>
                                    </div>

                                    {/* Main Brand Card */}
                                    <div className="relative bg-white/50 dark:bg-gray-900/50 backdrop-blur-xl rounded-3xl p-10 border border-white/30 dark:border-gray-800/30 shadow-2xl overflow-hidden group hover:shadow-rose-500/20 transition-shadow duration-500">
                                        {/* Animated Gradient Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                                        {/* Decorative Line */}
                                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500" />

                                        <div className="relative">
                                            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-100 to-amber-100 dark:from-rose-900/30 dark:to-amber-900/30 text-rose-700 dark:text-rose-300 text-sm font-medium mb-8 border border-rose-200 dark:border-rose-800">
                                                <Heart className="h-4 w-4 fill-current" />
                                                Centre Spécialisé dans le Traitement des Brûlures
                                            </div>

                                            <h1 className="text-5xl font-bold mb-6">
                                                <span className="bg-gradient-to-br from-rose-600 via-amber-600 to-emerald-600 dark:from-rose-400 dark:via-amber-400 dark:to-emerald-400 bg-clip-text text-transparent">
                                                    Brûlure Care
                                                </span>
                                            </h1>

                                            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                                                Plateforme médicale de pointe dédiée à la prise en charge intégrale
                                                des patients brûlés. Suivi personnalisé, télémédecine et coordination
                                                des soins pour une guérison optimale.
                                            </p>

                                            {/* Key Features */}
                                            <div className="grid grid-cols-2 gap-4 mb-8">
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <div className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-900/30">
                                                        <Activity className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                                    </div>
                                                    <span>Suivi en temps réel</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                                        <Thermometer className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                                    </div>
                                                    <span>Protocoles avancés</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                                                        <Heart className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                                    </div>
                                                    <span>Soins personnalisés</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                                    <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                                                        <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                                    </div>
                                                    <span>Données sécurisées</span>
                                                </div>
                                            </div>

                                            {/* Stats with Counters */}
                                            <div className="grid grid-cols-3 gap-6 mb-8">
                                                <div className="text-center group/stat">
                                                    <p className="text-3xl font-bold bg-gradient-to-br from-rose-600 to-amber-600 bg-clip-text text-transparent group-hover/stat:scale-110 transition-transform">
                                                        2500+
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Patients traités</p>
                                                </div>
                                                <div className="text-center group/stat">
                                                    <p className="text-3xl font-bold bg-gradient-to-br from-blue-600 to-cyan-600 bg-clip-text text-transparent group-hover/stat:scale-110 transition-transform">
                                                        98%
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Taux de satisfaction</p>
                                                </div>
                                                <div className="text-center group/stat">
                                                    <p className="text-3xl font-bold bg-gradient-to-br from-emerald-600 to-green-600 bg-clip-text text-transparent group-hover/stat:scale-110 transition-transform">
                                                        15+
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Centres partenaires</p>
                                                </div>
                                            </div>

                                            {/* Trust Badges with Tooltips */}
                                            <div className="flex items-center gap-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                                                <div className="group/badge relative">
                                                    <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gray-900 dark:bg-gray-700 text-white text-xs px-2 py-1 rounded opacity-0 group-hover/badge:opacity-100 transition-opacity">
                                                        Certification RGPD
                                                    </span>
                                                </div>
                                                <div className="group/badge relative">
                                                    <Activity className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gray-900 dark:bg-gray-700 text-white text-xs px-2 py-1 rounded opacity-0 group-hover/badge:opacity-100 transition-opacity">
                                                        Agrément HDS
                                                    </span>
                                                </div>
                                                <div className="group/badge relative">
                                                    <Heart className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                                                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-gray-900 dark:bg-gray-700 text-white text-xs px-2 py-1 rounded opacity-0 group-hover/badge:opacity-100 transition-opacity">
                                                        Certification ISO 13485
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side - Login Form */}
                            <div className="relative">
                                {/* Decorative Rings */}
                                <div className="absolute -inset-4 bg-gradient-to-r from-rose-500/20 to-amber-500/20 rounded-[40px] blur-2xl animate-pulse" />
                                <div className="absolute -inset-2 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-[36px] blur-xl animate-pulse delay-700" />

                                <div className="relative bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/30 dark:border-gray-800/30 overflow-hidden group">
                                    {/* Decorative Top Bar */}
                                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-700" />

                                    {/* Background Pattern */}
                                    <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
                                         style={{
                                             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 5 L55 30 L30 55 L5 30 Z' fill='none' stroke='currentColor' stroke-width='0.5'/%3E%3C/svg%3E")`,
                                             backgroundSize: '60px 60px'
                                         }} />

                                    {/* Form Header with Animation */}
                                    <div className="text-center mb-8 relative">
                                        <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-gradient-to-br from-rose-600 to-amber-600 text-white shadow-xl shadow-rose-500/30 mb-4 transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                                            <Flame className="h-10 w-10" />
                                        </div>
                                        <h2 className="text-3xl font-bold bg-gradient-to-br from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                                            Accès Professionnel
                                        </h2>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 flex items-center justify-center gap-2">
                                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            Espace sécurisé pour les praticiens
                                        </p>
                                    </div>

                                    {status && (
                                        <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 animate-slideIn">
                                            <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                                                <Heart className="h-4 w-4" />
                                                {status}
                                            </p>
                                        </div>
                                    )}

                                    <form onSubmit={submit} className="space-y-6 relative">
                                        {/* Email Field */}
                                        <div className="space-y-2">
                                            <InputLabel
                                                htmlFor="email"
                                                value="Email professionnel"
                                                className="text-sm font-medium text-gray-700 dark:text-gray-300"
                                            />
                                            <div className="relative group/field">
                                                <div className="absolute inset-0 bg-gradient-to-r from-rose-500/20 to-amber-500/20 rounded-xl blur-xl opacity-0 group-focus-within/field:opacity-100 transition-opacity duration-500" />
                                                <TextInput
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    value={data.email}
                                                    className="relative w-full px-4 py-3 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/20 transition-all duration-200"
                                                    placeholder="medecin@hopital.fr"
                                                    autoComplete="username"
                                                    isFocused={true}
                                                    onChange={(e) => setData('email', e.target.value)}
                                                />
                                            </div>
                                            <InputError message={errors.email} className="mt-1 text-sm text-rose-600 dark:text-rose-400" />
                                        </div>

                                        {/* Password Field */}
                                        <div className="space-y-2">
                                            <InputLabel
                                                htmlFor="password"
                                                value="Mot de passe"
                                                className="text-sm font-medium text-gray-700 dark:text-gray-300"
                                            />
                                            <div className="relative group/field">
                                                <div className="absolute inset-0 bg-gradient-to-r from-rose-500/20 to-amber-500/20 rounded-xl blur-xl opacity-0 group-focus-within/field:opacity-100 transition-opacity duration-500" />
                                                <TextInput
                                                    id="password"
                                                    type="password"
                                                    name="password"
                                                    value={data.password}
                                                    className="relative w-full px-4 py-3 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/20 transition-all duration-200"
                                                    placeholder="••••••••"
                                                    autoComplete="current-password"
                                                    onChange={(e) => setData('password', e.target.value)}
                                                />
                                            </div>
                                            <InputError message={errors.password} className="mt-1 text-sm text-rose-600 dark:text-rose-400" />
                                        </div>

                                        {/* Remember Me & Forgot Password */}
                                        <div className="flex items-center justify-between">
                                            <label className="flex items-center gap-2 cursor-pointer group/checkbox">
                                                <Checkbox
                                                    name="remember"
                                                    checked={data.remember}
                                                    onChange={(e) => setData('remember', e.target.checked)}
                                                    className="rounded-lg border-gray-300 dark:border-gray-600 text-rose-600 focus:ring-rose-500/20"
                                                />
                                                <span className="text-sm text-gray-600 dark:text-gray-400 group-hover/checkbox:text-gray-900 dark:group-hover/checkbox:text-gray-200 transition-colors">
                                                    Se souvenir de moi
                                                </span>
                                            </label>

                                            {canResetPassword && (
                                                <Link
                                                    href={route('password.request')}
                                                    className="text-sm text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 font-medium transition-colors hover:underline"
                                                >
                                                    Mot de passe oublié?
                                                </Link>
                                            )}
                                        </div>

                                        {/* Submit Button */}
                                        <PrimaryButton
                                            className="w-full relative overflow-hidden group/btn bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-rose-500/30 hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                            disabled={processing}
                                        >
                                            <span className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700" />
                                            <span className="relative z-10 flex items-center justify-center gap-2">
                                                {processing ? (
                                                    <>
                                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                        Connexion en cours...
                                                    </>
                                                ) : (
                                                    <>
                                                        Accéder à l'espace médical
                                                        <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                                                    </>
                                                )}
                                            </span>
                                        </PrimaryButton>

                                        {/* Security Notice */}
                                        <div className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200 dark:border-amber-800 group/security hover:shadow-md transition-shadow">
                                            <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mb-1">
                                                    Accès strictement réservé
                                                </p>
                                                <p className="text-xs text-amber-600/80 dark:text-amber-400/80">
                                                    Aux professionnels de santé autorisés. Connexion sécurisée
                                                    et chiffrée selon les normes HDS.
                                                </p>
                                            </div>
                                        </div>

                                        {/* Help Link */}
                                        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                                            Vous rencontrez des difficultés?{' '}
                                            <a href="#" className="text-rose-600 dark:text-rose-400 hover:text-rose-700 font-medium hover:underline group/link">
                                                Contacter le support
                                                <span className="inline-block group-hover/link:translate-x-0.5 transition-transform">→</span>
                                            </a>
                                        </p>
                                    </form>

                                    {/* Mobile App Section */}
                                    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
                                        <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-4">
                                            Téléchargez l'application mobile pour un accès rapide
                                        </p>
                                        <div className="flex justify-center gap-4">
                                            <button className="group/app-btn relative overflow-hidden rounded-xl bg-gray-900 dark:bg-gray-800 px-4 py-2 hover:bg-gray-800 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105">
                                                <span className="flex items-center gap-2">
                                                    <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                                                        <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.52-3.23 0-1.44.66-2.2.47-3.05-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                                                    </svg>
                                                    <span className="text-xs text-white">App Store</span>
                                                </span>
                                            </button>
                                            <button className="group/app-btn relative overflow-hidden rounded-xl bg-gray-900 dark:bg-gray-800 px-4 py-2 hover:bg-gray-800 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105">
                                                <span className="flex items-center gap-2">
                                                    <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                                                        <path d="M3.5 20.5L12 12l-8.5-8.5v17zm17-17L12 12l8.5 8.5v-17zM12 12l8.5-8.5H3.5L12 12z"/>
                                                    </svg>
                                                    <span className="text-xs text-white">Google Play</span>
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="relative z-20 mt-12 text-center">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                © 2024 Brûlure Care - Centre de Traitement des Brûlurs. Tous droits réservés.
                                <br />
                                <span className="text-gray-400">Version 2.0.1 | Dernière mise à jour: Février 2024</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-30px) rotate(5deg); }
                }
                @keyframes float-slow {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-40px) rotate(8deg); }
                }
                @keyframes float-medium {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-25px) rotate(-5deg); }
                }
                @keyframes float-fast {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-15px) rotate(10deg); }
                }
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-float {
                    animation: float 12s ease-in-out infinite;
                }
                .animate-float-slow {
                    animation: float-slow 15s ease-in-out infinite;
                }
                .animate-float-medium {
                    animation: float-medium 10s ease-in-out infinite;
                }
                .animate-float-fast {
                    animation: float-fast 8s ease-in-out infinite;
                }
                .animate-slideIn {
                    animation: slideIn 0.5s ease-out forwards;
                }
                .delay-300 {
                    animation-delay: 0.3s;
                }
                .delay-500 {
                    animation-delay: 0.5s;
                }
                .delay-700 {
                    animation-delay: 0.7s;
                }
                .delay-1000 {
                    animation-delay: 1s;
                }
            `}</style>
        </>
    );
}
