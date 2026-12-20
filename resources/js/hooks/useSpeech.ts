import { useCallback, useState } from 'react';

export function useSpeech() {
    const [speakingKey, setSpeakingKey] = useState<string | null>(null);

    const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

    const speak = useCallback(
        (text: string, lang: 'id-ID' | 'en-US', key: string) => {
            if (!isSupported) {
                return;
            }
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = 0.94;
            utterance.onstart = () => setSpeakingKey(key);
            utterance.onend = () => setSpeakingKey(null);
            utterance.onerror = () => setSpeakingKey(null);
            window.speechSynthesis.speak(utterance);
        },
        [isSupported],
    );

    return { speak, speakingKey, isSupported };
}
