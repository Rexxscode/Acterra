import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Sparkles } from 'lucide-react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { useT } from '@/i18n/useT';
import { AppLayout } from '@/layouts/AppLayout';
import type { SharedProps } from '@/types/models';

export default function Login() {
    const { demo_accounts } = usePage<SharedProps>().props;
    const { t } = useT();

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <AppLayout>
            <Head title={t.auth.loginTitle} />

            <div className="mx-auto grid max-w-4xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
                {/* Standard Email Login */}
                <section className="rounded-xl border border-border-hairline bg-surface-card p-6 sm:p-8 lg:col-span-7">
                    <h1 className="font-display text-2xl font-extrabold text-brand-navy">{t.auth.loginTitle}</h1>
                    <p className="mt-1.5 text-sm text-ink-muted">{t.auth.loginSubtitle}</p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-brand-navy">
                                {t.auth.email}
                            </label>
                            <input
                                id="email"
                                type="email"
                                required
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-ink-body"
                            />
                            {errors.email && <p className="mt-1 text-xs font-medium text-destructive">{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-brand-navy">
                                {t.auth.password}
                            </label>
                            <input
                                id="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-ink-body"
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs font-medium text-destructive">{errors.password}</p>
                            )}
                        </div>

                        <Button type="submit" variant="primary" className="w-full" disabled={processing}>
                            {processing ? t.common.loading : t.auth.submitLogin}
                        </Button>
                    </form>

                    <p className="mt-5 text-center text-sm text-ink-muted">
                        {t.auth.noAccount}{' '}
                        <Link href="/register" className="font-semibold text-brand-blue hover:underline">
                            {t.nav.register}
                        </Link>
                    </p>
                </section>

                {/* 1-Click Judge Demo Access */}
                <aside className="rounded-xl border border-brand-navy bg-brand-navy p-6 text-white sm:p-8 lg:col-span-5">
                    <div className="inline-flex items-center gap-2 font-display text-lg font-extrabold">
                        <Sparkles className="h-5 w-5 text-accent-amber" aria-hidden="true" />
                        {t.auth.quickDemoHeading}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{t.auth.quickDemoSub}</p>

                    <div className="mt-5 space-y-3">
                        {demo_accounts.map((account) => (
                            <button
                                key={account.key}
                                type="button"
                                onClick={() => router.post(`/demo-login/${account.key}`)}
                                className="flex w-full items-center justify-between rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-left transition-colors hover:bg-white/20 cursor-pointer"
                            >
                                <div>
                                    <p className="text-sm font-bold text-white">{account.label}</p>
                                    <p className="text-xs text-slate-300">
                                        {account.school_name} · {account.country_code}
                                    </p>
                                </div>
                                <span className="rounded bg-accent-amber px-2 py-0.5 font-mono text-[11px] font-bold text-brand-navy uppercase">
                                    {account.role}
                                </span>
                            </button>
                        ))}
                    </div>
                </aside>
            </div>
        </AppLayout>
    );
}
