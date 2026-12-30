import { Link, router, usePage } from '@inertiajs/react';
import {
    Bell,
    BookOpenCheck,
    Compass,
    Home,
    Info,
    Languages,
    LogOut,
    Moon,
    ShieldCheck,
    Sun,
    User,
    UserPlus,
    Users,
    Wifi,
    WifiOff,
    X,
} from 'lucide-react';
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AerionChatWidget } from '@/components/ai/AerionChatWidget';
import { AuthSkyBackdrop } from '@/components/auth/AuthSkyBackdrop';
import { AuthFlightOverlay } from '@/components/auth/AuthFlightOverlay';
import { BrandIcon, BrandLockup, BrandSymbol } from '@/components/brand/Logo';
import { StampModal } from '@/components/passport/StampModal';
import { Button } from '@/components/ui/Button';
import { FlightScrollbar } from '@/components/ui/FlightScrollbar';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { usePageReveal } from '@/hooks/usePageReveal';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/i18n/useT';
import { startAuthFlight } from '@/lib/authFlightTransition';
import { cn } from '@/lib/utils';
import type { NewStampFlash, SharedProps } from '@/types/models';

interface AppLayoutProps {
    children: ReactNode;
}

let lastKnownMobileTabIndex: number | null = null;
let lastKnownDesktopTabIndex: number | null = null;

