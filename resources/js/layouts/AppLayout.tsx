import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeftRight,
    BookOpenCheck,
    Compass,
    Home,
    Info,
    Languages,
    LogOut,
    ShieldCheck,
    User,
    Users,
    Wifi,
    WifiOff,
    X,
} from 'lucide-react';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AuthSkyBackdrop } from '@/components/auth/AuthSkyBackdrop';
import { AuthFlightOverlay } from '@/components/auth/AuthFlightOverlay';
import { BrandIcon, BrandLockup } from '@/components/brand/Logo';
import { StampModal } from '@/components/passport/StampModal';
import { Button } from '@/components/ui/Button';
import { countryLabel } from '@/components/ui/CategoryBadge';
import { FlightScrollbar } from '@/components/ui/FlightScrollbar';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useT } from '@/i18n/useT';
import { initAos } from '@/lib/aos';
import { cn } from '@/lib/utils';
import type { NewStampFlash, SharedProps } from '@/types/models';

interface AppLayoutProps {
    children: ReactNode;
}

let lastKnownMobileTabIndex: number | null = null;
let lastKnownDesktopTabIndex: number | null = null;

function shortDisplayName(fullName: string): string {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length >= 2 && /^(bu|pak|mr|ms|mrs|dr)\.?$/i.test(parts[0])) {
        return `${parts[0]} ${parts[1]}`;
    }
    return parts[0] ?? fullName;
}

function getInitials(fullName: string): string {
    const parts = fullName.trim().split(/\s+/);
    return parts
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('');
}

