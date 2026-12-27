import { gsap } from '@/lib/gsap';

const MOTION_SPEED = 1.5;
const ms = (base: number) => Math.round(base * MOTION_SPEED);

export const MISSION_TRANSITION = {
    stubDuration: ms(430),
    backdropFadeStart: ms(180),
    backdropFadeDuration: ms(100),
    morphStart: ms(236),
    morphDuration: ms(316),
    headerFadeStart: ms(430),
    headerFadeDuration: ms(140),
    cloneFadeStart: ms(445),
    cloneFadeDuration: ms(140),
    pointsDelay: ms(580),
    metaDelay: ms(640),
    backLinkDelay: ms(360),
    objectiveDelay: ms(450),
    stepsDelay: ms(500),
    statusDelay: ms(500),
    formDelay: ms(520),
    submissionDelay: ms(540),
    historyDelay: ms(580),
    revealDuration: ms(320),
    totalDuration: ms(1150),
    maxElapsed: ms(1100),
    safetyTimeout: 4000,
} as const;

const MORPH_EASE = 'power2.inOut';

interface PendingTransition {
    href: string;
    startedAt: number;
    overlay: HTMLDivElement;
    oldMain: HTMLElement;
    siblingClones: HTMLElement[];
    hiddenCards: HTMLElement[];
    bodyClone: HTMLElement;
    stubClone: HTMLElement;
    bodyRect: DOMRect;
    bodyRadiusFrom: string;
    bodyRadiusTo: string;
    preTimeline: gsap.core.Timeline;
    arrivalTimeline: gsap.core.Timeline | null;
    safetyTimer: number;
    consumed: boolean;
    completed: boolean;
}

interface StubPathStep {
    t: number;
    x: number;
    y: number;
    rotation: number;
}

const STUB_PATH: StubPathStep[] = [
    { t: 0.083, x: 7, y: 3, rotation: 2.1 },
    { t: 0.15, x: 12, y: 6, rotation: 5.9 },
    { t: 0.217, x: 31, y: 23, rotation: 11.6 },
    { t: 0.25, x: 50, y: 38, rotation: 15.7 },
    { t: 0.283, x: 69, y: 60, rotation: 19.7 },
    { t: 0.317, x: 80, y: 88, rotation: 24.2 },
    { t: 0.35, x: 93, y: 125, rotation: 28.5 },
    { t: 0.383, x: 104, y: 165, rotation: 33.5 },
    { t: 0.43, x: 122, y: 208, rotation: 36.5 },
];

let pending: PendingTransition | null = null;

function stripIds(root: HTMLElement): void {
    root.removeAttribute('id');
    root.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
}

function parseColor(value: string): [number, number, number, number] | null {
    const match = value.match(/rgba?\(([^)]+)\)/);
    if (!match) return null;
    const parts = match[1]
        .split(/[,\s/]+/)
        .filter(Boolean)
        .map(Number);
    if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) return null;
    return [parts[0], parts[1], parts[2], parts.length > 3 ? parts[3] : 1];
}

function compositeOver(foreground: string, background: string): string {
    const fg = parseColor(foreground);
    const bg = parseColor(background);
    if (!fg || !bg) return foreground;
    const alpha = fg[3];
    const r = Math.round(fg[0] * alpha + bg[0] * (1 - alpha));
    const g = Math.round(fg[1] * alpha + bg[1] * (1 - alpha));
    const b = Math.round(fg[2] * alpha + bg[2] * (1 - alpha));
    return `rgb(${r}, ${g}, ${b})`;
}

function setScrollLock(locked: boolean): void {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('mission-transitioning', locked);
}

function teardown(p: PendingTransition, restoreOldMain: boolean): void {
    p.preTimeline.kill();
    p.arrivalTimeline?.kill();
    p.overlay.remove();
    if (restoreOldMain && p.oldMain.isConnected) {
        p.oldMain.style.opacity = '';
        p.hiddenCards.forEach((el) => {
            el.style.visibility = '';
        });
    }
    window.clearTimeout(p.safetyTimer);
    if (!pending) {
        setScrollLock(false);
    }
}

function completeArrival(p: PendingTransition, headerEl: HTMLElement): void {
    if (p.completed) return;
    p.completed = true;
    p.preTimeline.kill();
    p.overlay.remove();
    window.clearTimeout(p.safetyTimer);
    headerEl.style.opacity = '1';
    if (pending === p) {
        pending = null;
        setScrollLock(false);
    }
}

export function abortMissionTransition(): void {
    if (!pending) return;
    const p = pending;
    pending = null;
    teardown(p, true);
}

