let sharedAudioContext: AudioContext | null = null;
let sharedBuffer: AudioBuffer | null = null;
let sharedBufferRate = 0;

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    const AudioContextClass =
        window.AudioContext ??
        (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
        sharedAudioContext = new AudioContextClass();
    }
    return sharedAudioContext;
}

function getTearBuffer(ctx: AudioContext): AudioBuffer {
    if (sharedBuffer && sharedBufferRate === ctx.sampleRate) {
        return sharedBuffer;
    }

    const duration = 0.68;
    const sampleRate = ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const channel = buffer.getChannelData(0);

    let crackle = 0;
    for (let i = 0; i < frameCount; i += 1) {
        const progress = i / frameCount;
        if (Math.random() < 0.07) {
            crackle = 0.45 + Math.random() * 0.55;
        }
        crackle *= 0.945;
        const envelope = Math.pow(Math.sin(Math.PI * Math.min(1, progress * 1.08)), 0.65);
        channel[i] = (Math.random() * 2 - 1) * (0.3 + crackle) * envelope;
    }

    sharedBuffer = buffer;
    sharedBufferRate = sampleRate;
    return buffer;
}

export function primePaperTearSound(): void {
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        getTearBuffer(ctx);
    } catch {
        // Audio is optional
    }
}

/**
 * Synthesizes a short paper-tear sound (crackly filtered noise sweep) with the Web Audio API,
 * so no audio asset download is required.
 */
export function playPaperTearSound(): void {
    try {
        const ctx = sharedAudioContext;
        if (!ctx || ctx.state === 'closed') return;
        if (ctx.state === 'suspended') {
            void ctx.resume().catch(() => undefined);
        }

        const duration = 0.68;
        const now = ctx.currentTime + 0.01;
        const buffer = getTearBuffer(ctx);

        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const highpass = ctx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.setValueAtTime(700, now);

        const bandpass = ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.Q.setValueAtTime(0.9, now);
        bandpass.frequency.setValueAtTime(2100, now);
        bandpass.frequency.exponentialRampToValueAtTime(3800, now + 0.24);
        bandpass.frequency.exponentialRampToValueAtTime(1300, now + duration);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.42, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.28, now + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        source.connect(highpass);
        highpass.connect(bandpass);
        bandpass.connect(gain);
        gain.connect(ctx.destination);

        source.start(now);
        source.stop(now + duration + 0.02);
    } catch {
        // Audio is an enhancement; never block navigation if it fails.
    }
}