export function AppLayout({ children }: AppLayoutProps) {
    const { url, props } = usePage<SharedProps>();
    const pathname = url.split('?')[0];
    const isAuthFlightRoute = pathname === '/login' || pathname === '/register';
    const { auth, flash, notifications } = props;
    const unreadCount = notifications?.unread_count ?? 0;
    const { t, locale } = useT();
    const isOnline = useOnlineStatus();
    const { theme, setTheme } = useTheme();

    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const [activeStamp, setActiveStamp] = useState<NewStampFlash | null>(null);
    const [dismissedFlash, setDismissedFlash] = useState<string | null>(null);
    const [showOnlineToast, setShowOnlineToast] = useState(false);

    const mainRef = useRef<HTMLElement | null>(null);
    const accountMenuRef = useRef<HTMLDivElement | null>(null);
    const desktopItemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
    const wasOfflineRef = useRef(false);

    useEffect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.lang = locale;
        }
    }, [locale]);

    usePageReveal(mainRef, url.split('?')[0]);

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
        if (!accountMenuOpen) return;
        const handleOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (accountMenuRef.current && !accountMenuRef.current.contains(target)) {
                setAccountMenuOpen(false);
            }
        };
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setAccountMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        document.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [accountMenuOpen]);

    const switchLocale = (nextLocale: 'id' | 'en') => {
        if (nextLocale === locale) {
            return;
        }
        router.post('/locale', { locale: nextLocale }, { preserveScroll: true });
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
    const rawMission = props.mission as { slug?: unknown; status?: unknown } | undefined;
    const missionSlug =
        pathname.startsWith('/missions/') &&
        rawMission?.status === 'published' &&
        typeof rawMission.slug === 'string' &&
        rawMission.slug !== ''
            ? rawMission.slug
            : null;

    return (
        <div className="relative isolate flex min-h-dvh flex-col bg-surface-bg text-ink-body">
            <AuthSkyBackdrop />
            <a
                href="#main-content"
                className="no-print sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand-navy-solid focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
            >
                {t.nav.skipToContent}
            </a>

            {/* Offline Field Mode Banner */}
            {!isOnline && (
                <div
                    role="status"
                    aria-live="polite"
                    className="no-print motion-flash flex items-center justify-center gap-2 bg-accent-amber px-4 py-2 text-center text-xs font-medium text-brand-navy-solid"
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
            <header className="no-print sticky top-0 z-40 border-b border-border-hairline bg-surface-card">
                <div className="mx-auto flex min-h-16 max-w-6xl flex-nowrap items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-6">
                    <Link
                        href="/"
                        aria-label="Acterra · Make Actions Matter"
                        className="flex min-h-11 shrink-0 items-center rounded-md text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                        <BrandSymbol className="h-8 w-8 min-[360px]:hidden sm:hidden" />
                        <BrandLockup className="hidden h-6 w-auto min-[360px]:block sm:h-8" />
                    </Link>

                    {/* Desktop Links */}
                    <nav
                        aria-label={t.nav.mainNavLabel}
                        className="relative hidden items-center gap-0.5 rounded-full border border-border-hairline bg-surface-card p-1 lg:flex"
                    >
                        {desktopCapsule && activeDesktopIndex >= 0 && (
                            <span
                                aria-hidden="true"
                                className="motion-nav-capsule pointer-events-none absolute top-1/2 left-0 h-9 rounded-full bg-brand-navy-solid dark:bg-brand-blue-solid"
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
                                            strokeWidth={1.5}
                                            aria-hidden="true"
                                        />
                                    )}
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right Controls: Language + User/Auth */}
                    <div className="flex min-w-0 flex-nowrap items-center justify-end gap-1 sm:gap-2">
                        {/* Language Switcher (single-row mobile controls) */}
                        <div
                            role="group"
                            aria-label={t.nav.langSwitcherLabel}
                            className="inline-flex shrink-0 items-center rounded-lg border border-border-hairline bg-surface-bg p-0.5"
                        >
                            <button
                                type="button"
                                onClick={() => switchLocale('id')}
                                aria-pressed={locale === 'id'}
                                className={cn(
                                    'min-h-10 min-w-7 rounded-md px-1.5 text-xs font-medium transition-colors duration-150 sm:min-w-10 sm:px-2 lg:min-h-8 lg:min-w-8 cursor-pointer',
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
                                    'min-h-10 min-w-7 rounded-md px-1.5 text-xs font-medium transition-colors duration-150 sm:min-w-10 sm:px-2 lg:min-h-8 lg:min-w-8 cursor-pointer',
                                    locale === 'en'
                                        ? 'bg-surface-card text-brand-navy shadow-[0_1px_2px_rgba(16,38,76,0.08)]'
                                        : 'text-ink-muted hover:text-brand-navy',
                                )}
                            >
                                EN
                            </button>
                        </div>

                        {/* Day / Night Theme Switcher */}
                        <div
                            role="group"
                            aria-label={t.nav.themeSwitcherLabel}
                            className="inline-flex shrink-0 items-center rounded-lg border border-border-hairline bg-surface-bg p-0.5"
                        >
                            <button
                                type="button"
                                onClick={() => setTheme('light')}
                                aria-pressed={theme === 'light'}
                                aria-label={t.nav.lightModeLabel}
                                title={t.nav.lightModeLabel}
                                className={cn(
                                    'inline-flex min-h-10 min-w-7 items-center justify-center rounded-md px-1.5 transition-colors duration-150 sm:min-w-10 sm:px-2 lg:min-h-8 lg:min-w-8 cursor-pointer',
                                    theme === 'light'
                                        ? 'bg-surface-card text-accent-amber-ink shadow-[0_1px_2px_rgba(16,38,76,0.08)]'
                                        : 'text-ink-muted hover:text-brand-navy',
                                )}
                            >
                                <Sun className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setTheme('dark')}
                                aria-pressed={theme === 'dark'}
                                aria-label={t.nav.darkModeLabel}
                                title={t.nav.darkModeLabel}
                                className={cn(
                                    'inline-flex min-h-10 min-w-7 items-center justify-center rounded-md px-1.5 transition-colors duration-150 sm:min-w-10 sm:px-2 lg:min-h-8 lg:min-w-8 cursor-pointer',
                                    theme === 'dark'
                                        ? 'bg-surface-card text-brand-blue shadow-[0_1px_2px_rgba(16,38,76,0.08)]'
                                        : 'text-ink-muted hover:text-brand-navy',
                                )}
                            >
                                <Moon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                            </button>
                        </div>

                        {auth.user ? (
                            <div ref={accountMenuRef} className="relative flex shrink-0 items-center gap-1">
                                <Link
                                    href="/notifications"
                                    aria-label={
                                        unreadCount > 0
                                            ? t.notifications.unreadBadgeLabel.replace('{count}', String(unreadCount))
                                            : t.nav.notifications
                                    }
                                    title={t.nav.notifications}
                                    className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border-hairline bg-surface-card text-brand-navy transition-colors duration-150 hover:bg-secondary lg:min-h-9 lg:min-w-9"
                                >
                                    <Bell className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                    {unreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-accent-amber px-1 font-mono text-[10px] font-semibold text-brand-navy-solid tabular-nums">
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </span>
                                    )}
                                </Link>
                                <button
                                    type="button"
                                    aria-expanded={accountMenuOpen}
                                    aria-haspopup="dialog"
                                    aria-label={t.nav.accountMenuLabel}
                                    onClick={() => setAccountMenuOpen((prev) => !prev)}
                                    className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-border-hairline bg-surface-card px-2.5 text-xs font-medium text-brand-navy transition-colors duration-150 hover:bg-secondary lg:min-h-9 lg:px-3 cursor-pointer"
                                >
                                    <UserAvatar name={auth.user.name} src={auth.user.avatar_url} size="sm" />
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
                                        className="motion-popover fixed top-16 right-3 z-50 w-max max-w-[calc(100vw-1.5rem)] rounded-2xl border border-border-hairline bg-surface-card p-3 text-ink-body shadow-[0_8px_24px_rgba(16,38,76,0.12)] sm:absolute sm:top-full sm:right-0 sm:mt-3 sm:w-64"
                                    >
                                        <div className="flex items-center gap-3 border-b border-border-hairline px-2 pb-3">
                                            <UserAvatar name={auth.user.name} src={auth.user.avatar_url} size="md" />
                                            <div className="min-w-0">
                                                <p className="truncate font-display text-sm font-medium text-brand-navy">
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
                                                href="/friends"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-brand-navy transition-colors hover:bg-secondary"
                                            >
                                                <UserPlus className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                {t.nav.friends}
                                            </Link>
                                            <Link
                                                href="/notifications"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-brand-navy transition-colors hover:bg-secondary"
                                            >
                                                <Bell className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                {t.nav.notifications}
                                                {unreadCount > 0 && (
                                                    <span className="ml-auto rounded-full bg-accent-amber px-1.5 font-mono text-[10px] font-semibold text-brand-navy-solid tabular-nums">
                                                        {unreadCount > 9 ? '9+' : unreadCount}
                                                    </span>
                                                )}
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
                                            <a
                                                href="/#tentang"
                                                onClick={() => setAccountMenuOpen(false)}
                                                className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-brand-navy transition-colors hover:bg-secondary"
                                            >
                                                <Info className="h-4 w-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
                                                {t.nav.about}
                                            </a>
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
                            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                                <Link
                                    href="/login"
                                    onClick={(event) => {
                                        if (pathname !== '/login') {
                                            startAuthFlight('/login', 'to-login', event);
                                        }
                                    }}
                                    className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-1.5 text-xs font-medium whitespace-nowrap text-ink-body transition-colors duration-150 hover:bg-secondary hover:text-brand-navy sm:px-3 sm:text-sm lg:min-h-9"
                                >
                                    {t.nav.login}
                                </Link>
                                <Button asChild variant="primary" size="sm" className="inline-flex shrink-0 px-2 sm:px-3">
                                    <Link
                                        href="/register"
                                        onClick={(event) => {
                                            if (pathname !== '/register') {
                                                startAuthFlight('/register', 'to-register', event);
                                            }
                                        }}
                                    >
                                        {t.nav.register}
                                    </Link>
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
                ref={mainRef}
                id="main-content"
                key={url.split('?')[0]}
                className="flex-1 pb-[calc(env(safe-area-inset-bottom)+7rem)] lg:pb-12"
            >
                {children}
            </main>

            {/* Quiet Footer */}
            <footer className="no-print border-t border-border-hairline bg-surface-card pb-[calc(env(safe-area-inset-bottom)+7rem)] lg:pb-8">
                <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div className="flex items-center gap-3">
                        <BrandIcon className="h-8 w-8" />
                        <div>
                            <p className="font-display text-sm font-medium text-brand-navy">
                                Acterra · Make Actions Matter
                            </p>
                            <p className="text-xs text-ink-muted">{t.common.footerSubtitle}</p>
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
                        <a href="/#tentang" className="inline-flex min-h-11 items-center px-3 hover:text-brand-navy">
                            {t.nav.about}
                        </a>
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
                    className="motion-dock pointer-events-auto relative grid w-full max-w-md grid-cols-5 rounded-full border border-border-hairline bg-surface-card p-1.5 shadow-[0_8px_24px_rgba(16,38,76,0.12)] [-webkit-tap-highlight-color:transparent]"
                >
                    <span
                        aria-hidden="true"
                        className={cn(
                            'motion-dock-indicator pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-0.75rem)/5)] rounded-full bg-brand-navy-solid dark:bg-brand-blue-solid',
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
                                <Icon className="motion-dock-tab-icon h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
                                <span className="max-w-full truncate">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Aerion — Acterra AI Guide (cache-only, never stored in DB) */}
            <AerionChatWidget missionSlug={missionSlug} />

            {/* Stamp Celebration Modal */}
            <StampModal stamp={activeStamp} onClose={() => setActiveStamp(null)} />

            {/* Airplane / cloud transition layer for Login <-> Register */}
            {isAuthFlightRoute && <AuthFlightOverlay />}

            {/* Custom flight-path scrollbar for desktop pointer devices */}
            <FlightScrollbar />
        </div>
    );
}