export function beginMissionTicketFlight(
    href: string,
    card: HTMLElement | null,
    body: HTMLElement | null,
    stub: HTMLElement | null,
): boolean {
    if (typeof window === 'undefined' || typeof document === 'undefined') return false;
    if (!card || !body || !stub) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (pending) {
        abortMissionTransition();
    }

    const oldMain = card.closest('main') ?? document.querySelector('main');
    if (!(oldMain instanceof HTMLElement)) return false;

    const bodyRect = body.getBoundingClientRect();
    const stubRect = stub.getBoundingClientRect();
    if (bodyRect.width === 0 || bodyRect.height === 0 || stubRect.width === 0) return false;

    const startedAt = performance.now();
    let overlay: HTMLDivElement | null = null;

    try {
        overlay = document.createElement('div');
        overlay.className = 'mission-transition-overlay';
        overlay.setAttribute('aria-hidden', 'true');

        const cardStyle = window.getComputedStyle(card);
        const bodyStyle = window.getComputedStyle(body);
        const stubStyle = window.getComputedStyle(stub);
        const radius = cardStyle.borderTopLeftRadius || '12px';
        const borderColor = cardStyle.borderTopColor || stubStyle.borderTopColor;
        const sideBySide = stubRect.left >= bodyRect.right - 2;
        const bodyRadiusFrom = sideBySide ? `${radius} 0 0 ${radius}` : `${radius} ${radius} 0 0`;
        const stubRadiusFrom = sideBySide ? `0 ${radius} ${radius} 0` : `0 0 ${radius} ${radius}`;
        const stubBackground = compositeOver(stubStyle.backgroundColor, bodyStyle.backgroundColor);

        const hiddenCards: HTMLElement[] = [];
        const siblingClones: HTMLElement[] = [];

        const bodyClone = body.cloneNode(true) as HTMLElement;
        stripIds(bodyClone);
        bodyClone.classList.add('mission-flight-body');
        bodyClone.style.position = 'fixed';
        bodyClone.style.left = `${bodyRect.left}px`;
        bodyClone.style.top = `${bodyRect.top}px`;
        bodyClone.style.width = `${bodyRect.width}px`;
        bodyClone.style.height = `${bodyRect.height}px`;
        bodyClone.style.margin = '0';
        bodyClone.style.borderRadius = bodyRadiusFrom;
        bodyClone.style.overflow = 'hidden';
        bodyClone.style.boxShadow = `inset 0 0 0 1px ${borderColor}`;
        bodyClone.style.backgroundColor = bodyStyle.backgroundColor;
        bodyClone.style.zIndex = '2';
        bodyClone.style.pointerEvents = 'none';

        const stubClone = stub.cloneNode(true) as HTMLElement;
        stripIds(stubClone);
        stubClone.classList.add('mission-flight-stub');
        stubClone.querySelectorAll(':scope > span[aria-hidden="true"]').forEach((el) => el.remove());
        stubClone.style.position = 'fixed';
        stubClone.style.left = `${stubRect.left}px`;
        stubClone.style.top = `${stubRect.top}px`;
        stubClone.style.width = `${stubRect.width}px`;
        stubClone.style.height = `${stubRect.height}px`;
        stubClone.style.margin = '0';
        stubClone.style.borderRadius = stubRadiusFrom;
        stubClone.style.backgroundColor = stubBackground;
        stubClone.style.transformOrigin = 'center center';
        stubClone.style.boxShadow = '0 12px 24px rgb(16 38 76 / 0.16)';
        stubClone.style.zIndex = '3';
        stubClone.style.pointerEvents = 'none';

        overlay.append(bodyClone, stubClone);

        const cards = Array.from(oldMain.querySelectorAll<HTMLElement>('.ticket-card'));
        cards.forEach((candidate) => {
            if (candidate !== card) {
                const rect = candidate.getBoundingClientRect();
                const visible = rect.bottom > -80 && rect.top < window.innerHeight + 80;
                if (visible) {
                    const clone = candidate.cloneNode(true) as HTMLElement;
                    stripIds(clone);
                    clone.classList.add('mission-flight-card');
                    clone.style.position = 'fixed';
                    clone.style.left = `${rect.left}px`;
                    clone.style.top = `${rect.top}px`;
                    clone.style.width = `${rect.width}px`;
                    clone.style.height = `${rect.height}px`;
                    clone.style.margin = '0';
                    clone.style.zIndex = '1';
                    clone.style.pointerEvents = 'none';
                    overlay?.appendChild(clone);
                    siblingClones.push(clone);
                }
            }
            candidate.style.visibility = 'hidden';
            hiddenCards.push(candidate);
        });

        document.body.appendChild(overlay);
        setScrollLock(true);

        const preTimeline = gsap.timeline({ paused: true });
        preTimeline.set(stubClone, { x: 0, y: 0, rotation: 0, opacity: 1 }, 0);
        let previousTime = 0;
        STUB_PATH.forEach((step) => {
            const stepTime = step.t * MOTION_SPEED;
            preTimeline.to(
                stubClone,
                {
                    x: step.x,
                    y: step.y,
                    rotation: step.rotation,
                    duration: stepTime - previousTime,
                    ease: 'none',
                },
                previousTime,
            );
            previousTime = stepTime;
        });
        preTimeline.to(
            stubClone,
            { opacity: 0, duration: MISSION_TRANSITION.stubDuration / 1000 - 0.33 * MOTION_SPEED, ease: 'power1.in' },
            0.33 * MOTION_SPEED,
        );
        preTimeline.to(
            [...siblingClones, oldMain],
            {
                opacity: 0,
                duration: MISSION_TRANSITION.backdropFadeDuration / 1000,
                ease: 'power1.out',
            },
            MISSION_TRANSITION.backdropFadeStart / 1000,
        );

        const elapsed = (performance.now() - startedAt) / 1000;
        preTimeline.seek(elapsed, false);
        preTimeline.play();

        const safetyTimer = window.setTimeout(() => {
            if (pending && pending.overlay === overlay) {
                abortMissionTransition();
            }
        }, MISSION_TRANSITION.safetyTimeout);

        pending = {
            href,
            startedAt,
            overlay,
            oldMain,
            siblingClones,
            hiddenCards,
            bodyClone,
            stubClone,
            bodyRect,
            bodyRadiusFrom,
            bodyRadiusTo: radius,
            preTimeline,
            arrivalTimeline: null,
            safetyTimer,
            consumed: false,
            completed: false,
        };

        return true;
    } catch (error) {
        overlay?.remove();
        oldMain.style.opacity = '';
        oldMain.querySelectorAll<HTMLElement>('.ticket-card').forEach((el) => {
            el.style.visibility = '';
        });
        setScrollLock(false);
        console.error('Mission transition failed to start', error);
        return false;
    }
}

