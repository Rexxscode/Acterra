import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    Clock,
    Search,
    UserMinus,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { countryLabel } from '@/components/ui/CategoryBadge';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import type { FriendPerson } from '@/types/models';

interface FriendsIndexProps {
    friends: FriendPerson[];
    incoming: FriendPerson[];
    outgoing: FriendPerson[];
    searchTerm?: string;
    searchResults?: FriendPerson[];
}

type TabKey = 'friends' | 'incoming' | 'outgoing' | 'search';

export default function FriendsIndex({
    friends,
    incoming,
    outgoing,
    searchTerm = '',
    searchResults,
}: FriendsIndexProps) {
    const { t } = useT();
    const isSearchPage = searchResults !== undefined;
    const [activeTab, setActiveTab] = useState<TabKey>(isSearchPage ? 'search' : 'friends');
    const [searchText, setSearchText] = useState(searchTerm);
    const [busyId, setBusyId] = useState<number | string | null>(null);

    const tabs: Array<{ key: TabKey; label: string; count?: number }> = [
        { key: 'friends', label: t.friends.tabFriends, count: friends.length },
        { key: 'incoming', label: t.friends.tabIncoming, count: incoming.length },
        { key: 'outgoing', label: t.friends.tabOutgoing, count: outgoing.length },
        { key: 'search', label: t.friends.tabSearch },
    ];

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        router.get(
            '/friends/search',
            { q: searchText.trim() },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const addFriend = (person: FriendPerson) => {
        setBusyId(`add-${person.id}`);
        router.post(
            '/friends',
            { user_id: person.id },
            {
                preserveScroll: true,
                onFinish: () => setBusyId(null),
            },
        );
    };

    const acceptRequest = (person: FriendPerson) => {
        if (!person.friendship_id) return;
        setBusyId(`accept-${person.id}`);
        router.post(`/friends/${person.friendship_id}/accept`, {}, {
            preserveScroll: true,
            onFinish: () => setBusyId(null),
        });
    };

    const declineRequest = (person: FriendPerson) => {
        if (!person.friendship_id) return;
        setBusyId(`decline-${person.id}`);
        router.post(`/friends/${person.friendship_id}/decline`, {}, {
            preserveScroll: true,
            onFinish: () => setBusyId(null),
        });
    };

    const cancelRequest = (person: FriendPerson) => {
        if (!person.friendship_id) return;
        setBusyId(`cancel-${person.id}`);
        router.post(`/friends/${person.friendship_id}/cancel`, {}, {
            preserveScroll: true,
            onFinish: () => setBusyId(null),
        });
    };

    const removeFriend = (person: FriendPerson) => {
        if (!person.friendship_id) return;
        setBusyId(`remove-${person.id}`);
        router.delete(`/friends/${person.friendship_id}`, {
            preserveScroll: true,
            onFinish: () => setBusyId(null),
        });
    };

    const renderPerson = (person: FriendPerson, actions: ReactNode) => {
        const locationText = [
            person.school_name,
            person.country_code ? countryLabel(person.country_code, t.common.countryNames) : null,
        ]
            .filter(Boolean)
            .join(' · ');

        return (
        <li
            key={person.id}
            className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
        >
            <div className="flex min-w-0 items-start gap-3">
                <UserAvatar
                    name={person.name}
                    src={person.avatar_url}
                    size="md"
                    className="mt-0.5 h-10 w-10"
                />
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-brand-navy">{person.name}</span>
                        <span className="font-mono text-[11px] text-ink-muted">{person.explorer_code}</span>
                    </div>
                    {locationText && (
                        <p className="mt-0.5 text-xs text-ink-muted">{locationText}</p>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        {person.team_slug && (
                            <Link
                                href={`/teams/${person.team_slug}`}
                                className="inline-flex items-center gap-1 font-medium text-brand-blue hover:underline"
                            >
                                <Users className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                {person.team_name}
                            </Link>
                        )}
                        <span className="font-mono tabular-nums">
                            {person.total_points} {t.friends.pointsLabel}
                        </span>
                    </div>
                </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">{actions}</div>
        </li>
        );
    };

    return (
        <AppLayout>
            <Head title={t.friends.title} />

            <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
                <header data-reveal="up">
                    <h1 className="font-display text-3xl font-medium tracking-[-0.015em] text-brand-navy">
                        {t.friends.title}
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-ink-muted">{t.friends.subtitle}</p>
                </header>

                <div
                    className="mt-6 flex flex-wrap gap-2"
                    role="tablist"
                    aria-label={t.friends.tabsLabel}
                >
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            id={`friends-tab-${tab.key}`}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.key}
                            aria-controls="friends-panel"
                            onClick={() => setActiveTab(tab.key)}
                            className={cn(
                                'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors duration-150 md:min-h-9',
                                activeTab === tab.key
                                    ? 'bg-brand-navy-solid text-white'
                                    : 'border border-border-hairline bg-surface-card text-ink-muted hover:bg-secondary hover:text-brand-navy',
                            )}
                        >
                            {tab.label}
                            {typeof tab.count === 'number' && tab.count > 0 && (
                                <span
                                    className={cn(
                                        'rounded-full px-1.5 font-mono text-[11px] tabular-nums',
                                        activeTab === tab.key
                                            ? 'bg-accent-amber text-brand-navy-solid'
                                            : 'bg-muted text-ink-muted',
                                    )}
                                >
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                <section
                    id="friends-panel"
                    role="tabpanel"
                    aria-labelledby={`friends-tab-${activeTab}`}
                    className="mt-4 rounded-xl border border-border-hairline bg-surface-card p-6"
                >
                    {activeTab === 'friends' && (
                        <>
                            {friends.length === 0 ? (
                                <p className="text-sm text-ink-muted">{t.friends.friendsEmpty}</p>
                            ) : (
                                <ul className="divide-y divide-border-hairline">
                                    {friends.map((person) =>
                                        renderPerson(
                                            person,
                                            <>
                                                {person.passport_is_public && (
                                                    <Button asChild variant="outline" size="sm">
                                                        <Link href={`/p/${person.explorer_code}`}>
                                                            {t.friends.viewPassport}
                                                            <ArrowRight
                                                                className="h-4 w-4"
                                                                strokeWidth={1.5}
                                                                aria-hidden="true"
                                                            />
                                                        </Link>
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    disabled={busyId === `remove-${person.id}`}
                                                    onClick={() => removeFriend(person)}
                                                >
                                                    <UserMinus
                                                        className="h-4 w-4"
                                                        strokeWidth={1.5}
                                                        aria-hidden="true"
                                                    />
                                                    {t.friends.removeBtn}
                                                </Button>
                                            </>,
                                        ),
                                    )}
                                </ul>
                            )}
                        </>
                    )}

                    {activeTab === 'incoming' && (
                        <>
                            <h2 className="font-display text-base font-medium text-brand-navy">
                                {t.friends.incomingTitle}
                            </h2>
                            {incoming.length === 0 ? (
                                <p className="mt-3 text-sm text-ink-muted">{t.friends.incomingEmpty}</p>
                            ) : (
                                <ul className="mt-2 divide-y divide-border-hairline">
                                    {incoming.map((person) =>
                                        renderPerson(
                                            person,
                                            <>
                                                <Button
                                                    type="button"
                                                    variant="primary"
                                                    size="sm"
                                                    disabled={busyId === `accept-${person.id}`}
                                                    onClick={() => acceptRequest(person)}
                                                >
                                                    <Check
                                                        className="h-4 w-4"
                                                        strokeWidth={1.5}
                                                        aria-hidden="true"
                                                    />
                                                    {t.friends.acceptBtn}
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={busyId === `decline-${person.id}`}
                                                    onClick={() => declineRequest(person)}
                                                >
                                                    <X
                                                        className="h-4 w-4"
                                                        strokeWidth={1.5}
                                                        aria-hidden="true"
                                                    />
                                                    {t.friends.declineBtn}
                                                </Button>
                                            </>,
                                        ),
                                    )}
                                </ul>
                            )}
                        </>
                    )}

                    {activeTab === 'outgoing' && (
                        <>
                            <h2 className="font-display text-base font-medium text-brand-navy">
                                {t.friends.outgoingTitle}
                            </h2>
                            {outgoing.length === 0 ? (
                                <p className="mt-3 text-sm text-ink-muted">{t.friends.outgoingEmpty}</p>
                            ) : (
                                <ul className="mt-2 divide-y divide-border-hairline">
                                    {outgoing.map((person) =>
                                        renderPerson(
                                            person,
                                            <>
                                                <Badge variant="amber">
                                                    <Clock
                                                        className="h-3.5 w-3.5"
                                                        strokeWidth={1.5}
                                                        aria-hidden="true"
                                                    />
                                                    {t.friends.relationshipPendingOut}
                                                </Badge>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    disabled={busyId === `cancel-${person.id}`}
                                                    onClick={() => cancelRequest(person)}
                                                >
                                                    {t.friends.cancelBtn}
                                                </Button>
                                            </>,
                                        ),
                                    )}
                                </ul>
                            )}
                        </>
                    )}

                    {activeTab === 'search' && (
                        <>
                            <form onSubmit={submitSearch} className="flex flex-col gap-2 sm:flex-row">
                                <div className="relative flex-1">
                                    <Search
                                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
                                        strokeWidth={1.5}
                                        aria-hidden="true"
                                    />
                                    <input
                                        id="friend-search"
                                        type="search"
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        placeholder={t.friends.searchPlaceholder}
                                        aria-label={t.friends.searchPlaceholder}
                                        className="min-h-[44px] w-full rounded-lg border border-input bg-surface-card py-2 pr-3 pl-9 text-sm"
                                    />
                                </div>
                                <Button type="submit" variant="primary" size="sm">
                                    <Search className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                                    {t.friends.searchBtn}
                                </Button>
                            </form>

                            <p className="mt-3 text-xs leading-5 text-ink-muted">{t.friends.searchPrivacyNote}</p>

                            {searchResults === undefined ? (
                                <p className="mt-5 text-sm text-ink-muted">{t.friends.searchIdle}</p>
                            ) : searchResults.length === 0 ? (
                                <p className="mt-5 text-sm text-ink-muted">{t.friends.searchNoResults}</p>
                            ) : (
                                <ul className="mt-3 divide-y divide-border-hairline">
                                    {searchResults.map((person) => {
                                        const relationship = person.relationship ?? 'none';

                                        return renderPerson(
                                            person,
                                            <>
                                                {relationship === 'friends' && (
                                                    <>
                                                        <Badge variant="success">
                                                            {t.friends.relationshipFriends}
                                                        </Badge>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            disabled={busyId === `remove-${person.id}`}
                                                            onClick={() => removeFriend(person)}
                                                        >
                                                            <UserMinus
                                                                className="h-4 w-4"
                                                                strokeWidth={1.5}
                                                                aria-hidden="true"
                                                            />
                                                            {t.friends.removeBtn}
                                                        </Button>
                                                    </>
                                                )}
                                                {relationship === 'pending_in' && (
                                                    <>
                                                        <Badge variant="amber">
                                                            {t.friends.relationshipPendingIn}
                                                        </Badge>
                                                        <Button
                                                            type="button"
                                                            variant="primary"
                                                            size="sm"
                                                            disabled={busyId === `accept-${person.id}`}
                                                            onClick={() => acceptRequest(person)}
                                                        >
                                                            <Check
                                                                className="h-4 w-4"
                                                                strokeWidth={1.5}
                                                                aria-hidden="true"
                                                            />
                                                            {t.friends.acceptBtn}
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            disabled={busyId === `decline-${person.id}`}
                                                            onClick={() => declineRequest(person)}
                                                        >
                                                            {t.friends.declineBtn}
                                                        </Button>
                                                    </>
                                                )}
                                                {relationship === 'pending_out' && (
                                                    <>
                                                        <Badge variant="amber">
                                                            {t.friends.relationshipPendingOut}
                                                        </Badge>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            disabled={busyId === `cancel-${person.id}`}
                                                            onClick={() => cancelRequest(person)}
                                                        >
                                                            {t.friends.cancelBtn}
                                                        </Button>
                                                    </>
                                                )}
                                                {relationship === 'none' && (
                                                    <Button
                                                        type="button"
                                                        variant="primary"
                                                        size="sm"
                                                        disabled={busyId === `add-${person.id}`}
                                                        onClick={() => addFriend(person)}
                                                    >
                                                        <UserPlus
                                                            className="h-4 w-4"
                                                            strokeWidth={1.5}
                                                            aria-hidden="true"
                                                        />
                                                        {t.friends.addFriend}
                                                    </Button>
                                                )}
                                            </>,
                                        );
                                    })}
                                </ul>
                            )}
                        </>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
