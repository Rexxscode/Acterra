import { Link, router, usePage } from '@inertiajs/react';
import {
    BookOpenCheck,
    Compass,
    Globe,
    Home,
    Info,
    Languages,
    LogOut,
    ShieldCheck,
    Sparkles,
    Users,
    WifiOff,
    X,
} from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { StampModal } from '@/components/passport/StampModal';
import { Button } from '@/components/ui/Button';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useT } from '@/i18n/useT';
import { cn } from '@/lib/utils';
import type { NewStampFlash, SharedProps } from '@/types/models';

interface AppLayoutProps {
    children: ReactNode;
}

function shortDisplayName(fullName: string): string {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length >= 2 && /^(bu|pak|mr|ms|mrs|dr)\.?$/i.test(parts[0])) {
        return `${parts[0]} ${parts[1]}`;
    }
    return parts[0] ?? fullName;
}

export function AppLayout({ children }: AppLayoutProps) {
    const { url, props } = usePage<SharedProps>();
    const { auth, flash, demo_accounts } = props;
    const { t, locale } = useT();
    const isOnline = useOnlineStatus();

    const [demoOpen, setDemoOpen] = useState(false);
    const [activeStamp, setActiveStamp] = useState<NewStampFlash | null>(null);
    const [dismissedFlash, setDismissedFlash] = useState<string | null>(null);
    const demoMenuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (flash.new_stamp) {
            setActiveStamp(flash.new_stamp);
        }
    }, [flash.new_stamp]);

    useEffect(() => {
        setDismissedFlash(null);
    }, [flash.success, flash.error]);

    useEffect(() => {
        if (!demoOpen) return;
        const handleOutside = (event: MouseEvent) => {
            if (demoMenuRef.current && !demoMenuRef.current.contains(event.target as Node)) {
                setDemoOpen(false);
            }
        };
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setDemoOpen(false);
        };
        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [demoOpen]);

    const switchLocale = (nextLocale: 'id' | 'en') => {
        if (nextLocale === locale) {
            return;
        }
        router.post('/locale', { locale: nextLocale }, { preserveScroll: true });
    };

    const switchDemo = (key: 'explorer_id' | 'explorer_intl' | 'admin') => {
        setDemoOpen(false);
        router.post(`/demo-login/${key}`);
    };

    const navItems = [
        { href: '/', label: t.nav.home, icon: Home, match: (u: string) => u === '/' },
        { href: '/missions', label: t.nav.missions, icon: Compass, match: (u: string) => u.startsWith('/missions') },
        { href: '/passport', label: t.nav.passport, icon: BookOpenCheck, match: (u: string) => u.startsWith('/passport') },
        { href: '/teams', label: t.nav.teams, icon: Users, match: (u: string) => u.startsWith('/teams') },
        { href: '/language-hub', label: t.nav.language, icon: Languages, match: (u: string) => u.startsWith('/language-hub') },
        { href: '/about', label: t.nav.about, icon: Info, match: (u: string) => u.startsWith('/about') },
    ];

    // Mobile 5-tab bar: for admins, replace Passport with Mentor Tower so /admin is 1-tap reachable on phones
    const mobileTabs =
        auth.user?.role === 'admin'
            ? [
                  navItems[0],
                  navItems[1],
                  {
                      href: '/admin',
                      label: t.nav.admin,
                      icon: ShieldCheck,
                      match: (u: string) => u.startsWith('/admin'),
                  },
                  navItems[3],
                  navItems[4],
              ]
            : navItems.slice(0, 5);

    const flashMessage = flash.success || flash.error;
    const isErrorFlash = Boolean(flash.error && !flash.success);

    return (
        <div className="flex min-h-screen flex-col bg-surface-bg text-ink-body">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
                {t.nav.skipToContent}
            </a>

            {/* Offline Field Mode Banner */}
            {!isOnline && (
                <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center justify-center gap-2 bg-accent-amber px-4 py-2 text-center text-xs font-semibold text-brand-navy"
                >
                    <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.common.offlineBanner}</span>
                </div>
            )}

            {/* Single-Row Top Header (with Docked Judge Demo Popover — zero content occlusion!) */}
            <header className="sticky top-0 z-40 border-b border-border-hairline bg-surface-card/95 backdrop-blur-sm">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
                    <Link href="/" className="flex shrink-0 items-center gap-2 focus-visible:rounded-md">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-navy text-white">
                            <Compass className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-display text-base font-extrabold tracking-tight text-brand-navy sm:text-lg">
                            ACTERRA
                        </span>
                    </Link>

                    {/* Desktop Links */}
                    <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
                        {navItems.map((item) => {
                            const active = item.match(url);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        'rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-100',
                                        active
                                            ? 'bg-secondary font-semibold text-brand-navy'
                                            : 'text-ink-muted hover:bg-muted hover:text-brand-navy',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                        {auth.user?.role === 'admin' && (
                            <Link
                                href="/admin"
                                aria-current={url.startsWith('/admin') ? 'page' : undefined}
                                className={cn(
                                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-100',
                                    url.startsWith('/admin')
                                        ? 'bg-brand-navy text-white'
                                        : 'bg-accent-amber-soft text-accent-amber-ink hover:bg-amber-200',
                                )}
                            >
                                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                                {t.nav.admin}
                            </Link>
                        )}
                    </nav>

                    {/* Right Controls: Docked Demo Switcher + Language + User */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                        {/* Docked Judge Demo Switcher Popover */}
                        <div ref={demoMenuRef} className="relative">
                            <button
                                type="button"
                                aria-expanded={demoOpen}
                                aria-haspopup="menu"
                                onClick={() => setDemoOpen((prev) => !prev)}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-brand-navy px-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-navy-deep sm:px-3 cursor-pointer"
                            >
                                <Sparkles className="h-3.5 w-3.5 text-accent-amber" aria-hidden="true" />
                                <span className="sm:hidden">{t.common.demoShort}</span>
                                <span className="hidden sm:inline">{t.common.demoBarTitle}</span>
                            </button>

                            {demoOpen && (
                                <div
                                    role="menu"
                                    className="fixed inset-x-4 top-[4.5rem] z-50 rounded-xl border border-brand-navy/20 bg-brand-navy p-4 text-white shadow-xl sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-72"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold">
                                            <Sparkles className="h-4 w-4 text-accent-amber" aria-hidden="true" />
                                            {t.common.demoBarTitle}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setDemoOpen(false)}
                                            aria-label={t.common.close}
                                            className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                                        >
                                            <X className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-300">{t.common.demoSwitchHint}</p>
                                    <div className="mt-3 flex flex-col gap-2">
                                        {demo_accounts.map((account) => {
                                            const isCurrent = auth.user?.name === account.label;
                                            return (
                                                <button
                                                    key={account.key}
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => switchDemo(account.key)}
                                                    className={cn(
                                                        'flex min-h-[44px] items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer',
                                                        isCurrent
                                                            ? 'border-accent-amber bg-accent-amber font-bold text-brand-navy'
                                                            : 'border-white/15 bg-white/5 text-white hover:bg-white/15',
                                                    )}
                                                >
                                                    <span>
                                                        <span className="block font-semibold">{account.label}</span>
                                                        <span
                                                            className={cn(
                                                                'block text-[11px]',
                                                                isCurrent ? 'text-brand-navy/80' : 'text-slate-300',
                                                            )}
                                                        >
                                                            {account.school_name} · {account.country_code}
                                                        </span>
                                                    </span>
                                                    <span className="font-mono text-[10px] uppercase">
                                                        {account.role}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Language Switcher (>=40px touch target on mobile) */}
                        <div
                            role="group"
                            aria-label="Language switcher"
                            className="inline-flex items-center rounded-lg border border-border-hairline bg-surface-bg p-0.5"
                        >
                            <button
                                type="button"
                                onClick={() => switchLocale('id')}
                                aria-pressed={locale === 'id'}
                                className={cn(
                                    'min-h-[38px] min-w-[36px] rounded-md px-2 text-xs font-semibold transition-colors md:min-h-[32px] cursor-pointer',
                                    locale === 'id'
                                        ? 'bg-brand-navy text-white'
                                        : 'text-ink-muted hover:text-brand-navy',
                                )}
                            >
                                ID
                            </button>
                            <button
                                type="button"
                                onClick={() => switchLocale('en')}
                                aria-pressed={locale === 'en'}
                                className={cn(
                                    'min-h-[38px] min-w-[36px] rounded-md px-2 text-xs font-semibold transition-colors md:min-h-[32px] cursor-pointer',
                                    locale === 'en'
                                        ? 'bg-brand-navy text-white'
                                        : 'text-ink-muted hover:text-brand-navy',
                                )}
                            >
                                EN
                            </button>
                        </div>

                        {auth.user ? (
                            <div className="flex items-center gap-1">
                                <Link
                                    href={auth.user.role === 'admin' ? '/admin' : '/passport'}
                                    className="hidden items-center gap-2 rounded-lg border border-border-hairline bg-surface-bg px-3 py-1.5 text-xs font-semibold text-brand-navy hover:bg-secondary sm:inline-flex"
                                >
                                    <span>{shortDisplayName(auth.user.name)}</span>
                                    {auth.user.role === 'admin' ? (
                                        <span className="rounded bg-accent-amber-soft px-1.5 py-0.5 text-[10px] font-bold text-accent-amber-ink">
                                            {t.nav.admin}
                                        </span>
                                    ) : (
                                        <span className="font-mono text-brand-blue tabular-nums">
                                            {auth.user.total_points} {t.common.points}
                                        </span>
                                    )}
                                </Link>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={t.nav.logout}
                                    title={t.nav.logout}
                                    onClick={() => router.post('/logout')}
                                >
                                    <LogOut className="h-4 w-4" aria-hidden="true" />
                                </Button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-1.5">
                                <Button asChild variant="outline" size="sm">
                                    <Link href="/login">{t.nav.login}</Link>
                                </Button>
                                <Button asChild variant="primary" size="sm" className="hidden md:inline-flex">
                                    <Link href="/register">{t.nav.register}</Link>
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* Flash Banner */}
            {flashMessage && dismissedFlash !== flashMessage && (
                <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6">
                    <div
                        role="status"
                        className={cn(
                            'flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium',
                            isErrorFlash
                                ? 'border-red-200 bg-red-50 text-destructive'
                                : 'border-emerald-200 bg-status-success-soft text-status-success-text',
                        )}
                    >
                        <span>{flashMessage}</span>
                        <button
                            type="button"
                            onClick={() => setDismissedFlash(flashMessage)}
                            aria-label={t.common.close}
                            className="inline-flex h-8 w-8 items-center justify-center rounded hover:bg-black/5 cursor-pointer"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main id="main-content" className="flex-1 pb-24 lg:pb-12">
                {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-border-hairline bg-surface-card pb-24 lg:pb-8">
                <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-navy text-white">
                            <Globe className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="font-display text-sm font-extrabold text-brand-navy">
                                ACTERRA — Make Actions Matter
                            </p>
                            <p className="text-xs text-ink-muted">{t.common.footerSubtitle}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
                        <Link href="/about" className="inline-flex min-h-[40px] items-center px-2 hover:text-brand-navy">
                            {t.nav.about}
                        </Link>
                        <Link
                            href="/missions"
                            className="inline-flex min-h-[40px] items-center px-2 hover:text-brand-navy"
                        >
                            {t.nav.missions}
                        </Link>
                        <Link
                            href="/language-hub"
                            className="inline-flex min-h-[40px] items-center px-2 hover:text-brand-navy"
                        >
                            {t.nav.language}
                        </Link>
                        <Link href="/teams" className="inline-flex min-h-[40px] items-center px-2 hover:text-brand-navy">
                            {t.nav.teams}
                        </Link>
                    </div>
                </div>
            </footer>

            {/* Mobile Fixed 5-Tab Bottom Navigation (>= 48px touch targets) */}
            <nav
                aria-label="Mobile navigation"
                className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border-hairline bg-surface-card lg:hidden"
            >
                {mobileTabs.map((item) => {
                    const Icon = item.icon;
                    const active = item.match(url);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                                'flex min-h-[58px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors',
                                active ? 'font-semibold text-brand-blue' : 'text-ink-muted hover:text-brand-navy',
                            )}
                        >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                            <span className="truncate">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Stamp Celebration Modal */}
            <StampModal stamp={activeStamp} onClose={() => setActiveStamp(null)} />
        </div>
    );
}
