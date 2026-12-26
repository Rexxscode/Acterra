import type { ReactNode } from 'react';

interface AuthShellProps {
    hero: ReactNode;
    aside?: ReactNode;
    children: ReactNode;
}

export function AuthShell({ hero, aside, children }: AuthShellProps) {
    return (
        <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-14 sm:px-6 sm:pt-10 lg:pt-10 lg:pb-20">
            <div className="grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-12">
                <div
                    data-aos="fade-right"
                    className="lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:pt-2"
                >
                    {hero}
                </div>

                <section
                    data-aos="fade-up"
                    data-aos-delay="80"
                    className="rounded-3xl border border-white/80 bg-surface-card/95 p-6 shadow-[0_24px_60px_-32px_rgba(15,23,42,0.28)] backdrop-blur-md sm:p-8 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:p-8"
                >
                    {children}
                </section>

                {aside && (
                    <aside
                        data-aos="fade-right"
                        data-aos-delay="160"
                        className="lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-end"
                    >
                        {aside}
                    </aside>
                )}
            </div>
        </div>
    );
}
