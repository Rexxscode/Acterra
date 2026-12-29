import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'acterra-theme';

const THEME_EVENT = 'acterra:theme-change';
const THEME_COLOR: Record<Theme, string> = {
    light: '#F4F6FA',
    dark: '#081226',
};

export function readStoredTheme(): Theme | null {
    if (typeof window === 'undefined') return null;
    try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        return stored === 'light' || stored === 'dark' ? stored : null;
    } catch {
        return null;
    }
}

export function systemTheme(): Theme {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function currentDocumentTheme(): Theme {
    if (typeof document === 'undefined') return 'light';
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

const THEME_TRANSITION_CLASS = 'theme-transition';
const THEME_TRANSITION_WINDOW = 1000;
let themeTransitionTimer: number | null = null;

function prefersThemeTransition(): boolean {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : true;
}

export function applyDocumentTheme(theme: Theme, animate = false): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const isChange = currentDocumentTheme() !== theme;

    if (animate && isChange) {
        // Let the sky layers start their crossfade first; CSS eases surface colors
        // in shortly after without transitioning expensive box-shadows.
        root.classList.add(THEME_TRANSITION_CLASS);
        if (themeTransitionTimer !== null) {
            window.clearTimeout(themeTransitionTimer);
        }
        themeTransitionTimer = window.setTimeout(() => {
            root.classList.remove(THEME_TRANSITION_CLASS);
            themeTransitionTimer = null;
        }, THEME_TRANSITION_WINDOW);
    }

    root.classList.toggle('dark', theme === 'dark');
    root.dataset.theme = theme;
    root.style.colorScheme = theme;

    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute('content', THEME_COLOR[theme]);
    }
}

function persistTheme(theme: Theme): void {
    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Storage can be unavailable in private modes; the theme still applies for this session.
    }
}

export function setThemePreference(theme: Theme): void {
    applyDocumentTheme(theme, prefersThemeTransition());
    persistTheme(theme);
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }));
    }
}

export function useTheme(): {
    theme: Theme;
    isDark: boolean;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
} {
    const [theme, setThemeState] = useState<Theme>(() => currentDocumentTheme());

    // Sync the document attributes with the current state on mount (the inline head script
    // already picked the initial theme before first paint to avoid flashing).
    useEffect(() => {
        applyDocumentTheme(currentDocumentTheme());
    }, []);

    useEffect(() => {
        const handleThemeEvent = (event: Event) => {
            const detail = (event as CustomEvent<Theme>).detail;
            if (detail === 'light' || detail === 'dark') {
                setThemeState((prev) => (prev === detail ? prev : detail));
            }
        };

        const handleStorage = (event: StorageEvent) => {
            if (event.key !== THEME_STORAGE_KEY) return;
            const next: Theme = event.newValue === 'dark' ? 'dark' : event.newValue === 'light' ? 'light' : systemTheme();
            applyDocumentTheme(next, prefersThemeTransition());
            setThemeState(next);
        };

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handleMediaChange = (event: MediaQueryListEvent) => {
            if (readStoredTheme() !== null) return;
            const next: Theme = event.matches ? 'dark' : 'light';
            applyDocumentTheme(next, prefersThemeTransition());
            setThemeState(next);
        };

        window.addEventListener(THEME_EVENT, handleThemeEvent);
        window.addEventListener('storage', handleStorage);
        mediaQuery.addEventListener?.('change', handleMediaChange);

        return () => {
            window.removeEventListener(THEME_EVENT, handleThemeEvent);
            window.removeEventListener('storage', handleStorage);
            mediaQuery.removeEventListener?.('change', handleMediaChange);
        };
    }, []);

    const setTheme = useCallback((next: Theme) => {
        setThemePreference(next);
        setThemeState(next);
    }, []);

    const toggleTheme = useCallback(() => {
        setThemePreference(currentDocumentTheme() === 'dark' ? 'light' : 'dark');
    }, []);

    return {
        theme,
        isDark: theme === 'dark',
        setTheme,
        toggleTheme,
    };
}