export interface MissionTicketArrival {
    elapsed: number;
}

export function consumeMissionTicketArrival(): MissionTicketArrival | null {
    if (!pending || pending.consumed || pending.completed) return null;
    if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        if (path !== pending.href && !path.endsWith(pending.href)) {
            abortMissionTransition();
            return null;
        }
    }
    const p = pending;
    const elapsed = performance.now() - p.startedAt;
    if (elapsed > MISSION_TRANSITION.maxElapsed) {
        pending = null;
        teardown(p, true);
        return null;
    }
    p.consumed = true;
    return { elapsed };
}

export function bindMissionHeader(headerEl: HTMLElement): void {
    const p = pending;
    if (!p || p.completed) return;

    const elapsed = performance.now() - p.startedAt;
    if (elapsed > MISSION_TRANSITION.maxElapsed) {
        pending = null;
        teardown(p, true);
        return;
    }

    setScrollLock(true);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (window.scrollY !== 0) {
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
    }

    const target = headerEl.getBoundingClientRect();
    const timeline = gsap.timeline({ paused: true });
    timeline.set(headerEl, { opacity: 0 }, 0);
    timeline.set(
        p.bodyClone,
        {
            left: p.bodyRect.left,
            top: p.bodyRect.top,
            width: p.bodyRect.width,
            height: p.bodyRect.height,
            borderRadius: p.bodyRadiusFrom,
            opacity: 1,
        },
        0,
    );
    timeline.to(
        p.bodyClone,
        {
            left: target.left,
            top: target.top,
            width: target.width,
            height: target.height,
            borderRadius: p.bodyRadiusTo,
            duration: MISSION_TRANSITION.morphDuration / 1000,
            ease: MORPH_EASE,
        },
        MISSION_TRANSITION.morphStart / 1000,
    );
    timeline.to(
        headerEl,
        {
            opacity: 1,
            duration: MISSION_TRANSITION.headerFadeDuration / 1000,
            ease: 'power2.out',
        },
        MISSION_TRANSITION.headerFadeStart / 1000,
    );
    timeline.to(
        p.bodyClone,
        {
            opacity: 0,
            duration: MISSION_TRANSITION.cloneFadeDuration / 1000,
            ease: 'power1.inOut',
        },
        MISSION_TRANSITION.cloneFadeStart / 1000,
    );
    timeline.eventCallback('onComplete', () => completeArrival(p, headerEl));
    p.arrivalTimeline = timeline;

    const startAt = elapsed / 1000;
    if (startAt >= timeline.duration()) {
        timeline.progress(1, true);
        completeArrival(p, headerEl);
        return;
    }
    timeline.seek(startAt, false);
    timeline.play();
}
