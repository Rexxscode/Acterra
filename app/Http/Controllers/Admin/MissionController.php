<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Mission;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MissionController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category' => ['required', 'in:technology,language,leadership'],
            'difficulty' => ['required', 'in:beginner,intermediate,advanced'],
            'estimated_minutes' => ['required', 'integer', 'min:5', 'max:240'],
            'points' => ['required', 'integer', 'min:50', 'max:1000'],
            'verification_mode' => ['required', 'in:instant,admin_review'],
            'title_id' => ['required', 'string', 'min:5', 'max:160'],
            'title_en' => ['required', 'string', 'min:5', 'max:160'],
            'summary_id' => ['required', 'string', 'min:10', 'max:400'],
            'summary_en' => ['required', 'string', 'min:10', 'max:400'],
            'step_1_id' => ['required', 'string', 'max:280'],
            'step_1_en' => ['required', 'string', 'max:280'],
            'step_2_id' => ['required', 'string', 'max:280'],
            'step_2_en' => ['required', 'string', 'max:280'],
        ]);

        $mission = DB::transaction(function () use ($request, $validated): Mission {
            $prefix = strtoupper(substr($validated['category'], 0, 4));
            $nextNum = 1;

            foreach (Mission::where('category', $validated['category'])->pluck('code') as $existingCode) {
                if (preg_match('/^ACT-'.preg_quote($prefix, '/').'-(\d+)$/', (string) $existingCode, $matches)) {
                    $nextNum = max($nextNum, (int) $matches[1] + 1);
                }
            }

            do {
                $code = sprintf('ACT-%s-%02d', $prefix, $nextNum);
                $nextNum++;
            } while (Mission::where('code', $code)->exists());

            $baseSlug = Str::slug($validated['title_en']) ?: 'mission';
            $slug = $baseSlug;
            $counter = 2;
            while (Mission::where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }

            $baseStamp = strtoupper(Str::limit(Str::slug($validated['title_en'], '-'), 12, ''));
            if ($baseStamp === '') {
                $baseStamp = 'STAMP';
            }
            $stampCode = $baseStamp;
            $stampCounter = 2;
            while (Mission::where('stamp_code', $stampCode)->exists()) {
                $suffix = '-'.$stampCounter;
                $stampCode = Str::limit($baseStamp, 12 - strlen($suffix), '').$suffix;
                $stampCounter++;
            }

            $mission = Mission::create([
                'slug' => $slug,
                'code' => $code,
                'category' => $validated['category'],
                'difficulty' => $validated['difficulty'],
                'estimated_minutes' => $validated['estimated_minutes'],
                'points' => $validated['points'],
                'verification_mode' => $validated['verification_mode'],
                'stamp_code' => $stampCode,
                'title_id' => $validated['title_id'],
                'title_en' => $validated['title_en'],
                'summary_id' => $validated['summary_id'],
                'summary_en' => $validated['summary_en'],
                'objective_id' => $validated['summary_id'],
                'objective_en' => $validated['summary_en'],
                'evidence_prompt_id' => 'Tuliskan ringkasan hasil dan pelajaran utama dari aksi nyatamu.',
                'evidence_prompt_en' => 'Write a brief summary of your results and main takeaway.',
                'status' => 'published',
            ]);

            $mission->steps()->createMany([
                ['step_order' => 1, 'text_id' => $validated['step_1_id'], 'text_en' => $validated['step_1_en']],
                ['step_order' => 2, 'text_id' => $validated['step_2_id'], 'text_en' => $validated['step_2_en']],
            ]);

            ActivityLog::create([
                'actor_id' => $request->user()->id,
                'action' => 'mission.created',
                'subject_type' => Mission::class,
                'subject_id' => $mission->id,
                'meta_json' => ['code' => $mission->code, 'title' => $mission->title_en],
            ]);

            return $mission;
        });

        $isEn = $request->session()->get('locale') === 'en';

        return back()->with('success', $isEn
            ? "Mission {$mission->code} published!"
            : "Misi {$mission->code} diterbitkan!");
    }

    public function toggleStatus(Request $request, Mission $mission): RedirectResponse
    {
        $nextStatus = $mission->status === 'published' ? 'archived' : 'published';
        $mission->update(['status' => $nextStatus]);

        ActivityLog::create([
            'actor_id' => $request->user()->id,
            'action' => 'mission.status_changed',
            'subject_type' => Mission::class,
            'subject_id' => $mission->id,
            'meta_json' => ['code' => $mission->code, 'status' => $nextStatus],
        ]);

        $isEn = $request->session()->get('locale') === 'en';
        $statusId = $nextStatus === 'published' ? 'diterbitkan' : 'diarsipkan';

        return back()->with('success', $isEn ? "{$mission->code} → {$nextStatus}" : "{$mission->code} → {$statusId}");
    }
}
