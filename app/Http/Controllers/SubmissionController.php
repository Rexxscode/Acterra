<?php

namespace App\Http\Controllers;

use App\Actions\CompleteOrSubmitMissionAction;
use App\Http\Requests\StoreSubmissionRequest;
use App\Models\Mission;
use Illuminate\Http\RedirectResponse;

class SubmissionController extends Controller
{
    public function store(
        StoreSubmissionRequest $request,
        Mission $mission,
        CompleteOrSubmitMissionAction $action,
    ): RedirectResponse {
        abort_if($mission->status !== 'published', 404);

        $result = $action->execute(
            user: $request->user(),
            mission: $mission,
            reflectionText: $request->string('reflection_text')->toString(),
            evidenceUrl: $request->string('evidence_url')->toString() ?: null,
            attachment: $request->file('attachment'),
        );

        $isEn = $request->session()->get('locale') === 'en';

        if ($result['already_completed']) {
            return back()->with(
                'success',
                $isEn
                    ? 'This mission is already recorded in your passport.'
                    : 'Misi ini sudah tercatat di paspormu.',
            );
        }

        if ($result['pending_review']) {
            return back()->with(
                'success',
                $isEn
                    ? 'Your previous evidence is still awaiting mentor review. No new submission was created.'
                    : 'Bukti sebelumnya masih menunggu ulasan mentor. Tidak ada pengajuan baru yang dibuat.',
            );
        }

        if ($result['steps_incomplete']) {
            return back()->withErrors([
                'step_id' => $isEn
                    ? 'Complete all mission steps before submitting your evidence.'
                    : 'Selesaikan semua langkah misi terlebih dahulu sebelum mengirim bukti.',
            ]);
        }

        if ($result['approved'] && $result['stamp']) {
            return back()
                ->with('success', $isEn ? 'Mission completed! Your stamp has been issued.' : 'Misi selesai! Stempel baru tercetak di paspormu.')
                ->with('new_stamp', [
                    'mission_title_id' => $mission->title_id,
                    'mission_title_en' => $mission->title_en,
                    'category' => $mission->category,
                    'stamp_code' => $mission->stamp_code,
                    'verification_badge' => $result['stamp']->verification_badge,
                    'points_awarded' => $result['stamp']->points_awarded,
                ]);
        }

        return back()->with(
            'success',
            $isEn
                ? 'Evidence submitted! Awaiting mentor verification for your Verified Gold Stamp.'
                : 'Bukti berhasil dikirim! Menunggu ulasan mentor untuk Stempel Emas Terverifikasi.',
        );
    }
}
