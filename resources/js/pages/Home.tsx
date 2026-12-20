import { Head } from '@inertiajs/react';
import { Compass } from 'lucide-react';

export default function Home() {
    return (
        <>
            <Head title="Make Actions Matter" />
            <main className="flex min-h-screen items-center justify-center bg-surface-bg px-6 py-16">
                <section className="w-full max-w-lg rounded-xl border border-border-hairline bg-surface-card p-8 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-navy text-white">
                        <Compass className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h1 className="font-display text-2xl font-extrabold tracking-tight text-brand-navy">
                        ACTERRA
                    </h1>
                    <p className="mt-2 text-sm text-ink-muted">
                        Global Student Impact Passport — Laravel 13 + Inertia v3 + React 19 + TypeScript + Tailwind v4
                    </p>
                </section>
            </main>
        </>
    );
}
