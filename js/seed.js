import { addSubject, addTopic, addQuestion } from "./tracker.js";

// Paket starter. Cek lagi akurasinya (idealnya oleh guru) sebelum dirilis publik.
const PACK = [
  {
    name: "Matematika", level: "SMA", topic: "Limit Fungsi",
    questions: [
      {
        text: "Nilai lim x→2 (x² − 4)/(x − 2) adalah ...",
        options: ["0", "2", "4", "Tak terhingga"], correctIndex: 2,
        explanation: "Kalau x = 2 langsung disubstitusi, hasilnya 0/0 (bentuk tak tentu). Setelah difaktorkan, (x² − 4)/(x − 2) = x + 2, jadi limitnya 2 + 2 = 4.",
        solution: "Faktorkan pembilang: x² − 4 = (x − 2)(x + 2). Coret (x − 2) di pembilang dan penyebut, sisanya x + 2. Substitusi x = 2, hasilnya 4."
      },
      {
        text: "Nilai lim x→3 (2x + 1) adalah ...",
        options: ["5", "6", "7", "9"], correctIndex: 2,
        explanation: "Fungsi 2x + 1 kontinu, jadi limit di x = 3 sama dengan nilai fungsinya: 2(3) + 1 = 7.",
        solution: "Substitusi langsung x = 3: 2 × 3 + 1 = 6 + 1 = 7."
      },
      {
        text: "Nilai lim x→0 (sin x)/x adalah ...",
        options: ["0", "1", "Tak terhingga", "Tidak ada"], correctIndex: 1,
        explanation: "Ini limit trigonometri dasar yang harus dihafal: lim x→0 (sin x)/x = 1.",
        solution: "Substitusi langsung menghasilkan 0/0, jadi pakai rumus dasar lim x→0 (sin x)/x = 1."
      }
    ]
  },
  {
    name: "IPA", level: "SMP", topic: "Gerak Lurus",
    questions: [
      {
        text: "Mobil menempuh 120 km dalam 2 jam. Kecepatan rata-ratanya adalah ...",
        options: ["40 km/jam", "60 km/jam", "120 km/jam", "240 km/jam"], correctIndex: 1,
        explanation: "Kecepatan rata-rata = jarak ÷ waktu = 120 km ÷ 2 jam = 60 km/jam.",
        solution: "Pakai rumus v = s / t. Masukkan s = 120 km dan t = 2 jam: v = 120 / 2 = 60 km/jam."
      },
      {
        text: "Satuan SI untuk percepatan adalah ...",
        options: ["m/s", "m/s²", "N", "J"], correctIndex: 1,
        explanation: "Percepatan adalah perubahan kecepatan (m/s) per satuan waktu (s), jadi satuannya m/s².",
        solution: "Percepatan = Δv / t, satuannya (m/s) / s = m/s². Newton (N) satuan gaya dan Joule (J) satuan energi."
      },
      {
        text: "Benda jatuh bebas dari diam. Jika g = 10 m/s², kecepatannya setelah 3 detik adalah ...",
        options: ["10 m/s", "20 m/s", "30 m/s", "60 m/s"], correctIndex: 2,
        explanation: "Pada jatuh bebas dari diam, kecepatan bertambah 10 m/s tiap detik, sehingga setelah 3 detik menjadi 30 m/s.",
        solution: "Pakai v = g × t. Masukkan g = 10 dan t = 3: v = 10 × 3 = 30 m/s."
      }
    ]
  },
  {
    name: "IPS", level: "SMP", topic: "Kegiatan Ekonomi",
    questions: [
      {
        text: "Kegiatan menggunakan barang atau jasa untuk memenuhi kebutuhan disebut ...",
        options: ["Produksi", "Distribusi", "Konsumsi", "Investasi"], correctIndex: 2,
        explanation: "Konsumsi adalah kegiatan menggunakan atau menghabiskan barang dan jasa untuk memenuhi kebutuhan.",
        solution: "Ingat tiga kegiatan ekonomi: produksi (membuat), distribusi (menyalurkan), konsumsi (menggunakan)."
      },
      {
        text: "Kegiatan menciptakan atau menambah nilai guna suatu barang disebut ...",
        options: ["Produksi", "Konsumsi", "Distribusi", "Tabungan"], correctIndex: 0,
        explanation: "Produksi adalah kegiatan menghasilkan atau menambah nilai guna barang, misalnya mengolah kayu menjadi meja.",
        solution: "Kata kuncinya \"menambah nilai guna\". Itu ciri produksi, bukan konsumsi atau distribusi."
      },
      {
        text: "Menurut hukum permintaan, jika harga naik (hal lain tetap), jumlah barang yang diminta akan ...",
        options: ["Naik", "Turun", "Tetap", "Tidak terbatas"], correctIndex: 1,
        explanation: "Hukum permintaan: harga dan jumlah yang diminta berbanding terbalik. Harga naik, pembeli cenderung membeli lebih sedikit.",
        solution: "Pikirkan sebagai pembeli: kalau barang jadi lebih mahal, kamu cenderung membeli lebih sedikit. Jadi jumlah diminta turun."
      }
    ]
  },
  {
    name: "Bahasa Inggris", level: "SMP", topic: "Simple Past Tense",
    questions: [
      {
        text: "Yesterday, she ___ to school by bus.",
        options: ["go", "went", "gone", "goes"], correctIndex: 1,
        explanation: "\"Yesterday\" menunjukkan waktu lampau, jadi pakai verb 2 (past form). Bentuk lampau dari go adalah went.",
        solution: "Cari keterangan waktu: \"yesterday\" = lampau. Ubah verb ke bentuk kedua: go → went."
      },
      {
        text: "They ___ football last Sunday.",
        options: ["play", "played", "playing", "plays"], correctIndex: 1,
        explanation: "\"Last Sunday\" menunjukkan waktu lampau. Verb beraturan (regular) ditambah -ed: play → played.",
        solution: "\"Last Sunday\" = lampau. Verb beraturan menjadi past dengan menambah -ed, jadi played."
      },
      {
        text: "Bentuk past tense dari \"buy\" adalah ...",
        options: ["buyed", "boughted", "bought", "buy"], correctIndex: 2,
        explanation: "\"Buy\" adalah irregular verb. Bentuk past-nya bought, bukan buyed.",
        solution: "Irregular verb tidak memakai -ed dan harus dihafal. Buy → bought → bought."
      }
    ]
  },
  {
    name: "Bahasa Indonesia", level: "SMP", topic: "Kata Baku",
    questions: [
      {
        text: "Penulisan kata baku yang benar adalah ...",
        options: ["apotik", "apotek", "apoteek", "apothek"], correctIndex: 1,
        explanation: "Menurut KBBI, bentuk bakunya \"apotek\".",
        solution: "Cek KBBI. Bentuk baku dari tempat menjual obat adalah \"apotek\", bukan \"apotik\"."
      },
      {
        text: "Penulisan kata baku yang benar adalah ...",
        options: ["analisa", "analysis", "analisis", "analyse"], correctIndex: 2,
        explanation: "Menurut KBBI, bentuk bakunya \"analisis\".",
        solution: "Cek KBBI. \"Analisa\" sering dipakai sehari-hari tetapi tidak baku. Yang baku: analisis."
      },
      {
        text: "Penulisan kata baku yang benar adalah ...",
        options: ["resiko", "risiko", "risco", "rissiko"], correctIndex: 1,
        explanation: "Menurut KBBI, bentuk bakunya \"risiko\".",
        solution: "Cek KBBI. \"Resiko\" adalah kesalahan umum. Yang baku: risiko."
      }
    ]
  },
  {
    name: "Bahasa Mandarin", level: "Umum", topic: "HSK 1 Dasar",
    questions: [
      {
        text: "你好 (nǐ hǎo) artinya ...",
        options: ["Selamat tinggal", "Halo", "Terima kasih", "Maaf"], correctIndex: 1,
        explanation: "你 (nǐ) = kamu dan 好 (hǎo) = baik. Gabungannya 你好 dipakai sebagai sapaan \"halo\".",
        solution: "Pecah per karakter: 你 = kamu, 好 = baik. Sapaan umum ini berarti \"halo\"."
      },
      {
        text: "谢谢 (xièxie) artinya ...",
        options: ["Maaf", "Sama-sama", "Terima kasih", "Tolong"], correctIndex: 2,
        explanation: "谢谢 (xièxie) adalah ucapan terima kasih. Jawaban baliknya 不客气 (bú kèqi) = sama-sama.",
        solution: "Hafalkan pasangan: 谢谢 = terima kasih, 不客气 = sama-sama, 对不起 = maaf."
      },
      {
        text: "Angka 五 (wǔ) bernilai ...",
        options: ["3", "4", "5", "6"], correctIndex: 2,
        explanation: "Urutan 1-6: 一 (yī), 二 (èr), 三 (sān), 四 (sì), 五 (wǔ), 六 (liù). Jadi 五 = 5.",
        solution: "Hitung urutan: 一 1, 二 2, 三 3, 四 4, 五 5. Maka 五 = 5."
      }
    ]
  }
];

export async function seedStarter(uid) {
  for (const p of PACK) {
    const sRef = await addSubject(uid, p.name, 3, p.level, "bawaan");
    const tRef = await addTopic(uid, sRef.id, p.topic);
    for (const q of p.questions) {
      await addQuestion(uid, {
        topicId: tRef.id, subjectId: sRef.id, source: "bawaan", ...q
      });
    }
  }
}