export type BankMateriCategory =
  | 'Hukum Bisnis Islam'
  | 'Hukum Perdata'
  | 'Hukum Keluarga';

export interface VideoChapter {
  time: string;
  seconds: number;
  label: string;
  description: string;
}

export interface LegalBasisItem {
  code: string;
  title: string;
  excerpt: string;
  explanation: string;
}

export interface AnalysisSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: { label: string; detail: string }[];
  callout?: {
    title: string;
    body: string;
  };
}

export interface PracticalChecklistItem {
  number: string;
  title: string;
  detail: string;
}

export interface MaterialAttachment {
  title: string;
  format: 'PDF' | 'PPTX' | 'DOCX' | 'LINK';
  url: string;
  note?: string;
}

export interface BankMateriEpisode {
  id: string;
  slug: string;
  episodeNumber: number;
  series: string;
  category: BankMateriCategory;
  courseName: string;
  title: string;
  subtitle: string;
  location: string;
  duration: string;
  readingTime: string;
  publishedAt: string;
  video: {
    provider: 'youtube';
    /**
     * Tempel ID video YouTube atau tautan penuh YouTube (mendukung format watch?v=, youtu.be/, maupun youtube.com/shorts/).
     * Contoh: "dQw4w9WgXcQ" atau "https://youtube.com/shorts/dQw4w9WgXcQ"
     */
    youtubeUrlOrId: string;
    aspect: '9:16' | '16:9';
    posterUrl: string;
    secondaryVisualUrl?: string;
    secondaryCaption?: string;
    chapters: VideoChapter[];
  };
  summary: string;
  caseChronology: string[];
  legalQuestion: string;
  legalBasis: LegalBasisItem[];
  analysisSections: AnalysisSection[];
  practicalChecklist: PracticalChecklistItem[];
  keyTakeaway: string;
  discussionPrompt: string;
  references: string[];
  attachments?: MaterialAttachment[];
}

/**
 * Mengekstrak ID video YouTube 11 karakter dari berbagai format URL atau ID mentah.
 */
