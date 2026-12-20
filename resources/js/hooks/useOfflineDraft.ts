import { useEffect, useState } from 'react';

export function useOfflineDraft<T>(storageKey: string, initialValue: T) {
    const [value, setValue] = useState<T>(() => {
        if (typeof window === 'undefined') {
            return initialValue;
        }
        try {
            const raw = window.localStorage.getItem(storageKey);
            return raw ? (JSON.parse(raw) as T) : initialValue;
        } catch {
            return initialValue;
        }
    });

    const [savedAt, setSavedAt] = useState<string | null>(null);

    useEffect(() => {
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(value));
            setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        } catch {
            // Storage unavailable (private mode or quota)
        }
    }, [storageKey, value]);

    const clearDraft = () => {
        try {
            window.localStorage.removeItem(storageKey);
        } catch {
            // Ignore
        }
        setValue(initialValue);
        setSavedAt(null);
    };

    return { value, setValue, savedAt, clearDraft };
}
