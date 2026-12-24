<?php

namespace App\Http\Controllers\Admin;

use App\Actions\ReviewSubmissionAction;
use App\Http\Controllers\Controller;
use App\Models\Submission;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    public function review(
        Request $request,
        Submission $submission,
        ReviewSubmissionAction $action,
    ): RedirectResponse {
        $isEn = $request->session()->get('locale') === 'en';

        if ($submission->status !== 'submitted') {
            return back()->with(
                'error',
                $isEn
                    ? 'This submission has already been finalized and cannot be reviewed again.'
                    : 'Pengajuan ini sudah final dan tidak dapat ditinjau ulang.',
            );
        }

        $validated = $request->validate([
            'decision' => ['required', 'in:approve,request_revision'],
            'reviewer_feedback' => ['nullable', 'string', 'max:1000'],
        ]);

        try {
            $action->execute(
                reviewer: $request->user(),
                submission: $submission,
                decision: $validated['decision'],
                feedback: $validated['reviewer_feedback'] ?? null,
            );
        } catch (ValidationException $e) {
            return back()->with(
                'error',
                $e->validator->errors()->first('decision') ?: $e->getMessage(),
            );
        }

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
