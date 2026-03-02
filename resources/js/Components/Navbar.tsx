import { Link } from '@inertiajs/react';
import { Bell, ChevronDown, Menu, Moon, Sun, UserCircle2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type AuthUser = {
    name: string;
    email?: string | null;
    role?: string | null;
    is_admin?: boolean;
} | null;

type NotificationItem = {
    id: string;
    title: string;
    message: string;
    tone: 'info' | 'success' | 'warning' | 'danger';
    time: string;
};

type NavbarProps = {
    title: string;
    authUser: AuthUser;
    darkMode: boolean;
    onToggleTheme: () => void;
    onOpenSidebar: () => void;
    onLogout: () => void;
    notifications?: NotificationItem[];
};

const roleLabels: Record<string, string> = {
    chef_service: 'Chef de service',
    reanimateur: 'Reanimateur',
    chirurgien: 'Chirurgien',
    infirmier: 'Infirmier',
    secretaire: 'Secretaire',
    interne: 'Interne',
};

const toneClasses: Record<NotificationItem['tone'], string> = {
    info: 'border-blue-200 bg-blue-50 dark:border-blue-700/40 dark:bg-blue-500/10',
    success: 'border-emerald-200 bg-emerald-50 dark:border-emerald-700/40 dark:bg-emerald-500/10',
    warning: 'border-amber-200 bg-amber-50 dark:border-amber-700/40 dark:bg-amber-500/10',
    danger: 'border-red-200 bg-red-50 dark:border-red-700/40 dark:bg-red-500/10',
};

export default function Navbar({
    title,
    authUser,
    darkMode,
    onToggleTheme,
    onOpenSidebar,
    onLogout,
    notifications = [],
}: NavbarProps) {
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const notificationRef = useRef<HTMLDivElement | null>(null);
    const profileRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (notificationRef.current && !notificationRef.current.contains(target)) {
                setNotificationOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(target)) {
                setProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const initials = useMemo(() => {
        if (!authUser?.name) {
            return 'U';
        }

        return authUser.name
            .split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    }, [authUser?.name]);

    return (
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onOpenSidebar}
                        className="rounded-lg border border-slate-300 p-2 text-slate-700 transition hover:border-red-500 hover:text-red-600 dark:border-slate-700 dark:text-slate-100 lg:hidden"
                        aria-label="Ouvrir la navigation"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    <div className="min-w-0">
                        <h1 className="truncate font-display text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
                            {title}
                        </h1>
                        {authUser?.role ? (
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {roleLabels[authUser.role] ?? authUser.role}
                            </p>
                        ) : null}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        className="rounded-lg border border-slate-300 p-2 text-slate-700 transition hover:border-red-500 hover:text-red-600 dark:border-slate-700 dark:text-slate-100 dark:hover:border-red-400 dark:hover:text-red-300"
                        aria-label="Changer le theme"
                    >
                        {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                    </button>

                    <div className="relative" ref={notificationRef}>
                        <button
                            type="button"
                            onClick={() => setNotificationOpen((state) => !state)}
                            className="relative rounded-lg border border-slate-300 p-2 text-slate-700 transition hover:border-red-500 hover:text-red-600 dark:border-slate-700 dark:text-slate-100 dark:hover:border-red-400 dark:hover:text-red-300"
                            aria-label="Notifications"
                        >
                            <Bell className="h-5 w-5" />
                            {notifications.length > 0 ? (
                                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
                                    {notifications.length}
                                </span>
                            ) : null}
                        </button>

                        {notificationOpen ? (
                            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                                <p className="mb-2 text-sm font-semibold">Notifications</p>
                                <div className="max-h-80 space-y-2 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <p className="rounded-lg border border-slate-200 px-3 py-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                                            Aucune notification recente.
                                        </p>
                                    ) : (
                                        notifications.map((item) => (
                                            <div
                                                key={item.id}
                                                className={`rounded-lg border px-3 py-2 ${toneClasses[item.tone]}`}
                                            >
                                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                                    {item.title}
                                                </p>
                                                <p className="text-xs text-slate-600 dark:text-slate-300">
                                                    {item.message}
                                                </p>
                                                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                                    {item.time}
                                                </p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ) : null}
                    </div>

                    <div className="relative" ref={profileRef}>
                        <button
                            type="button"
                            onClick={() => setProfileOpen((state) => !state)}
                            className="flex items-center gap-2 rounded-lg border border-slate-300 px-2 py-1 text-slate-700 transition hover:border-red-500 hover:text-red-600 dark:border-slate-700 dark:text-slate-100 dark:hover:border-red-400 dark:hover:text-red-300"
                            aria-label="Menu profil"
                        >
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-100">
                                {initials}
                            </span>
                            <UserCircle2 className="hidden h-5 w-5 sm:block" />
                            <ChevronDown className="h-4 w-4" />
                        </button>

                        {profileOpen ? (
                            <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                                <div className="rounded-lg px-3 py-2">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                        {authUser?.name ?? 'Utilisateur'}
                                    </p>
                                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                        {authUser?.email ?? ''}
                                    </p>
                                </div>
                                <div className="my-1 border-t border-slate-200 dark:border-slate-700" />
                                <Link
                                    href={route('profile.edit')}
                                    onClick={() => setProfileOpen(false)}
                                    className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    Mon profil
                                </Link>
                                <button
                                    type="button"
                                    onClick={onLogout}
                                    className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/10"
                                >
                                    Deconnexion
                                </button>
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </header>
    );
}
