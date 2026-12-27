<?php

namespace Database\Seeders;

use App\Models\PhraseCard;
use Illuminate\Database\Seeder;

class PhraseCardSeeder extends Seeder
{
    public function run(): void
    {
        if (PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->count() >= 18) {
            return;
        }

        PhraseCard::where('source', PhraseCard::SOURCE_CURATED)->delete();

        $cards = [
            // ICE BREAKER (5)
            [
                'category' => 'ice_breaker',
                'phrase_id' => 'Halo! Senang bisa satu tim denganmu. Boleh tahu kamu dari sekolah mana?',
                'phrase_en' => 'Hi! Great to be on the same team. Which school are you joining from?',
                'pronunciation_hint' => 'hai · greit tu bi on dhe seim tim · wich skul ar yu join-ing from',
                'context_id' => 'Dipakai saat pertama kali menyapa rekan proyek dari kota atau negara lain.',
                'context_en' => 'Used when greeting a new project teammate from another city or country.',
                'culture_tip_id' => 'Di banyak negara Barat & Australia, menyapa langsung dengan nama depan dan nada hangat terasa akrab dan tidak dianggap kurang sopan.',
                'culture_tip_en' => 'In Indonesia, adding a warm greeting like "Halo" or asking about their school builds quick rapport before jumping into tasks.',
            ],
            [
                'category' => 'ice_breaker',
                'phrase_id' => 'Maaf kalau bahasa Inggrisku masih belajar ya, tolong koreksi kalau ada yang kurang jelas.',
                'phrase_en' => 'I am still practicing my English. Please let me know if anything is unclear!',
                'pronunciation_hint' => 'ai em stil prak-ti-sing mai ing-glish · pliz let mi nou if e-ni-thing iz an-klir',
                'context_id' => 'Mengurangi rasa gugup di awal panggilan atau chat lintas negara.',
                'context_en' => 'Eases language anxiety at the start of an international call or chat.',
                'culture_tip_id' => 'Menyebut bahwa kamu sedang belajar justru membuat lawan bicara lebih sabar dan memperlambat tempo bicara secara alami.',
                'culture_tip_en' => 'Framing yourself as a learner invites mutual patience and shifts focus from perfection to clear teamwork.',
            ],
            [
                'category' => 'ice_breaker',
                'phrase_id' => 'Di kotamu sekarang jam berapa? Supaya kita bisa atur jadwal diskusi yang nyaman.',
                'phrase_en' => 'What time is it in your city right now? Let us pick a slot that works for both of us.',
                'pronunciation_hint' => 'wat taim iz it in yur si-ti rait nau · lets pik e slot dhet werks for bouth ov as',
                'context_id' => 'Mengatur pertemuan lintas zona waktu (WIB/WITA/WIT atau luar negeri).',
                'context_en' => 'Scheduling across time zones across Indonesia or international borders.',
                'culture_tip_id' => 'Menanyakan zona waktu lawan bicara duluan menunjukkan empati kepemimpinan yang langsung dihargai tim global.',
                'culture_tip_en' => 'Checking your teammate’s time zone first signals thoughtful global leadership.',
            ],
            [
                'category' => 'ice_breaker',
                'phrase_id' => 'Apa satu hal menarik dari sekolahmu yang jarang diketahui orang luar?',
                'phrase_en' => 'What is one cool thing about your school that outsiders rarely know?',
                'pronunciation_hint' => 'wats wan kul thing e-baut yur skul dhet aut-sai-derz rer-li nou',
                'context_id' => 'Pemantik obrolan budaya ringan sebelum mulai misi bahasa.',
                'context_en' => 'Light cultural icebreaker before starting a language exchange mission.',
                'culture_tip_id' => 'Pertanyaan spesifik tentang keseharian sekolah jauh lebih mudah dijawab dibanding pertanyaan luas seperti "ceritakan negaramu".',
                'culture_tip_en' => 'Specific everyday questions feel far easier to answer than broad prompts like "tell me about your country."',
            ],
            [
                'category' => 'ice_breaker',
                'phrase_id' => 'Boleh panggil aku dengan nama panggilan ini saja ya.',
                'phrase_en' => 'Feel free to call me by my nickname. It is easier to remember!',
                'pronunciation_hint' => 'fil fri tu kol mi bai mai nik-neim · its i-zi-er tu ri-mem-ber',
                'context_id' => 'Memudahkan rekan lintas negara memanggil namamu dengan nyaman.',
                'context_en' => 'Helps international peers pronounce and remember your name comfortably.',
                'culture_tip_id' => 'Di Jepang, teman baru biasanya menambahkan "-san" sampai kamu menawarkan panggilan santai; memberi tahu preferensimu membantu mencairkan suasana.',
                'culture_tip_en' => 'In Indonesia, nicknames are widely used among peers; sharing how you like to be addressed warms up the conversation.',
            ],

            // COLLABORATION (5)
            [
                'category' => 'collaboration',
                'phrase_id' => 'Bagaimana kalau kita bagi tugasnya jadi tiga bagian supaya semua kebagian peran jelas?',
                'phrase_en' => 'How about we split this into three parts so everyone has a clear role?',
                'pronunciation_hint' => 'hau e-baut wi split dhis in-tu thri parts so ev-ri-wan hez e klir roul',
                'context_id' => 'Mengusulkan pembagian peran adil di awal proyek tim.',
                'context_en' => 'Proposing fair role distribution at the start of a team mission.',
                'culture_tip_id' => 'Memakai "How about we..." terasa kolaboratif dan tidak terkesan memerintah dibanding kalimat perintah langsung.',
                'culture_tip_en' => 'Starting with "Bagaimana kalau kita..." honors Indonesia’s consensus-oriented ("musyawarah") teamwork style.',
            ],
            [
                'category' => 'collaboration',
                'phrase_id' => 'Aku bisa pegang bagian riset dan desain. Kamu lebih nyaman pegang bagian mana?',
                'phrase_en' => 'I can take research and design. Which part feels most comfortable for you?',
                'pronunciation_hint' => 'ai ken teik ri-serch end di-zain · wich part filz moust kamf-ter-bel for yu',
                'context_id' => 'Menawarkan kontribusi duluan sambil memberi ruang pilih kepada rekan tim.',
                'context_en' => 'Volunteering first while giving teammates autonomy to choose their strengths.',
                'culture_tip_id' => 'Menawarkan bagianmu terlebih dahulu memecah kebekuan saat anggota tim masih malu memilih tugas.',
                'culture_tip_en' => 'Volunteering your slice first breaks the silence when teammates feel shy claiming tasks.',
            ],
            [
                'category' => 'collaboration',
                'phrase_id' => 'Biar kita sepaham, aku rangkum hasil diskusi kita hari ini ya.',
                'phrase_en' => 'Just to make sure we are aligned, let me summarize what we agreed on today.',
                'pronunciation_hint' => 'jast tu meik syur wi ar e-laind · let mi sa-me-raiz wat wi e-grid on tu-dei',
                'context_id' => 'Menutup rapat singkat agar tidak ada salah paham akibat perbedaan bahasa.',
                'context_en' => 'Closing a short sync so language differences never cause mismatched expectations.',
                'culture_tip_id' => 'Rangkuman tertulis singkat sangat penting dalam tim lintas budaya: kata "ya/oke" di Asia Timur/Tenggara kadang berarti "aku dengar", bukan selalu "aku setuju 100%".',
                'culture_tip_en' => 'A short written recap prevents polite "yes" answers from hiding unspoken questions.',
            ],
            [
                'category' => 'collaboration',
                'phrase_id' => 'Aku agak mentok di bagian ini. Boleh minta sudut pandangmu sebentar?',
                'phrase_en' => 'I hit a small snag on this part. Could I get your perspective for a minute?',
                'pronunciation_hint' => 'ai hit e smol sneg on dhis part · kud ai get yur per-spek-tiv for e mi-nit',
                'context_id' => 'Meminta bantuan rekan tim tanpa terdengar membebani.',
                'context_en' => 'Asking a teammate for help constructively without sounding demanding.',
                'culture_tip_id' => 'Di budaya kerja internasional, meminta pendapat lebih awal dinilai proaktif, bukan tanda kelemahan.',
                'culture_tip_en' => 'Asking for someone’s perspective ("minta sudut pandang") invites respectful collaboration.',
            ],
            [
                'category' => 'collaboration',
                'phrase_id' => 'Apakah ada anggota yang belum sempat menyampaikan idenya?',
                'phrase_en' => 'Has anyone not had a chance to share their thoughts yet?',
                'pronunciation_hint' => 'hez e-ni-wan not hed e chens tu syer dher thots yet',
                'context_id' => 'Memastikan anggota yang pendiam ikut didengar dalam rapat kelompok.',
                'context_en' => 'Creating space for quieter teammates during a group discussion.',
                'culture_tip_id' => 'Menunggu 5 detik dalam hening setelah bertanya memberi waktu bagi penutur non-asli untuk menyusun kalimatnya.',
                'culture_tip_en' => 'Pausing 5 full seconds after asking gives second-language speakers time to formulate their ideas.',
            ],

            // POLITE FEEDBACK (4)
            [
                'category' => 'polite_feedback',
                'phrase_id' => 'Idemu kuat sekali! Boleh aku tambah satu saran kecil supaya makin mudah dipahami?',
                'phrase_en' => 'Your idea is super solid! May I add one small suggestion to make it even clearer?',
                'pronunciation_hint' => 'yur ai-di-e iz su-per so-lid · mei ai ed wan smol se-jes-chen',
                'context_id' => 'Memberi masukan perbaikan tanpa menjatuhkan semangat rekan tim.',
                'context_en' => 'Offering constructive improvement without discouraging your teammate.',
                'culture_tip_id' => 'Di budaya seperti Indonesia dan Jepang, memulai dengan apresiasi spesifik sebelum saran menjaga keharmonisan ("menjaga muka").',
                'culture_tip_en' => 'Leading with genuine appreciation before a suggestion protects trust across both high-context and direct cultures.',
            ],
            [
                'category' => 'polite_feedback',
                'phrase_id' => 'Aku mengerti maksudmu, tapi dari sisi pengguna HP sepertinya tombol ini agak kecil.',
                'phrase_en' => 'I see where you are coming from, though on mobile screens this button might feel a bit small.',
                'pronunciation_hint' => 'ai si wer yur ka-ming from · dhou on mou-bail skrinz dhis ba-ten mait fil smol',
                'context_id' => 'Menyampaikan perbedaan pendapat berbasis sudut pandang pengguna.',
                'context_en' => 'Disagreeing constructively by anchoring feedback in the user experience.',
                'culture_tip_id' => 'Mengalihkan fokus kritik dari "karyamu salah" ke "pengalaman pengguna" membuat diskusi tetap objektif lintas budaya.',
                'culture_tip_en' => 'Anchoring feedback to the user rather than the person keeps cross-cultural critique calm and objective.',
            ],
            [
                'category' => 'polite_feedback',
                'phrase_id' => 'Maaf, minggu ini jadwalku penuh karena ujian. Bolehkah aku bantu di bagian yang lebih ringan?',
                'phrase_en' => 'Sorry, my schedule is packed with exams this week. Could I take a lighter piece instead?',
                'pronunciation_hint' => 'so-ri mai ske-jul iz pekt with ig-zemz · kud ai teik e lai-ter pis in-sted',
                'context_id' => 'Menolak beban tugas berlebih secara jujur dan sopan sambil memberi alternatif.',
                'context_en' => 'Declining an overload honestly and politely while offering an alternative.',
                'culture_tip_id' => 'Di budaya langsung (Belanda/Jerman), menolak jujur sejak awal dengan alternatif jauh lebih dihargai daripada bilang "nanti dicoba" lalu terlambat.',
                'culture_tip_en' => 'In Indonesia, pairing a polite refusal with an alternative shows you still care about the team’s goal.',
            ],
            [
                'category' => 'polite_feedback',
                'phrase_id' => 'Terima kasih sudah mengingatkan! Aku perbaiki bagian itu sebelum jam 8 malam.',
                'phrase_en' => 'Thanks for catching that! I will update that section before 8 PM.',
                'pronunciation_hint' => 'thengks for ke-ching dhet · ai wil ap-deit dhet sek-syen bi-for eit pi-em',
                'context_id' => 'Menerima koreksi dari rekan atau mentor dengan sikap terbuka dan tenggat jelas.',
                'context_en' => 'Receiving feedback gracefully with a concrete follow-up timeline.',
                'culture_tip_id' => 'Menyebut jam/tenggat spesifik membangun kepercayaan tinggi di tim internasional.',
                'culture_tip_en' => 'Pairing gratitude with a specific deadline signals reliability across all cultures.',
            ],

            // DAILY (4)
            [
                'category' => 'daily',
                'phrase_id' => 'Terima kasih banyak atas kerja kerasmu hari ini!',
                'phrase_en' => 'Thank you so much for your hard work today!',
                'pronunciation_hint' => 'thengk yu so mach for yur hard werk tu-dei',
                'context_id' => 'Mengapresiasi kontribusi rekan tim setelah menyelesaikan satu tahap misi.',
                'context_en' => 'Appreciating a teammate after completing a mission milestone.',
                'culture_tip_id' => 'Di Jepang ada ungkapan khusus "otsukaresama" untuk menghargai usaha bersama. Mengucapkan apresiasi di akhir sesi memberi rasa kebersamaan yang serupa.',
                'culture_tip_en' => 'Recognizing effort explicitly keeps volunteer student teams motivated without relying on points alone.',
            ],
            [
                'category' => 'daily',
                'phrase_id' => 'Boleh tolong diulangi sedikit lebih pelan? Aku ingin memastikan tidak salah tangkap.',
                'phrase_en' => 'Could you repeat that a little slower? I want to make sure I got it right.',
                'pronunciation_hint' => 'kud yu ri-pit dhet e li-tel slou-er · ai wont tu meik syur ai got it rait',
                'context_id' => 'Saat suara panggilan putus-putus atau aksen lawan bicara terdengar cepat.',
                'context_en' => 'When a call lags or an unfamiliar accent feels fast.',
                'culture_tip_id' => 'Meminta pengulangan bukan hal memalukan. Penutur asli pun sering meminta lawan bicara mengulang saat koneksi kurang stabil.',
                'culture_tip_en' => 'Asking someone to slow down is completely normal in global English communication.',
            ],
            [
                'category' => 'daily',
                'phrase_id' => 'Koneksi internetku sedang agak lambat, jadi aku lanjutkan lewat pesan teks dulu ya.',
                'phrase_en' => 'My connection is a bit slow right now, so I will continue via text chat first.',
                'pronunciation_hint' => 'mai ke-nek-syen iz e bit slou rait nau · so ai wil ken-tin-yu vai-e tekst chet',
                'context_id' => 'Situasi sinyal lemah saat kerja tim jarak jauh dari HP.',
                'context_en' => 'Handling weak mobile signal cleanly during remote collaboration.',
                'culture_tip_id' => 'Memberi kabar singkat soal kondisi sinyal mencegah teman mengira kamu menghilang dari diskusi.',
                'culture_tip_en' => 'A quick heads-up about slow signal prevents awkward silence and keeps collaboration smooth.',
            ],
            [
                'category' => 'daily',
                'phrase_id' => 'Sampai jumpa di misi berikutnya! Jaga kesehatan ya.',
                'phrase_en' => 'See you on the next mission! Take good care.',
                'pronunciation_hint' => 'si yu on dhe nekst mi-syen · teik gud ker',
                'context_id' => 'Salam penutup hangat setelah menyelesaikan kolaborasi.',
                'context_en' => 'Warm sign-off after wrapping up a collaboration.',
                'culture_tip_id' => 'Menambahkan doa atau perhatian singkat seperti "take care" cocok di hampir semua budaya pelajar global.',
                'culture_tip_en' => 'Closing with a warm personal note leaves the door open for future cross-school missions.',
            ],
        ];

        foreach ($cards as $card) {
            PhraseCard::create($card);
        }
    }
}
