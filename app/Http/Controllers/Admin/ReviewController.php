<?php

namespace App\Http\Controllers\Admin;

use App\Actions\ReviewSubmissionAction;
use App\Http\Controllers\Controller;
use App\Models\Submission;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function review(
        Request $request,
        Submission $submission,
        ReviewSubmissionAction $action,
    ): RedirectResponse {
        $validated = $request->validate([
            'decision' => ['required', 'in:approve,request_revision'],
            'reviewer_feedback' => ['nullable', 'string', 'max:1000'],
        ]);

        $action->execute(
            reviewer: $request->user(),
            submission: $submission,
            decision: $validated['decision'],
            feedback: $validated['reviewer_feedback'] ?? null,
        );

        $isEn = $request->session()->get('locale') === 'en';

        if ($validated['decision'] === 'approve') {
            return back()->with(
                'success',
                $isEn ? 'Submission approved and Verified Gold Stamp issued!' : 'Bukti disetujui dan Stempel Emas Terverifikasi berhasil diterbitkan!',
            );
        }

        return back()->with(
            'success',
            $isEn ? 'Revision feedback sent to the explorer.' : 'Catatan revisi telah dikirim ke penjelajah.',
        );
    }
}