export function AppLayout({ children }: AppLayoutProps) {
    const { url, props } = usePage<SharedProps>();
    const pathname = url.split('?')[0];
    const isAuthFlightRoute = pathname === '/login' || pathname === '/register';
    const { auth, flash, demo_accounts } = props;
    const { t, locale } = useT();
    const isOnline = useOnlineStatus();

    const [demoOpen, setDemoOpen] = useState(false);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const [switchingDemoKey, setSwitchingDemoKey] = useState<string | null>(null);
    const [activeStamp, setActiveStamp] = useState<NewStampFlash | null>(null);
    const [dismissedFlash, setDismissedFlash] = useState<string | null>(null);
    const [showOnlineToast, setShowOnlineToast] = useState(false);

    const demoMenuRef = useRef<HTMLDivElement | null>(null);
    const accountMenuRef = useRef<HTMLDivElement | null>(null);
    const desktopItemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
    const wasOfflineRef = useRef(false);

    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.lang = locale;
        }
    }, [locale]);

    useEffect(() => {
        initAos();
    }, [url]);

    useEffect(() => {
        if (!isOnline) {
            wasOfflineRef.current = true;
            setShowOnlineToast(false);
            return;
        }
        if (wasOfflineRef.current) {
            wasOfflineRef.current = false;
            setShowOnlineToast(true);
            const timer = window.setTimeout(() => setShowOnlineToast(false), 4500);
            return () => window.clearTimeout(timer);
        }
    }, [isOnline]);

    useEffect(() => {
        if (flash.new_stamp) {
            setActiveStamp(flash.new_stamp);
        }
    }, [flash.new_stamp]);

    useEffect(() => {
        setDismissedFlash(null);
    }, [flash.success, flash.error]);

    useEffect(() => {
        if (!demoOpen && !accountMenuOpen) return;
        const handleOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (demoOpen && demoMenuRef.current && !demoMenuRef.current.contains(target)) {
                setDemoOpen(false);
            }
            if (accountMenuOpen && accountMenuRef.current && !accountMenuRef.current.contains(target)) {
                setAccountMenuOpen(false);
            }
        };
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setDemoOpen(false);
                setAccountMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [demoOpen, accountMenuOpen]);

    const switchLocale = (nextLocale: 'id' | 'en') => {
        if (nextLocale === locale) {
            return;
        }
        router.post('/locale', { locale: nextLocale }, { preserveScroll: true });
    };

    const switchDemo = (key: 'explorer_id' | 'explorer_intl' | 'admin') => {
        setSwitchingDemoKey(key);
        router.post(
            `/demo-login/${key}`,
            {},
            {
                onFinish: () => {
                    setSwitchingDemoKey(null);
                    setDemoOpen(false);
                },
            },
        );
    };

    const handleLogout = () => {
        setAccountMenuOpen(false);
        router.post('/logout');
    };

    const navItems = [
        { href: '/', label: t.nav.home, icon: Home, match: (u: string) => u === '/' },
        { href: '/missions', label: t.nav.missions, icon: Compass, match: (u: string) => u.startsWith('/missions') },
        { href: '/passport', label: t.nav.passport, icon: BookOpenCheck, match: (u: string) => u.startsWith('/passport') },
        { href: '/teams', label: t.nav.teams, icon: Users, match: (u: string) => u.startsWith('/teams') },
        { href: '/language-hub', label: t.nav.language, icon: Languages, match: (u: string) => u.startsWith('/language-hub') },
        { href: '/about', label: t.nav.about, icon: Info, match: (u: string) => u.startsWith('/about') },
    ];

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

    const activeMobileIndex = mobileTabs.findIndex((item) => item.match(url));
    const [indicatorIndex, setIndicatorIndex] = useState<number>(() => lastKnownMobileTabIndex ?? activeMobileIndex);

    useEffect(() => {
        const previous = lastKnownMobileTabIndex;
        lastKnownMobileTabIndex = activeMobileIndex;
        if (previous === null || previous === activeMobileIndex) {
            setIndicatorIndex(activeMobileIndex);
            return;
        }
        const frame = window.requestAnimationFrame(() => setIndicatorIndex(activeMobileIndex));
        return () => window.cancelAnimationFrame(frame);
    }, [activeMobileIndex]);

    const desktopItems =
        auth.user?.role === 'admin'
            ? [
                  ...navItems,
                  {
                      href: '/admin',
                      label: t.nav.admin,
                      icon: ShieldCheck,
                      match: (u: string) => u.startsWith('/admin'),
                  },
              ]
            : navItems;
    const activeDesktopIndex = desktopItems.findIndex((item) => item.match(url));
    const [desktopCapsule, setDesktopCapsule] = useState<{ left: number; width: number } | null>(null);
    const [desktopCapsuleReady, setDesktopCapsuleReady] = useState(false);

    useLayoutEffect(() => {
        const items = desktopItemRefs.current;
        const measure = (el: HTMLElement) => ({ left: el.offsetLeft, width: el.offsetWidth });
        const activeEl = activeDesktopIndex >= 0 ? items[activeDesktopIndex] : null;
        const previousIndex = lastKnownDesktopTabIndex;
        lastKnownDesktopTabIndex = activeDesktopIndex;

        if (!activeEl) {
            setDesktopCapsule(null);
            return;
        }

        const target = measure(activeEl);
        const previousEl = previousIndex !== null && previousIndex >= 0 ? items[previousIndex] : null;
        let frame: number | undefined;

        if (previousEl && previousIndex !== activeDesktopIndex) {
            setDesktopCapsuleReady(false);
            setDesktopCapsule(measure(previousEl));
            frame = window.requestAnimationFrame(() => {
                setDesktopCapsuleReady(true);
                setDesktopCapsule(target);
            });
        } else {
            setDesktopCapsuleReady(true);
            setDesktopCapsule(target);
        }

        const handleResize = () => {
            const el = activeDesktopIndex >= 0 ? desktopItemRefs.current[activeDesktopIndex] : null;
            if (el) {
                setDesktopCapsule(measure(el));
            }
        };
        window.addEventListener('resize', handleResize);

        return () => {
            if (frame !== undefined) {
                window.cancelAnimationFrame(frame);
            }
            window.removeEventListener('resize', handleResize);
        };
    }, [activeDesktopIndex, url, locale, auth.user?.role]);

    const flashMessage = flash.success || flash.error;
    const isErrorFlash = Boolean(flash.error && !flash.success);

    return (
        <div className="relative isolate flex min-h-dvh flex-col bg-surface-bg text-ink-body">
            {isAuthFlightRoute && <AuthSkyBackdrop />}
            <a
                href="#main-content"
                className="no-print sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand-navy focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
            >
                {t.nav.skipToContent}
            </a>

            {/* Offline Field Mode Banner */}
            {!isOnline && (
                <div
                    role="status"
                    aria-live="polite"
                    className="no-print motion-flash flex items-center justify-center gap-2 bg-accent-amber px-4 py-2 text-center text-xs font-medium text-brand-navy"
                >
                    <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>{t.common.offlineBanner}</span>
                </div>
            )}

            {/* Online Restored Banner */}
            {isOnline && showOnlineToast && (
                <div
                    role="status"
                    aria-live="polite"
                    className="no-print motion-flash flex items-center justify-center gap-2 bg-status-success-fill px-4 py-2 text-center text-xs font-medium text-white"
                >
                    <Wifi className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>{t.common.onlineRestored}</span>
                </div>
            )}

            {/* Quiet Top Header (320px & 200% zoom reflow-safe) */}
            <header className="no-print sticky top-0 z-40 border-b border-border-hairline bg-surface-card/95 backdrop-blur-sm">
                <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-2 px-3 py-2 sm:gap-x-4 sm:px-6">
                    <Link
                        href="/"
                        aria-label="ACTERRA — Make Actions Matter"
                        className="flex min-h-11 shrink-0 items-center rounded-md text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                        <BrandLockup className="h-7 w-auto sm:h-8" />
                    </Link>

                    {/* Desktop Links */}
                    <nav
                        aria-label={t.nav.mainNavLabel}
                        className="relative hidden items-center gap-0.5 rounded-full bg-surface-card/90 p-1.5 backdrop-blur-xl lg:flex"
                    >
                        {desktopCapsule && activeDesktopIndex >= 0 && (
                            <span
                                aria-hidden="true"
                                className="motion-nav-capsule pointer-events-none absolute top-1/2 left-0 h-9 rounded-full bg-brand-navy"
                                style={{
                                    width: desktopCapsule.width,
                                    transform: `translate(${desktopCapsule.left}px, -50%)`,
                                    transition: desktopCapsuleReady ? undefined : 'none',
                                }}
                            />
                        )}
                        {desktopItems.map((item, index) => {
                            const active = index === activeDesktopIndex;
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    ref={(el) => {
                                        desktopItemRefs.current[index] = el as HTMLAnchorElement | null;
                                    }}
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        'motion-dock-tab relative z-10 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-2 text-sm transition-[color,transform] duration-200 active:scale-95 motion-reduce:active:scale-100',
                                        active ? 'font-medium text-white' : 'text-ink-muted hover:text-brand-navy',
                                    )}
                                >
                                    {item.href === '/admin' && (
                                        <Icon
                                            className="motion-dock-tab-icon h-4 w-4"
                                            strokeWidth={1.6}
                                            aria-hidden="true"
                                        />
                                    )}
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right Controls: Quiet Demo Switcher + Language + User/Auth */}
                    <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
                        {/* Quiet Docked Demo Switcher */}
                        {demo_accounts.length > 0 && (
                        <div ref={demoMenuRef} className="relative">
                            <button
                                type="button"
                                aria-expanded={demoOpen}
                                aria-haspopup="dialog"
                                onClick={() => {
                                    setAccountMenuOpen(false);
                                    setDemoOpen((prev) => !prev);
                                }}
                                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border-hairline bg-surface-card px-2.5 text-xs font-medium text-ink-body transition-colors duration-150 hover:bg-secondary hover:text-brand-navy sm:px-3 lg:min-h-9 cursor-pointer"
                            >
                                <ArrowLeftRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                <span className="sm:hidden">{t.common.demoShort}</span>
                                <span className="hidden sm:inline">{t.common.demoBarTitle}</span>
                            </button>

                            {demoOpen && (
                                <div
                                    role="dialog"
                                    aria-label={t.common.demoBarTitle}
                                    className="motion-popover fixed inset-x-4 top-16 z-50 rounded-2xl bg-brand-navy p-4 text-white shadow-[0_8px_24px_rgba(16,38,76,0.22)] sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-80"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-display text-sm font-semibold">{t.common.demoBarTitle}</span>
                                        <button
                                            type="button"
                                            onClick={() => setDemoOpen(false)}
                                            aria-label={t.common.close}
                                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-flap-muted transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                                        >
                                            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        </button>
                                    </div>
                                    <p className="mt-1 text-xs text-flap-muted">{t.common.demoSwitchHint}</p>
                                    <div className="mt-3 flex flex-col gap-2">
                                        {demo_accounts.map((account) => {
                                            const isCurrent = auth.user?.name === account.label;
                                            const isBusy = switchingDemoKey === account.key;
                                            return (
                                                <button
                                                    key={account.key}
                                                    type="button"
                                                    disabled={switchingDemoKey !== null}
                                                    onClick={() => switchDemo(account.key)}
                                                    className={cn(
                                                        'flex min-h-12 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors duration-150 cursor-pointer disabled:opacity-60',
                                                        isCurrent
                                                            ? 'border-accent-amber bg-accent-amber font-medium text-brand-navy'
                                                            : 'border-white/10 bg-white/5 text-white hover:bg-white/10',
                                                    )}
                                                >
                                                    <span>
                                                        <span className="block font-medium">
                                                            {isBusy ? t.common.processing : account.label}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'block text-xs',
                                                                isCurrent ? 'text-brand-navy/80' : 'text-flap-muted',
                                                            )}
                                                        >
                                                            {account.school_name} · {countryLabel(account.country_code, t.common.countryNames)}
                                                        </span>
                                                    </span>
                                                    <span className="shrink-0 text-xs font-medium">
                                                        {t.roles[account.role]}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                        )}

                        {/* Language Switcher (320px & 200% zoom safe) */}
                        <div
                            role="group"
                            aria-label={t.nav.langSwitcherLabel}
                            className="inline-flex items-center rounded-lg border border-border-hairline bg-surface-bg p-0.5"
                        >
                            <button
                                type="button"
                                onClick={() => switchLocale('id')}
                                aria-pressed={locale === 'id'}
                                className={cn(
                                    'min-h-10 min-w-8 rounded-md px-2 text-xs font-medium transition-colors duration-150 sm:min-w-10 lg:min-h-8 lg:min-w-8 cursor-pointer',
                                    locale === 'id'
                                        ? 'bg-surface-card text-brand-navy shadow-[0_1px_2px_rgba(16,38,76,0.08)]'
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
                                    'min-h-10 min-w-8 rounded-md px-2 text-xs font-medium transition-colors duration-150 sm:min-w-10 lg:min-h-8 lg:min-w-8 cursor-pointer',
                                    locale === 'en'
                                        ? 'bg-surface-card text-brand-navy shadow-[0_1px_2px_rgba(16,38,76,0.08)]'
                                        : 'text-ink-muted hover:text-brand-navy',
                                )}
                            >
                                EN
                            </button>
                        </div>

                        {auth.user ? (
                            <div ref={accountMenuRef} className="relative flex items-center gap-1">
                                <button
                                    type="button"
                                    aria-expanded={accountMenuOpen}
                                    aria-haspopup="dialog"
                                    aria-label={t.nav.accountMenuLabel}
                                    onClick={() => {
                                        setDemoOpen(false);
                                        setAccountMenuOpen((prev) => !prev);
                                    }}
                                    className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-border-hairline bg-surface-card px-2.5 text-xs font-medium text-brand-navy transition-colors duration-150 hover:bg-secondary lg:min-h-9 lg:px-3 cursor-pointer"
                                >
                                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-navy text-xs font-medium text-white sm:hidden">
                                        {getInitials(auth.user.name) || (
                                            <User className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                        )}
                                    </span>
                                    <span className="hidden sm:inline">{shortDisplayName(auth.user.name)}</span>
                                    {auth.user.role === 'admin' ? (
                                        <span className="hidden rounded-md bg-muted px-2 py-0.5 text-xs text-ink-muted sm:inline">
                                            {t.nav.admin}
                                        </span>
                                    ) : (
                                        <span className="hidden font-mono text-brand-blue tabular-nums sm:inline">
                                            {auth.user.total_points} {t.common.points}
                                        </span>
                                    )}
                                </button>

                                {accountMenuOpen && (
                                    <div
                                        role="dialog"
                                        aria-label={t.nav.accountMenuLabel}
                                        className="motion-popover fixed inset-x-4 top-16 z-50 rounded-2xl bg-surface-card p-3 text-ink-body shadow-[0_8px_24px_rgba(16,38,76,0.12)] sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-3 sm:w-64"
                                    >
                                        <div className="border-b border-border-hairline px-2 pb-3">
                                            <p className="font-display text-sm font-semibold text-brand-navy">
                                                {auth.user.name}
                                            </p>
                                            <p className="text-xs text-ink-muted">
                                                {t.roles[auth.user.role]}
                                                {auth.user.role !== 'admin' && (
                                                    <>
                                                        {' · '}
                                                        <span className="font-mono text-brand-blue tabular-nums">
                                                            {auth.user.total_points} {t.common.points}
                                                        </span>
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                        <div className="mt-2 flex flex-col gap-1">
                                            <Link
                                                href="/passport"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-brand-navy transition-colors hover:bg-secondary"
                                            >
                                                <BookOpenCheck className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                {t.nav.passport}
                                            </Link>
                                            <Link
                                                href="/profile"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-brand-navy transition-colors hover:bg-secondary"
                                            >
                                                <User className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                {t.nav.profile}
                                            </Link>
                                            {auth.user.role === 'admin' && (
                                                <Link
                                                    href="/admin"
                                                    onClick={() => setAccountMenuOpen(false)}
                                                    className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-brand-navy transition-colors hover:bg-secondary"
                                                >
                                                    <ShieldCheck className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                    {t.nav.admin}
                                                </Link>
                                            )}
                                            <Link
                                                href="/onboarding"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-brand-navy transition-colors hover:bg-secondary"
                                            >
                                                <Compass className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                {t.nav.compass}
                                            </Link>
                                            <Link
                                                href="/about"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-brand-navy transition-colors hover:bg-secondary"
                                            >
                                                <Info className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                {t.nav.about}
                                            </Link>
                                            <div className="my-1 border-t border-border-hairline" />
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-status-danger-soft cursor-pointer"
                                            >
                                                <LogOut className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                                {t.nav.logout}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-1.5 sm:gap-2">
                                <Link
                                    href="/login"
                                    className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-ink-body transition-colors duration-150 hover:bg-secondary hover:text-brand-navy sm:px-3 lg:min-h-9"
                                >
                                    {t.nav.login}
                                </Link>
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
                <div className="no-print motion-flash mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6">
                    <div
                        role={isErrorFlash ? 'alert' : 'status'}
                        aria-live={isErrorFlash ? 'assertive' : 'polite'}
                        className={cn(
                            'flex items-center justify-between gap-3 rounded-lg border px-4 py-2 text-sm font-medium',
                            isErrorFlash
                                ? 'border-status-danger-border bg-status-danger-soft text-destructive'
                                : 'border-status-success-border bg-status-success-soft text-status-success-text',
                        )}
                    >
                        <span>{flashMessage}</span>
                        <button
                            type="button"
                            onClick={() => setDismissedFlash(flashMessage)}
                            aria-label={t.common.close}
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-black/5 cursor-pointer"
                        >
                            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                    </div>
                </div>
            )}

            {/* Main Content with gentle route continuity */}
            <main
                id="main-content"
                key={url.split('?')[0]}
                className="motion-panel flex-1 pb-[calc(env(safe-area-inset-bottom)+7rem)] lg:pb-12"
            >
                {children}
            </main>

            {/* Quiet Footer */}
            <footer className="no-print border-t border-border-hairline bg-surface-card pb-[calc(env(safe-area-inset-bottom)+7rem)] lg:pb-8">
                <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-center gap-3">
                        <BrandIcon className="h-8 w-8" />
                        <div>
                            <p className="font-display text-sm font-semibold text-brand-navy">
                                ACTERRA — Make Actions Matter
                            </p>
                            <p className="text-xs text-ink-muted">{t.common.footerSubtitle}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
                        <Link href="/about" className="inline-flex min-h-11 items-center px-3 hover:text-brand-navy">
                            {t.nav.about}
                        </Link>
                        <Link href="/missions" className="inline-flex min-h-11 items-center px-3 hover:text-brand-navy">
                            {t.nav.missions}
                        </Link>
                        <Link
                            href="/language-hub"
                            className="inline-flex min-h-11 items-center px-3 hover:text-brand-navy"
                        >
                            {t.nav.language}
                        </Link>
                        <Link href="/teams" className="inline-flex min-h-11 items-center px-3 hover:text-brand-navy">
                            {t.nav.teams}
                        </Link>
                    </div>
                </div>
            </footer>

            {/* Mobile Floating Pill Bottom Navigation */}
            <div className="no-print pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 flex justify-center px-3 lg:hidden">
                <nav
                    aria-label={t.nav.mobileNavLabel}
                    className="motion-dock pointer-events-auto relative grid w-full max-w-md grid-cols-5 rounded-full border border-white/70 bg-surface-card/90 p-1.5 shadow-[0_18px_40px_-12px_rgba(16,38,76,0.35),0_2px_8px_rgba(16,38,76,0.08)] backdrop-blur-xl [-webkit-tap-highlight-color:transparent]"
                >
                    <span
                        aria-hidden="true"
                        className={cn(
                            'motion-dock-indicator pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-0.75rem)/5)] rounded-full bg-brand-navy shadow-[0_6px_14px_rgba(16,38,76,0.28)]',
                            activeMobileIndex < 0 && 'opacity-0',
                        )}
                        style={{ transform: `translateX(${Math.max(indicatorIndex, 0) * 100}%)` }}
                    />
                    {mobileTabs.map((item) => {
                        const Icon = item.icon;
                        const active = item.match(url);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'motion-dock-tab relative z-10 flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[11px] leading-none transition-[color,transform] duration-200 active:scale-95 motion-reduce:active:scale-100',
                                    active ? 'font-medium text-white' : 'text-ink-muted hover:text-brand-navy',
                                )}
                            >
                                <Icon className="motion-dock-tab-icon h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
                                <span className="max-w-full truncate">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Stamp Celebration Modal */}
            <StampModal stamp={activeStamp} onClose={() => setActiveStamp(null)} />

            {/* Airplane / cloud transition layer for Login <-> Register */}
            {isAuthFlightRoute && <AuthFlightOverlay />}

            {/* Custom flight-path scrollbar for desktop pointer devices */}
            <FlightScrollbar />
        </div>
    );
}
