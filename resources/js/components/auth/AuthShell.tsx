import type { ReactNode } from 'react';
import { BrandLockup } from '@/components/brand/Logo';

interface AuthShellProps {
    hero: ReactNode;
    aside?: ReactNode;
    children: ReactNode;
}

export function AuthShell({ hero, aside, children }: AuthShellProps) {
    return (
        <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-14 sm:px-6 sm:pt-10 lg:pt-10 lg:pb-20">
            <div className="flex flex-col gap-8 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12 lg:gap-y-8">
                <div className="contents lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-8">
                    <div data-aos="fade-right" className="order-1 lg:pt-2">
                        {hero}
                    </div>

                    {aside && (
                        <aside data-aos="fade-right" data-aos-delay="160" className="order-3">
                            {aside}
                        </aside>
                    )}
                </div>

                <section
                    data-aos="fade-up"
                    data-aos-delay="80"
                    className="order-2 rounded-3xl border border-white/90 bg-surface-card p-6 shadow-[0_24px_60px_-32px_rgba(15,23,42,0.24)] sm:p-8 lg:order-none lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:p-8"
                >
                    <div className="mb-5 border-b border-border-hairline pb-5">
                        <BrandLockup className="h-7 w-auto text-brand-navy sm:h-8" />
                    </div>
                    {children}
                </section>
            </div>
        </div>
    );
}
