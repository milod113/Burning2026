import { Link } from '@inertiajs/react';
import {
    Activity,
    BedDouble,
    CalendarDays,
    ClipboardList,
    FileText,
    FlaskConical,
    FolderHeart,
    HeartPulse,
    House,
    Images,
    LayoutGrid,
    type LucideIcon,
    Pill,
    Scan,
    Search,
    Settings,
    Syringe,
    Users,
    UserSquare2,
    Waves,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type AuthUser = {
    name: string;
    role?: string | null;
    is_admin?: boolean;
    has_full_privileges?: boolean;
} | null;

type SidebarProps = {
    authUser: AuthUser;
    url: string;
    onNavigate: () => void;
};

type NavRole = 'all' | 'full' | 'secretaire' | 'reanimateur' | 'chirurgien' | 'infirmier' | 'interne';

type NavLink = {
    href: string;
    label: string;
    icon: LucideIcon;
    roles: NavRole[];
    implemented?: boolean;
};

type NavSection = {
    key: string;
    label: string;
    icon: LucideIcon;
    links: NavLink[];
};

const navSections: NavSection[] = [
    {
        key: 'workspace',
        label: 'Workspace',
        icon: LayoutGrid,
        links: [
            { href: '/dashboard', label: 'Tableau de bord', icon: House, roles: ['all'], implemented: true },
            { href: '/admin/users', label: 'Utilisateurs', icon: Users, roles: ['full'], implemented: true },
{ href: '/appointments', label: 'Rendez-vous', icon: CalendarDays, roles: ['chirurgien', 'full'], implemented: true },            {
                href: '/modules/calendar',
                label: 'Calendrier',
                icon: CalendarDays,
                roles: ['secretaire', 'reanimateur', 'chirurgien', 'infirmier', 'interne', 'full'],
            },
        ],
    },
    {
        key: 'patients',
        label: 'Patients & Sejour',
        icon: UserSquare2,
        links: [
            {
                href: '/secretariat/admissions',
                label: 'Admissions Patients',
                icon: ClipboardList,
                roles: ['secretaire', 'full'],
                implemented: true,
            },
            {
                href: '/patients',
                label: 'Patients',
                icon: Users,
                roles: ['secretaire', 'reanimateur', 'chirurgien', 'full'],
                implemented: true,
            },
            {
                href: '/hospitalisations',
                label: 'Hospitalisations',
                icon: BedDouble,
                roles: ['secretaire', 'reanimateur', 'chirurgien', 'infirmier', 'interne', 'full'],
                implemented: true,
            },
            {
                href: '/modules/sortie-history',
                label: 'Historique sorties',
                icon: FileText,
                roles: ['secretaire', 'full'],
            },
            {
                href: '/modules/observations',
                label: 'Observations',
                icon: Activity,
                roles: ['reanimateur', 'chirurgien', 'infirmier', 'interne', 'full'],
                implemented: true,
            },
        ],
    },
    {
        key: 'burn-care',
        label: 'Burn Care',
        icon: HeartPulse,
        links: [
            {
                href: '/dashboard/chirurgie',
                label: 'Chirurgie',
                icon: Syringe,
                roles: ['chirurgien', 'full'],
                implemented: true,
            },
            {
                href: '/modules/brulures',
                label: 'Brulures',
                icon: FolderHeart,
                roles: ['chirurgien', 'reanimateur', 'interne', 'full'],
                implemented: true,
            },
            {
                href: '/modules/classifications',
                label: 'Classifications',
                icon: FileText,
                roles: ['chirurgien', 'reanimateur', 'interne', 'full'],
                implemented: true,
            },
            {
                href: '/modules/photos-initiales',
                label: 'Photos initiales',
                icon: Images,
                roles: ['chirurgien', 'infirmier', 'full'],
                implemented: true,
            },
            {
                href: '/modules/evaluation-initiale',
                label: 'Evaluation initiale',
                icon: ClipboardList,
                roles: ['chirurgien', 'reanimateur', 'infirmier', 'interne', 'full'],
                implemented: true,
            },
            {
                href: '/modules/evaluation-respiratoire',
                label: 'Evaluation respiratoire',
                icon: Waves,
                roles: ['reanimateur', 'interne', 'full'],
                implemented: true,
            },
            {
                href: '/dashboard/reanimation',
                label: 'Reanimation',
                icon: HeartPulse,
                roles: ['reanimateur', 'interne', 'full'],
                implemented: true,
            },
            {
                href: '/dashboard/infirmier',
                label: 'Saisie infirmiere',
                icon: Activity,
                roles: ['infirmier', 'full'],
                implemented: true,
            },
        ],
    },
    {
        key: 'diagnostics',
        label: 'Diagnostics',
        icon: FlaskConical,
        links: [
            {
                href: '/modules/creatinine',
                label: 'Creatinine',
                icon: FlaskConical,
                roles: ['reanimateur', 'interne', 'full'],
            },
            {
                href: '/modules/bilans',
                label: 'Bilans',
                icon: FlaskConical,
                roles: ['reanimateur', 'chirurgien', 'interne', 'full'],
            },
            {
                href: '/modules/demande-imagerie',
                label: 'Demande imagerie',
                icon: Scan,
                roles: ['reanimateur', 'chirurgien', 'interne', 'full'],
            },
            {
                href: '/modules/imageries',
                label: 'Imageries',
                icon: Images,
                roles: ['reanimateur', 'chirurgien', 'interne', 'full'],
            },
        ],
    },
    {
        key: 'therapeutique',
        label: 'Therapeutique',
        icon: Pill,
        links: [
            {
                href: '/modules/prescriptions',
                label: 'Prescriptions',
                icon: Pill,
                roles: ['reanimateur', 'chirurgien', 'interne', 'full'],
            },
            {
                href: '/modules/details-prescriptions',
                label: 'Details prescriptions',
                icon: FileText,
                roles: ['reanimateur', 'chirurgien', 'interne', 'full'],
            },
            {
                href: '/modules/medicaments',
                label: 'Medicaments',
                icon: Pill,
                roles: ['reanimateur', 'chirurgien', 'interne', 'full'],
            },
            {
                href: '/modules/familles-medicaments',
                label: 'Familles medicaments',
                icon: FolderHeart,
                roles: ['reanimateur', 'chirurgien', 'interne', 'full'],
            },
            {
                href: '/modules/acte-categories',
                label: 'Categories actes',
                icon: FileText,
                roles: ['reanimateur', 'chirurgien', 'full'],
            },
            {
                href: '/modules/acte-types',
                label: 'Types actes',
                icon: FileText,
                roles: ['reanimateur', 'chirurgien', 'full'],
            },
        ],
    },
    {
        key: 'ressources',
        label: 'Ressources',
        icon: Settings,
        links: [
            {
                href: '/modules/salles',
                label: 'Salles',
                icon: Settings,
                roles: ['secretaire', 'reanimateur', 'chirurgien', 'full'],
                implemented: true,
            },
            {
                href: '/modules/lits',
                label: 'Lits',
                icon: BedDouble,
                roles: ['secretaire', 'reanimateur', 'chirurgien', 'full'],
                implemented: true,
            },
            {
                href: '/modules/services',
                label: 'Services',
                icon: Settings,
                roles: ['secretaire', 'reanimateur', 'chirurgien', 'full'],
            },
            {
                href: '/modules/type-services',
                label: 'Types services',
                icon: Settings,
                roles: ['secretaire', 'reanimateur', 'chirurgien', 'full'],
            },
            {
                href: '/modules/corps',
                label: 'Corps',
                icon: Users,
                roles: ['reanimateur', 'chirurgien', 'full'],
            },
            {
                href: '/modules/grades',
                label: 'Grades',
                icon: Settings,
                roles: ['reanimateur', 'chirurgien', 'full'],
            },
            {
                href: '/modules/personnes',
                label: 'Personnes',
                icon: Users,
                roles: ['secretaire', 'reanimateur', 'chirurgien', 'full'],
            },
            {
                href: '/profile',
                label: 'Profil',
                icon: Users,
                roles: ['all'],
                implemented: true,
            },
        ],
    },
];

const normalizePath = (path: string): string => {
    const value = `/${path.replace(/^\/+/, '')}`.replace(/\/+$/, '');
    return value === '' ? '/' : value;
};

const isActivePath = (currentUrl: string, itemUrl: string): boolean => {
    const current = normalizePath(currentUrl.split('?')[0] ?? '/');
    const item = normalizePath(itemUrl);

    return current === item || (item !== '/' && current.startsWith(`${item}/`));
};

export default function Sidebar({ authUser, url, onNavigate }: SidebarProps) {
    const [query, setQuery] = useState('');
    const isAdmin = Boolean(authUser?.is_admin);
    const hasFullPrivileges = Boolean(authUser?.has_full_privileges);
    const role = authUser?.role ?? null;

    const canAccess = (roles: NavRole[]): boolean => {
        if (roles.includes('all')) {
            return true;
        }

        if (hasFullPrivileges && roles.includes('full')) {
            return true;
        }

        return role ? roles.includes(role as NavRole) : false;
    };

    const visibleSections = useMemo(() => {
        const term = query.trim().toLowerCase();

        return navSections
            .map((section) => {
                const allowedLinks = section.links.filter((link) => {
                    if (!canAccess(link.roles)) {
                        return false;
                    }

                    if (!term) {
                        return true;
                    }

                    return link.label.toLowerCase().includes(term);
                });

                return {
                    ...section,
                    links: allowedLinks,
                    isExpandedByActivePath: allowedLinks.some((link) => isActivePath(url, link.href)),
                };
            })
            .filter((section) => section.links.length > 0);
    }, [query, role, hasFullPrivileges, url]);

    const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

    useEffect(() => {
        setOpenSections((current) =>
            visibleSections.reduce((accumulator, section) => {
                accumulator[section.key] = current[section.key] ?? section.isExpandedByActivePath;
                return accumulator;
            }, {} as Record<string, boolean>),
        );
    }, [visibleSections]);

    const toggleSection = (key: string): void => {
        setOpenSections((current) => ({
            ...current,
            [key]: !current[key],
        }));
    };

    return (
        <div className="flex h-full flex-col">
            <div className="border-b border-slate-200 px-5 py-5 dark:border-slate-800">
                <p className="font-display text-xs uppercase tracking-[0.3em] text-red-600 dark:text-red-400">
                    Service Brules
                </p>
                <p className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">Brulure 2027</p>
                {authUser ? (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {authUser.name} {isAdmin ? '(Admin)' : ''}
                    </p>
                ) : null}
                <label className="mt-4 flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    <Search className="h-3.5 w-3.5" />
                    <input
                        type="text"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Rechercher un module"
                        className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                </label>
            </div>

            <nav className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {visibleSections.map((section) => {
                    const SectionIcon = section.icon;
                    const isOpen = query.trim() !== '' ? true : Boolean(openSections[section.key] ?? section.isExpandedByActivePath);

                    return (
                        <section key={section.key} className="rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                            <button
                                type="button"
                                onClick={() => toggleSection(section.key)}
                                className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
                            >
                                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                                    <SectionIcon className="h-4 w-4" />
                                    {section.label}
                                </span>
                                <span className={`text-xs text-slate-500 transition-transform dark:text-slate-400 ${isOpen ? 'rotate-90' : ''}`}>
                                    &gt;
                                </span>
                            </button>

                            {isOpen ? (
                                <div className="space-y-1 px-2 pb-2">
                                    {section.links.map((link) => {
                                        const LinkIcon = link.icon;
                                        const active = isActivePath(url, link.href);

                                        return (
                                            <Link
                                                key={link.href}
                                                href={link.href}
                                                onClick={onNavigate}
                                                className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                                    active
                                                        ? 'bg-red-600 text-white shadow-md shadow-red-500/25'
                                                        : 'text-slate-700 hover:bg-slate-200/80 dark:text-slate-200 dark:hover:bg-slate-800'
                                                }`}
                                            >
                                                <span className="flex items-center gap-2">
                                                    <LinkIcon className="h-4 w-4" />
                                                    {link.label}
                                                </span>
                                                {link.implemented ? (
                                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                        active
                                                            ? 'bg-white/20 text-white'
                                                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                                    }`}>
                                                        OK
                                                    </span>
                                                ) : null}
                                            </Link>
                                        );
                                    })}
                                </div>
                            ) : null}
                        </section>
                    );
                })}
            </nav>
        </div>
    );
}
