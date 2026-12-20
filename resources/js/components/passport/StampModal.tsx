import { Link } from '@inertiajs/react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useT } from '@/i18n/useT';
import type { NewStampFlash } from '@/types/models';
import { InkStamp } from './InkStamp';

interface StampModalProps {
    stamp: NewStampFlash | null;
    onClose: () => void;
}

export function StampModal({ stamp, onClose }: StampModalProps) {
    const { t, pick } = useT();

    if (!stamp) {
        return null;
    }

    return (
        <Modal
            open={Boolean(stamp)}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
            title={t.passport.newStampTitle}
            description={pick(stamp.mission_title_id, stamp.mission_title_en)}
        >
            <div className="flex flex-col items-center py-4 text-center">
                <InkStamp
                    stampCode={stamp.stamp_code}
                    category={stamp.category}
                    verificationBadge={stamp.verification_badge}
                    animate
                    size="lg"
                />

                <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-status-success-soft px-4 py-1.5 text-sm font-semibold text-status-success-text">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span className="font-mono tabular-nums">+{stamp.points_awarded}</span>
                    <span>{t.common.points}</span>
                </div>

                <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
                    <Button asChild variant="navy" onClick={onClose}>
                        <Link href="/passport">{t.passport.newStampCta}</Link>
                    </Button>
                    <Button variant="outline" onClick={onClose}>
                        {t.common.close}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
