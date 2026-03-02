import { useForm, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import Sidebar from '@/Components/Sidebar';
import Navbar from '@/Components/Navbar';

export default function AppLayout({ title, children }) {
    const { url, props } = usePage();
    const [darkMode, setDarkMode] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const authUser = props.auth?.user;
    const logoutForm = useForm({});

    useEffect(() => {
        const persisted = localStorage.getItem('burns-theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialDark = persisted ? persisted === 'dark' : prefersDark;
        setDarkMode(initialDark);
    }, []);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
        localStorage.setItem('burns-theme', darkMode ? 'dark' : 'light');
    }, [darkMode]);

    const flashSuccess = useMemo(() => props.flash?.success, [props.flash?.success]);
    const flashError = useMemo(() => props.flash?.error, [props.flash?.error]);
    const notifications = useMemo(() => {
        const items = [];

        if (flashError) {
            items.push({
                id: 'flash-error',
                title: 'Alerte systeme',
                message: flashError,
                tone: 'danger',
                time: 'Maintenant',
            });
        }

        if (flashSuccess) {
            items.push({
                id: 'flash-success',
                title: 'Mise a jour',
                message: flashSuccess,
                tone: 'success',
                time: 'Maintenant',
            });
        }

        return items;
    }, [flashError, flashSuccess]);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
            <div className="flex min-h-screen">
                <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-slate-950/90 lg:block">
                    <Sidebar
                        authUser={authUser}
                        url={url}
                        onNavigate={() => null}
                    />
                </aside>

                <div
                    className={`fixed inset-0 z-40 bg-slate-950/60 transition-opacity lg:hidden ${
                        sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                />

                <aside
                    className={`fixed inset-y-0 left-0 z-50 w-72 transform border-r border-slate-200 bg-white/95 transition-transform dark:border-slate-800 dark:bg-slate-950/95 lg:hidden ${
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                >
                    <Sidebar
                        authUser={authUser}
                        url={url}
                        onNavigate={() => setSidebarOpen(false)}
                    />
                </aside>

                <div className="min-w-0 flex-1">
                    <Navbar
                        title={title}
                        authUser={authUser}
                        darkMode={darkMode}
                        onToggleTheme={() => setDarkMode((value) => !value)}
                        onOpenSidebar={() => setSidebarOpen(true)}
                        onLogout={() => logoutForm.post(route('logout'))}
                        notifications={notifications}
                    />

                    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
                        {flashSuccess ? (
                            <div className="rounded-xl border border-emerald-300 bg-emerald-100/70 px-4 py-3 text-sm font-semibold text-emerald-800 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-200">
                                {flashSuccess}
                            </div>
                        ) : null}
                        {flashError ? (
                            <div className="rounded-xl border border-red-300 bg-red-100/70 px-4 py-3 text-sm font-semibold text-red-800 dark:border-red-500/50 dark:bg-red-500/15 dark:text-red-200">
                                {flashError}
                            </div>
                        ) : null}
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
