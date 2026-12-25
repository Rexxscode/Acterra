import AOS from 'aos';

let initialized = false;

export function initAos() {
    if (typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!initialized) {
        AOS.init({
            duration: 700,
            easing: 'ease-out-cubic',
            once: true,
            offset: 60,
            disable: () => prefersReducedMotion,
        });
        initialized = true;
        return;
    }

    if (prefersReducedMotion) {
        document.querySelectorAll<HTMLElement>('[data-aos]').forEach((el) => el.classList.add('aos-animate'));
        return;
    }

    AOS.refreshHard();
}
