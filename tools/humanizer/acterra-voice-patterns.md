# Panduan voice ACTERRA untuk humanizer (ID + EN)

Dokumen ini menyesuaikan skill `humanizer` (prosa Inggris) ke copy ACTERRA yang
dwibahasa. Isinya panduan keputusan, bukan edit. Belum ada copy yang diubah.

## Register

- **Gelar:** *Professional Expedition* — tenang, konkret, berorientasi pelajar SMA/SMK/MA.
- **Bahasa Indonesia:** pakai "kamu" untuk sapaan pelajar (konsisten dengan copy yang
  ada), hindari "Anda" kecuali di konteks formal/mentor.
- **Bahasa Inggris:** kalimat pendek, kata kerja aktif, hindari hype startup.
- **Nada motivasi:** boleh hangat, tapi setiap kalimat motivasi harus menempel pada
  aksi atau bukti konkret (langkah, stempel, refleksi, bukti).

## Padanan pola AI-tell Inggris → Indonesia

| Pola humanizer | Tanda di copy Inggris | Padanan yang dicari di copy Indonesia |
| --- | --- | --- |
| 1. Not X but Y | "not just vocabulary", "instead of a shallow..." | "bukan sekadar …", "tak hanya … tetapi juga", "bukan cuma …" |
| 2. One-line closer | "That's the real win", "Let that sink in" | "Itulah intinya", "Di situlah bedanya", "Pada akhirnya, …" |
| 3. Sayings that sound deep | "at its core", "the currency of" | "pada intinya", "adalah inti dari", "jantung dari", "wujud nyata" |
| 4. Staged run-up | "Here's the thing", "Let's dive in" | "Mari kita …", "Yuk, simak …", "Berikut adalah …" |
| 5. Arguing with no one | "I'm not saying", "don't get me wrong" | "Bukan berarti …", "Bukan rahasia lagi …", "Semua pasti setuju …" |
| 6. Forced triads | three-item list where two would do | daftar tiga hal yang salah satunya tambahan kosong |
| 7. Repeated sentence openings | "We checked… We checked…" | kalimat beruntun mulai dengan "Kami… Kami…" / "Ini… Ini…" |
| 8. Dashes everywhere | em dash sebagai konektor terus-menerus | em dash berulang untuk menyambung klausa (kecuali dialog/ungkapan) |
| 9. Stacked qualifiers | "could potentially", "might arguably" | "bisa jadi mungkin", "sekiranya bisa", "cukup sangat" |
| 11. Missing subjects | "An error was made" | "Telah dilakukan …", "Dilengkapi … untuk …" tanpa subjek yang wajar |
| 12. Overused AI words | "delve", "elevate", "seamless", "robust", "journey" | "di era digital", "mendalam", "signifikan", "optimal", "solusi menyeluruh", "perjalanan" (non-ekspedisi), "memberdayakan" |
| 13. Inflated significance | "changes how teams think about work" | "mengubah cara kita memandang …", "bukti nyata bahwa …", "tidak diragukan lagi" |
| 15. Shallow -ing phrases | "underscoring", "reflecting" | ", menunjukkan bahwa …", ", mencerminkan …", ", sekaligus membuktikan …" |
| 16. Sales language | "breathtaking", "unmatched" | "spektakuler", "tak tertandingi", "solusi terbaik", "revolusioner" |
| 17. Borrowed authority | "experts say" | "menurut para ahli", "sebuah studi menunjukkan" tanpa sumber |
| 19. Bold as decoration | every bullet labeled bold | bold di setiap label daftar yang isinya mengulang label |
| 22. Chatbot residue | "Great question!", "Let me know" | "Pertanyaan bagus!", "Semoga membantu!", "Jangan ragu bertanya" di teks statis |
| 25. Writing about the document | "the table below compares" | "tabel di bawah ini membandingkan", "berkas ini dibuat untuk …" |

Catatan skill: pola 8, 9, 10, 11, 12, 21, 25 *weak alone* — satu kemunculan bukan
alasan edit. Kecuali copy yang memang mengandung chatbot residue (22) atau klaim palsu.

## Aturan untuk copy dwibahasa

1. **Paritas key.** Setiap key di `en.ts` dan `id.ts` harus menyampaikan informasi yang
   sama. Jangan sampai satu bahasa menyebut "evidence" sedangkan bahasa lain tidak.
2. **Edit satu pasang.** Jika mengubah `en.ts` key X, cek `id.ts` key X di pasangan
   edit yang sama (atau sebaliknya), kecuali operator hanya minta satu bahasa.
3. **Protected strings.** Tagline, nama fitur, angka, dan istilah teknis di
   `README.md` bagian "Yang dilindungi" tidak ikut ditulis ulang.
4. **Gaya percakapan jangan dirapikan.** Em dash di `PhraseCardSeeder.php` adalah
   bagian dari gaya ucapan asli; jangan dikoreksi hanya karena pola 8.
5. **Verifikasi setelah edit.** `npm run typecheck` (schema `TranslationSchema`
   mengikat key `en.ts` ke `id.ts`), lalu baca ulang diff.

## Contoh arah edit (generik, belum diterapkan ke copy)

| Sebelum (pola) | Arah sesudah |
| --- | --- |
| "Culture Tips directly tackle cross-border communication anxiety, not just vocabulary." (#1) | "Culture Tips cover the context behind each phrase, including the fear of getting the tone wrong." |
| "Built to WCAG 2.1 AA contrast, full keyboard navigation, and automatic local draft backup…" (grammar) | "Built to WCAG 2.1 AA contrast standards, with full keyboard navigation and automatic local draft backup…" |
| "Mengapa kami membangun paspor dampak, bukan sekadar papan poin" (#1) | pertahankan jika operator menganggap posisi "bukan sekadar papan poin" memang pesan produk; kalau tidak, "Mengapa kami membangun paspor dampak yang bisa diverifikasi" |
| "Poin hanyalah penanda langkah; bukti nyata dan refleksi adalah inti pengakuan." (#3) | "Poin hanya menandai langkah. Yang diakui adalah bukti nyata dan refleksinya." |
| "accelerate verified impact together" (#16/#13) | "join students from other schools to work on missions that get mentor-verified" |

Contoh di atas hanya arah; keputusan akhir tetap di backlog setelah operator review.
