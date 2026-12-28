<?php

namespace App\Http\Requests;

use App\Models\Mission;
use App\Rules\InstantReflection;
use Illuminate\Foundation\Http\FormRequest;

class StoreSubmissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        return $user !== null && ! $user->isAdmin();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $mission = $this->route('mission');
        $isInstant = $mission instanceof Mission && $mission->verification_mode === 'instant';

        $reflectionRules = ['required', 'string', 'min:20', 'max:2000'];

        if ($isInstant) {
            $reflectionRules[] = new InstantReflection($this->instantReflectionMessage());
        }

        return [
            'reflection_text' => $reflectionRules,
            'evidence_url' => ['nullable', 'url', 'max:500'],
            'attachment' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            $mission = $this->route('mission');

            if (! $mission instanceof Mission || $mission->verification_mode !== 'admin_review') {
                return;
            }

            $hasUrl = trim((string) $this->input('evidence_url', '')) !== '';
            $hasAttachment = $this->hasFile('attachment');

            if (! $hasUrl && ! $hasAttachment) {
                $validator->errors()->add('evidence_url', $this->evidenceRequiredMessage());
            }
        });
    }

    private function isEnglish(): bool
    {
        return app()->getLocale() === 'en' || $this->session()->get('locale') === 'en';
    }

    private function instantReflectionMessage(): string
    {
        return $this->isEnglish()
            ? 'Write a meaningful reflection of at least 8 words with natural variation (avoid repeated words or characters).'
            : 'Tulis refleksi bermakna minimal 8 kata dengan variasi kalimat yang wajar (hindari kata atau karakter berulang).';
    }

    private function evidenceRequiredMessage(): string
    {
        return $this->isEnglish()
            ? 'Upload an evidence link OR a photo/PDF attachment for mentor-verified missions.'
            : 'Wajib unggah tautan bukti ATAU lampiran foto/PDF untuk misi verifikasi mentor.';
    }
}