export function extractYouTubeId(input?: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Sudah berupa ID 11 karakter langsung
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const parts = url.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'shorts' || p === 'embed' || p === 'live');
      if (markerIdx !== -1 && parts[markerIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export const BANK_MATERI_EPISODES: BankMateriEpisode[] = [
  {
    id: 'ep-1',
    slug: 'ep-1-waralaba-hukum-bisnis-islam',
    episodeNumber: 1,
    series: 'Kopi Pasal · Ruang Diskusi HK A',
    category: 'Hukum Bisnis Islam',
    courseName: 'Hukum Bisnis Islam',
    title: 'Waralaba di Sekitar Kampus: Biaya Merek & Royalti, Halal atau Haram?',
    subtitle: 'Membedah perbedaan waralaba dan usaha mandiri dari PP No. 35 Tahun 2024 hingga konstruksi akad Ijarah dan Bai\'.',
    location: 'Jl. Perjuangan, Depan UINSSC Cirebon',
    duration: '02:04',
    readingTime: '4 menit baca',
    publishedAt: '30 Desember 2026',
    video: {
      provider: 'youtube',
      // Tautan YouTube Episode 1 — Waralaba dalam Hukum Bisnis Islam
      youtubeUrlOrId: 'https://youtube.com/shorts/Wkm6LLlvmBo',
      aspect: '9:16',
      posterUrl: '/images/bank-materi/ep1-poster.jpg',
      secondaryVisualUrl: '/images/bank-materi/ep1-host.jpg',
      secondaryCaption: 'Cuplikan ruang diskusi Kopi Pasal HK A 2025',
      chapters: [
        {
          time: '00:00',
          seconds: 0,
          label: 'Hook Jl. Perjuangan',
          description: 'Mengamati Alfamart dekat Gang Persil, Warteg Bahari, dan RM Nasi Padang depan Rektorat.',
        },
        {
          time: '00:28',
          seconds: 28,
          label: 'Kriteria PP No. 35 Tahun 2024',
          description: 'Enam syarat legal usaha waralaba resmi dan kewajiban STPW.',
        },
        {
          time: '01:02',
          seconds: 62,
          label: 'Prinsip Muamalah QS. An-Nisa: 29',
          description: 'Kaidah suka sama suka (at-taradhi) serta bebas gharar, riba, dan objek haram.',
        },
        {
          time: '01:20',
          seconds: 80,
          label: 'Konstruksi Akad Ijarah & Bai\'',
          description: 'Membedah franchise fee, royalti, dan pembelian bahan baku secara syariah.',
        },
        {
          time: '01:40',
          seconds: 100,
          label: '4 Checklist Sebelum Ambil Waralaba',
          description: 'Langkah verifikasi STPW/HKI, kehalalan produk, transparansi fee, dan bebas riba.',
        },
      ],
    },
    summary:
      'Mengapa Alfamart dan Warteg Bahari di sekitar Jl. Perjuangan memiliki tampilan dan sistem yang seragam, berbeda dengan RM Nasi Padang depan Rektorat? Studi kasus ini membedah legalitas waralaba menurut PP No. 35 Tahun 2024 serta keabsahan franchise fee dan royalti dalam perspektif Hukum Bisnis Islam.',
    caseChronology: [
      'Setiap sore melintasi Jalan Perjuangan di depan UIN Siber Syekh Nurjati Cirebon, mahasiswa menjumpai beragam unit usaha yang sangat kontras. Mulai dari gerai Alfamart dekat Gang Persil hingga Warteg Kharisma Bahari dekat Gerbang Pascasarjana, keduanya memiliki desain gerai, tata letak, dan standar pelayanan yang seragam di berbagai cabang.',
      'Sebaliknya, rumah makan Nasi Padang di depan Gedung Rektorat umumnya dikelola sebagai usaha mandiri milik pribadi tanpa keterikatan lisensi merek pusat maupun kewajiban setor royalti bulanan.',
      'Dalam kajian Hukum Bisnis Islam, model bisnis terstandarisasi seperti Alfamart dan Warteg Bahari dikenal sebagai Waralaba (franchise). Di sinilah muncul pertanyaan penting bagi calon pelaku usaha muslim: apakah membayar biaya lisensi merek (franchise fee) dan royalti berkala tiap bulan dibenarkan dalam fikih muamalah?',
    ],
    legalQuestion:
      'Apa syarat hukum suatu usaha dikategorikan sebagai waralaba resmi di Indonesia, dan bagaimana status halal-haram pembayaran biaya merek (franchise fee) serta royalti dalam konstruksi akad Hukum Bisnis Islam?',
    legalBasis: [
      {
        code: 'PP No. 35 Tahun 2024',
        title: 'Peraturan Pemerintah tentang Waralaba',
        excerpt:
          'Usaha waralaba wajib memenuhi 6 kriteria kumulatif: memiliki ciri khas usaha, terbukti sudah memberikan keuntungan, memiliki standar pelayanan/SOP tertulis, mudah diajarkan dengan dukungan berkesinambungan, HKI terdaftar, serta memiliki STPW (Surat Tanda Pendaftaran Waralaba).',
        explanation:
          'Menjadi tolok ukur pembeda antara waralaba resmi berbadan hukum jelas dengan sekadar kemitraan dagang biasa atau usaha mandiri.',
      },
      {
        code: 'QS. An-Nisa: 29',
        title: 'Prinsip Dasar Muamalah — At-Taradhi',
        excerpt:
          '“Wahai orang-orang yang beriman, janganlah kamu saling memakan harta sesamamu dengan jalan yang batil, kecuali dengan jalan perniagaan yang berlaku dengan suka sama suka (at-taradhi) di antara kamu...”',
        explanation:
          'Hukum asal muamalah adalah mubah (boleh) selama dibangun atas kerelaan penuh para pihak tanpa unsur gharar (ketidakjelasan), riba, penipuan, maupun objek barang haram.',
      },
      {
        code: 'Konstruksi Akad Syariah',
        title: 'Pemisahan Akad Ijarah & Akad Bai\'',
        excerpt:
          'Transaksi dalam waralaba dipetakan sesuai objeknya: pemanfaatan hak merek, resep, dan SOP masuk dalam Akad Ijarah (sewa manfaat), sedangkan pembelian pasokan bahan baku dari pusat ke mitra menggunakan Akad Bai\' (jual beli).',
        explanation:
          'Pemisahan objek akad menjaga kejelasan hak dan kewajiban sehingga terhindar dari akad bermasalah (shafqatain fi shafqah yang merugikan atau gharar harga).',
      },
    ],
    analysisSections: [
      {
        id: 'waralaba-vs-mandiri',
        heading: '1. Membedakan Waralaba Resmi dan Usaha Mandiri',
        paragraphs: [
          'Tidak semua usaha yang menawarkan "paket kemitraan" otomatis sah disebut waralaba. Berdasarkan PP No. 35 Tahun 2024, pemberi waralaba (franchisor) harus membuktikan rekam jejak bisnis yang matang, memiliki Hak Kekayaan Intelektual (HKI) atas merek/sistemnya, menyusun SOP tertulis, serta memberikan dukungan berkesinambungan kepada penerima waralaba (franchisee).',
          'Kewajiban legal yang sering terlewat oleh pemula adalah STPW (Surat Tanda Pendaftaran Waralaba). Keberadaan STPW melindungi mitra dari skema bisnis bodong yang hanya menjual gerobak tanpa sistem dan pembinaan.',
        ],
        bullets: [
          {
            label: 'Waralaba Resmi (Contoh: Alfamart & Warteg Bahari)',
            detail: 'Menggunakan hak merek terdaftar, SOP pusat, sistem pasokan terintegrasi, dan perjanjian lisensi tertulis.',
          },
          {
            label: 'Usaha Mandiri (Contoh: RM Nasi Padang Depan Rektorat)',
            detail: 'Dimiliki dan dikelola penuh secara independen; pemilik bebas menentukan resep, harga, dan tampilan tanpa royalti ke pihak pusat.',
          },
        ],
      },
      {
        id: 'bedah-akad-syariah',
        heading: '2. Bedah Akad Syariah atas Franchise Fee dan Royalti',
        paragraphs: [
          'Dalam pandangan ulama muamalah kontemporer, hak kekayaan intelektual (merek dagang, resep rahasia, dan sistem manajemen/SOP) diakui sebagai harta bernilai ekonomis (mal mutaqawwim) yang sah dimanfaatkan dan dikomersialkan.',
          'Karena itu, pembayaran franchise fee di awal maupun royalti bulanan bukanlah pungutan tanpa sebab, melainkan kompensasi atas manfaat non-fisik yang digunakan oleh mitra.',
        ],
        bullets: [
          {
            label: 'Akad Ijarah (Sewa Manfaat)',
            detail: 'Menjadi dasar halalnya franchise fee dan royalti atas penggunaan merek dagang, resep, sistem operasional (SOP), serta pendampingan bisnis.',
          },
          {
            label: 'Akad Bai\' (Jual Beli)',
            detail: 'Mengatur pasokan bahan baku atau produk dari pusat ke gerai mitra dengan harga, kualitas, dan takaran yang transparan sejak awal.',
          },
        ],
        callout: {
          title: 'Catatan Kritis Gharar & Riba',
          body: 'Kebolehan waralaba bisa gugur apabila prospektus menyembunyikan biaya tersembunyi (gharar), produk yang dijual mengandung unsur haram, atau perjanjian mencantumkan denda keterlambatan pembayaran berbunga (riba).',
        },
      },
    ],
    practicalChecklist: [
      {
        number: '01',
        title: 'Cek Legalitas STPW & HKI',
        detail: 'Pastikan pemberi waralaba memiliki sertifikat merek/HKI terdaftar dan STPW aktif sesuai PP No. 35 Tahun 2024.',
      },
      {
        number: '02',
        title: 'Pastikan Seluruh Produk 100% Halal',
        detail: 'Verifikasi sertifikasi halal produk dan rantai bahan baku agar objek transaksi memenuhi syarat syariah.',
      },
      {
        number: '03',
        title: 'Transparansi Fee & Royalti',
        detail: 'Periksa prospektus dan draf kontrak; seluruh komponen biaya awal, royalti, dan harga pasokan harus tertulis jelas tanpa gharar.',
      },
      {
        number: '04',
        title: 'Bebas Denda Berbunga (Riba)',
        detail: 'Pastikan klausul keterlambatan pembayaran tidak menggunakan skema bunga majemuk atau denda ribawi.',
      },
    ],
    keyTakeaway:
      'Membayar biaya merek dan royalti waralaba hukumnya boleh (mubah) dalam Hukum Bisnis Islam selama akadnya jelas (Ijarah atas hak merek/SOP dan Bai\' atas bahan baku), produknya halal, memiliki legalitas STPW/HKI, serta terbebas dari gharar dan denda riba.',
    discussionPrompt:
      'Kasus Hukum Bisnis Islam di sekitar kampus apa lagi yang menurutmu menarik untuk dibedah di episode Kopi Pasal berikutnya?',
    references: [
      'Peraturan Pemerintah Nomor 35 Tahun 2024 tentang Waralaba.',
      'Al-Qur\'an Surah An-Nisa ayat 29 tentang prinsip at-taradhi dalam perniagaan.',
      'Fatwa DSN-MUI terkait prinsip akad Ijarah dan jual beli (Bai\') dalam transaksi bisnis syariah.',
      'Naskah Diskusi Episode 1 Kopi Pasal — Hukum Keluarga Kelas A 2025 UINSSC.',
    ],
  },
  {
    id: 'ep-2',
    slug: 'ep-2-ayam-warga-pasal-1368-kuhperdata',
    episodeNumber: 2,
    series: 'Pojok Fasya · Taman Diskusi Hukum',
    category: 'Hukum Perdata',
    courseName: 'Hukum Perdata',
    title: 'Ayam Warga Nyebrang, Motor Oleng: Siapa yang Wajib Ganti Rugi?',
    subtitle: 'Analisis pertanggungjawaban pemilik hewan dalam Pasal 1368 KUHPerdata, PMH Pasal 1365, hingga prosedur penyelesaian sengketa.',
    location: 'Jl. Kandang Perahu & Pojok Fasya UINSSC',
    duration: '01:41',
    readingTime: '3 menit baca',
    publishedAt: '1 Januari 2027',
    video: {
      provider: 'youtube',
      // Tautan YouTube Episode 2 — Hukum Perdata Ayam Warga (Pasal 1368 KUHPerdata)
      youtubeUrlOrId: 'https://youtube.com/shorts/vKEAgQVfCv0',
      aspect: '9:16',
      posterUrl: '/images/bank-materi/ep2-poster.jpg',
      secondaryVisualUrl: '/images/bank-materi/ep2-scene.jpg',
      secondaryCaption: 'Ilustrasi 3D insiden ayam warga di Jl. Kandang Perahu',
      chapters: [
        {
          time: '00:00',
          seconds: 0,
          label: 'Insiden Jl. Kandang Perahu',
          description: 'Mahasiswa menuju Fasya, ayam jago nyebrang mendadak, motor oleng dan laptop retak.',
        },
        {
          time: '00:18',
          seconds: 18,
          label: 'Alasan Pemilik Ayam',
          description: 'Pemilik berkilah ayam lepas sendiri dan tidak bisa disalahkan.',
        },
        {
          time: '00:32',
          seconds: 32,
          label: 'Bedah Pasal 1368 & 1365 KUHPerdata',
          description: 'Tanggung jawab pemilik hewan dan ruang lingkup ganti rugi materiil.',
        },
        {
          time: '00:55',
          seconds: 55,
          label: 'Dua Batasan Penting',
          description: 'Larangan main hakim sendiri (eigenrichting) dan kontribusi kelalaian pengendara.',
        },
        {
          time: '01:12',
          seconds: 72,
          label: 'Solusi Musyawarah hingga Gugatan Sederhana',
          description: 'Dokumentasi bukti, mediasi RT, hingga mekanisme PERMA Gugatan Sederhana.',
        },
      ],
    },
    summary:
      'Saat berkendara santai di Jl. Kandang Perahu menuju Fakultas Syariah, tiba-tiba ayam warga melintas hingga motor oleng dan laptop presentasi retak. Apakah alasan "ayam lepas sendiri" membebaskan pemiliknya dari ganti rugi? Simak bedah tuntas Pasal 1368 dan 1365 KUHPerdata.',
    caseChronology: [
      'Suatu sore, seorang mahasiswa melintas santai dengan sepeda motor di Jalan Kandang Perahu di belakang gedung FEBI dan FDKI untuk menghadiri presentasi di Fakultas Syariah (Fasya).',
      'Secara tiba-tiba, seekor ayam jago milik warga setempat menyeberang jalan tanpa terduga. Pengendara refleks mengerem mendadak dan membanting setir hingga motor oleng dan terjatuh. Akibatnya, spion motor patah, lutut pengendara lecet, dan layar laptop yang dibawa untuk presentasi ikut retak.',
      'Ketika pemilik ayam keluar dari rumahnya, ia menolak bertanggung jawab dengan dalih klasik: “Namanya juga ayam, tidak mengerti tengok kanan-kiri, lagi pula ayamnya lepas sendiri dari kandang.” Apakah dalih tersebut sah secara Hukum Perdata?',
    ],
    legalQuestion:
      'Apakah alasan hewan peliharaan "lepas sendiri" menggugurkan kewajiban ganti rugi pemiliknya, kerugian apa saja yang dapat dituntut, dan bagaimana langkah hukum yang tepat bagi korban?',
    legalBasis: [
      {
        code: 'Pasal 1368 KUHPerdata',
        title: 'Tanggung Jawab Pemilik atau Pemakai Binatang',
        excerpt:
          '“Pemilik seekor binatang, atau siapa yang memakainya, adalah, selama binatang itu dipakainya, bertanggung jawab tentang kerugian yang diterbitkan oleh binatang tersebut, baik binatang itu ada di bawah pengawasannya, maupun tersesat atau terlepas dari pengawasannya.”',
        explanation:
          'Menegaskan pertanggungjawaban mutlak/khusus pemilik hewan. Dalih bahwa ayam lepas sendiri dari kandang otomatis gugur di hadapan pasal ini.',
      },
      {
        code: 'Pasal 1365 KUHPerdata',
        title: 'Perbuatan Melawan Hukum (Onrechtmatige Daad)',
        excerpt:
          '“Tiap perbuatan yang melanggar hukum dan membawa kerugian kepada seorang lain, mewajibkan orang yang karena salahnya menerbitkan kerugian itu, mengganti kerugian tersebut.”',
        explanation:
          'Menjadi payung umum tuntutan ganti rugi nyata atas kelalaian membiarkan hewan peliharaan membahayakan pengguna jalan umum.',
      },
      {
        code: 'PERMA No. 2/2015 jo. PERMA No. 4/2019',
        title: 'Tata Cara Penyelesaian Gugatan Sederhana',
        excerpt:
          'Sengketa perdata materiil bernilai hingga Rp500 juta dapat diselesaikan melalui mekanisme gugatan sederhana di Pengadilan Negeri dengan prosedur cepat dan biaya ringan.',
        explanation:
          'Menjadi jalur hukum formal terakhir apabila kerugian cukup besar dan upaya mediasi kekeluargaan menemui jalan buntu.',
      },
    ],
    analysisSections: [
      {
        id: 'gugurnya-alasan-lepas',
        heading: '1. Mengapa Alasan "Ayam Lepas Sendiri" Gugur?',
        paragraphs: [
          'Pasal 1368 KUHPerdata secara eksplisit menutup celah pembelaan "hewan lepas di luar sepengetahuan pemilik". Frasa “baik binatang itu ada di bawah pengawasannya, maupun tersesat atau terlepas dari pengawasannya” membebankan kewajiban pengawasan penuh kepada pemilik atau pihak yang sedang memanfaatkan hewan tersebut.',
          'Artinya, kelalaian memastikan kandang tertutup rapat sehingga hewan masuk ke jalan raya tetap menjadi tanggung jawab hukum pemilik hewan.',
        ],
        bullets: [
          {
            label: 'Kerugian Nyata (Materiil) yang Dapat Dituntut',
            detail: 'Biaya perbaikan sepeda motor (spion/bodi), biaya servis laptop yang retak akibat terjatuh, serta biaya pengobatan luka lecet.',
          },
          {
            label: 'Syarat Hubungan Kausalitas',
            detail: 'Korban perlu menunjukkan keterkaitan langsung antara tindakan hewan yang melintas dengan kecelakaan dan kerusakan yang timbul.',
          },
        ],
      },
      {
        id: 'dua-batasan-penting',
        heading: '2. Dua Batasan Hukum yang Wajib Diperhatikan Korban',
        paragraphs: [
          'Meskipun Pasal 1368 KUHPerdata berpihak pada korban, pelaksanaan hak menuntut ganti rugi tidak boleh melanggar hukum lain dan tetap mempertimbangkan proporsi kesalahan kedua belah pihak.',
        ],
        bullets: [
          {
            label: 'Dilarang Main Hakim Sendiri (Eigenrichting)',
            detail: 'Korban tidak boleh menyita, merusak barang milik warga, atau mengambil ayam tersebut secara sepihak. Tindakan itu justru berpotensi menimbulkan delik pidana baru.',
          },
          {
            label: 'Doktrin Kelalaian Bersama (Eigen Schuld)',
            detail: 'Apabila terbukti pengendara melaju ugal-ugalan atau ngebut di jalan pemukiman yang sempit, besaran ganti rugi dapat dikurangi secara proporsional karena kelalaian berasal dari dua pihak.',
          },
        ],
        callout: {
          title: 'Prinsip Penyelesaian Berjenjang',
          body: 'Dalam praktik hukum di masyarakat, jalur musyawarah kekeluargaan dengan bukti dokumentasi yang objektif jauh lebih efektif dan hemat biaya dibanding langsung berperkara di pengadilan.',
        },
      },
    ],
    practicalChecklist: [
      {
        number: '01',
        title: 'Dokumentasikan Lokasi & Kerusakan',
        detail: 'Segera foto kondisi motor, layar laptop yang retak, luka fisik, dan posisi lokasi kejadian sebagai bukti faktual.',
      },
      {
        number: '02',
        title: 'Catat Saksi di Tempat Kejadian',
        detail: 'Minta kesaksian warga atau pengguna jalan lain yang melihat langsung ayam melintas mendadak.',
      },
      {
        number: '03',
        title: 'Tempuh Musyawarah & Mediasi RT',
        detail: 'Ajak pemilik ayam berdiskusi secara tenang dengan menunjukkan nota estimasi perbaikan; libatkan Ketua RT bila perlu penengah.',
      },
      {
        number: '04',
        title: 'Jalur Gugatan Sederhana (Opsi Terakhir)',
        detail: 'Jika kerugian bernilai besar dan pemilik tetap menolak bertanggung jawab, ajukan gugatan sederhana di Pengadilan Negeri.',
      },
    ],
    keyTakeaway:
      'Berdasarkan Pasal 1368 jo. Pasal 1365 KUHPerdata, pemilik hewan tetap bertanggung jawab mengganti kerugian nyata meski hewannya terlepas dari pengawasan—namun korban wajib menempuh jalur pembuktian yang tertib tanpa main hakim sendiri.',
    discussionPrompt:
      'Kalau kamu berada di posisi mahasiswa dalam studi kasus ini, kamu tim ikhlaskan saja atau tim tegakkan Pasal 1368 KUHPerdata?',
    references: [
      'Kitab Undang-Undang Hukum Perdata (Burgerlijk Wetboek), Pasal 1365 dan Pasal 1368.',
      'PERMA Nomor 2 Tahun 2015 jo. PERMA Nomor 4 Tahun 2019 tentang Tata Cara Penyelesaian Gugatan Sederhana.',
      'Naskah Diskusi Episode 2 Pojok Fasya — Hukum Keluarga Kelas A 2025 UINSSC.',
    ],
  },
];

export function getEpisodeBySlug(slug: string): BankMateriEpisode | undefined {
  return BANK_MATERI_EPISODES.find((ep) => ep.slug === slug);
}

export function getUniqueCategories(): BankMateriCategory[] {
  return Array.from(new Set(BANK_MATERI_EPISODES.map((ep) => ep.category)));
}
