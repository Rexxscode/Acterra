import { useCallback, useEffect, useRef, useState } from 'react';

function readStoredDraft<T>(storageKey: string, fallback: T): T {
    if (typeof window === 'undefined') {
        return fallback;
    }
    try {
        const raw = window.localStorage.getItem(storageKey);
        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
        return fallback;
    }
}

export function useOfflineDraft<T>(storageKey: string, initialValue: T) {
    const initialRef = useRef(initialValue);
    initialRef.current = initialValue;

    const [value, setValueState] = useState<T>(() => readStoredDraft(storageKey, initialValue));
    const [savedAt, setSavedAt] = useState<string | null>(null);
    const isDirtyRef = useRef(false);
    const prevKeyRef = useRef(storageKey);

    useEffect(() => {
        if (prevKeyRef.current !== storageKey) {
            prevKeyRef.current = storageKey;
            isDirtyRef.current = false;
            setValueState(readStoredDraft(storageKey, initialRef.current));
            setSavedAt(null);
        }
    }, [storageKey]);

    const setValue = useCallback((next: T | ((prev: T) => T)) => {
        isDirtyRef.current = true;
        setValueState(next);
    }, []);

    useEffect(() => {
        if (!isDirtyRef.current) {
            return;
        }
        const timer = window.setTimeout(() => {
            try {
                window.localStorage.setItem(storageKey, JSON.stringify(value));
                setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            } catch {
                // Storage unavailable (private mode or quota)
            }
        }, 350);

        return () => window.clearTimeout(timer);
    }, [storageKey, value]);

    const clearDraft = useCallback(() => {
        isDirtyRef.current = false;
        try {
            window.localStorage.removeItem(storageKey);
        } catch {
            // Ignore
        }
        setValueState(initialRef.current);
        setSavedAt(null);
    }, [storageKey]);

    return { value, setValue, savedAt, clearDraft };
}
