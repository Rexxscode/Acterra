import { Head, Link, router } from '@inertiajs/react';
import {
    Bell,
    CheckCheck,
    CheckCircle2,
    ExternalLink,
    HandHeart,
    Sparkles,
    Trophy,
    UserMinus,
    UserPlus,
    Users,
    XCircle,
} from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { AppNotification } from '@/types/models';

interface NotificationsIndexProps {
    notifications: AppNotification[];
    unread_count: number;
}

export default function NotificationsIndex({ notifications, unread_count }: NotificationsIndexProps) {
    const { t, locale, pick } = useT();
    const [markingAll, setMarkingAll] = useState(false);
    const [busyId, setBusyId] = useState<string | null>(null);
    const hasUnread = unread_count > 0;

    const markAllRead = () => {
        setMarkingAll(true);
        router.post(
            '/notifications/read-all',
            {},
            {
                preserveScroll: true,
                onFinish: () => setMarkingAll(false),
            },
        );
    };

    const openNotification = (notification: AppNotification) => {
        setBusyId(notification.id);
        router.post(
            `/notifications/${notification.id}/read`,
            {},
            {
                onFinish: () => setBusyId(null),
            },
        );
    };

    const describe = (notification: AppNotification): { text: string; icon: ReactNode } => {
        const data = notification.data ?? {};
        const actor = String(data.actor_name ?? '-');

        switch (notification.type) {
            case 'friend_request':
                return {
                    text: t.notifications.typeFriendRequest.replace('{actor}', actor),
                    icon: <UserPlus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
            case 'friend_accepted':
                return {
                    text: t.notifications.typeFriendAccepted.replace('{actor}', actor),
                    icon: <Users className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
            case 'friend_stamp': {
                const mission = pick(
                    String(data.mission_title_id ?? ''),
                    String(data.mission_title_en ?? ''),
                );
                return {
                    text: t.notifications.typeFriendStamp
                        .replace('{actor}', actor)
                        .replace('{mission}', mission || '-'),
                    icon: <Trophy className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
            }
            case 'appreciation_received':
                return {
                    text: t.notifications.typeAppreciationReceived
                        .replace('{actor}', actor)
                        .replace('{team}', String(data.team_name ?? '-')),
                    icon: <HandHeart className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
            case 'leader_promoted':
                return {
                    text: t.notifications.typeLeaderPromoted
                        .replace('{actor}', actor)
                        .replace('{team}', String(data.team_name ?? '-')),
                    icon: <Sparkles className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
            case 'team_join_request':
                return {
                    text: t.notifications.typeTeamJoinRequest
                        .replace('{actor}', actor)
                        .replace('{team}', String(data.team_name ?? '-')),
                    icon: <UserPlus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
            case 'team_request_approved':
                return {
                    text: t.notifications.typeTeamRequestApproved.replace(
                        '{team}',
                        String(data.team_name ?? '-'),
                    ),
                    icon: <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
            case 'team_request_declined':
                return {
                    text: t.notifications.typeTeamRequestDeclined.replace(
                        '{team}',
                        String(data.team_name ?? '-'),
                    ),
                    icon: <XCircle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
            case 'team_kicked':
                return {
                    text: t.notifications.typeTeamKicked
                        .replace('{actor}', actor)
                        .replace('{team}', String(data.team_name ?? '-')),
                    icon: <UserMinus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
            default:
                return {
                    text: t.notifications.typeGeneric,
                    icon: <Bell className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />,
                };
        }
    };

    const formatDate = (iso: string | null) => {
        if (!iso) return '';
        return new Date(iso).toLocaleString(locale === 'en' ? 'en-GB' : 'id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AppLayout>
            <Head title={t.notifications.title} />

            <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10">
                <header
                    data-reveal="up"
                    className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
                >
                    <div>
                        <h1 className="font-display text-3xl font-medium tracking-[-0.015em] text-brand-navy">
                            {t.notifications.title}
                        </h1>
                        <p className="mt-2 text-sm text-ink-muted">{t.notifications.subtitle}</p>
                    </div>
                    {hasUnread && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={markingAll}
                            onClick={markAllRead}
                        >
                            <CheckCheck className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                            {markingAll ? t.common.processing : t.notifications.markAllRead}
                        </Button>
                    )}
                </header>

                {hasUnread && (
                    <p className="mt-4 font-mono text-xs text-ink-muted tabular-nums">
                        {unread_count} {t.notifications.unreadLabel}
                    </p>
                )}

                <section
                    data-reveal="up"
                    data-reveal-delay="60"
                    className="mt-4 overflow-hidden rounded-xl border border-border-hairline bg-surface-card"
                >
                    {notifications.length === 0 ? (
                        <p className="px-6 py-10 text-center text-sm text-ink-muted">
                            {t.notifications.empty}
                        </p>
                    ) : (
                        <ul className="divide-y divide-border-hairline">
                            {notifications.map((notification) => {
                                const { text, icon } = describe(notification);
                                const isUnread = notification.read_at === null;
                                const url = typeof notification.data?.url === 'string'
                                    ? notification.data.url
                                    : null;
                                const busy = busyId === notification.id;

                                return (
                                    <li
                                        key={notification.id}
                                        className={cn(
                                            'flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center',
                                            isUnread ? 'bg-info-soft/40' : 'bg-surface-card',
                                        )}
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <span
                                                className={cn(
                                                    'mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                                                    isUnread
                                                        ? 'bg-brand-navy-solid text-accent-amber'
                                                        : 'bg-secondary text-ink-muted',
                                                )}
                                            >
                                                {icon}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="text-sm text-brand-navy">{text}</p>
                                                    {isUnread && (
                                                        <Badge variant="amber">{t.notifications.unreadLabel}</Badge>
                                                    )}
                                                </div>
                                                <p className="mt-0.5 font-mono text-[11px] text-ink-muted tabular-nums">
                                                    {formatDate(notification.created_at)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                                            {isUnread ? (
                                                <Button
                                                    type="button"
                                                    variant="primary"
                                                    size="sm"
                                                    disabled={busy}
                                                    onClick={() => openNotification(notification)}
                                                >
                                                    <ExternalLink
                                                        className="h-4 w-4"
                                                        strokeWidth={1.5}
                                                        aria-hidden="true"
                                                    />
                                                    {busy ? t.common.processing : t.notifications.openBtn}
                                                </Button>
                                            ) : url ? (
                                                <Button asChild variant="outline" size="sm">
                                                    <Link href={url}>
                                                        {t.notifications.openBtn}
                                                        <ExternalLink
                                                            className="h-4 w-4"
                                                            strokeWidth={1.5}
                                                            aria-hidden="true"
                                                        />
                                                    </Link>
                                                </Button>
                                            ) : null}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
