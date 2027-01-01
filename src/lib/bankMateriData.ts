export type BankMateriCategory =
  | 'Hukum Bisnis Islam'
  | 'Hukum Perdata'
  | 'Hukum Agraria'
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
  {
    id: 'ep-3',
    slug: 'ep-3-status-tanah-kampus-hukum-agraria',
    episodeNumber: 3,
    series: 'Keliling Kampus · Kajian Agraria HK A',
    category: 'Hukum Agraria',
    courseName: 'Hukum Agraria',
    title: 'Tanah Kampus yang Kita Injak Ini Punya Siapa? Bedah 4 Status Hak Atas Tanah',
    subtitle: 'Menyusuri FASYA, FDKI, FEBI, hingga Rektorat untuk membedah perbedaan Hak Pakai BMN, SHM, HGB, Hak Sewa, dan Tanah Wakaf.',
    location: 'FASYA → FDKI → FEBI → Rektorat UINSSC',
    duration: '01:37',
    readingTime: '4 menit baca',
    publishedAt: '1 Januari 2027',
    video: {
      provider: 'youtube',
      // Tautan YouTube Episode 3 — Hukum Agraria (Keliling 4 Gedung UINSSC)
      youtubeUrlOrId: 'https://youtube.com/shorts/mFYno97VZ18',
      aspect: '9:16',
      posterUrl: '/images/bank-materi/ep3-poster.jpg',
      secondaryVisualUrl: '/images/bank-materi/ep3-scene.jpg',
      secondaryCaption: 'Rute 3D kampus UINSSC dari Gedung FASYA menuju Gedung Rektorat',
      chapters: [
        {
          time: '00:00',
          seconds: 0,
          label: 'Intro · Jalan dari FASYA',
          description: 'Pertanyaan pemantik: tanah kampus yang kita injak setiap hari sebenarnya milik siapa?',
        },
        {
          time: '00:14',
          seconds: 14,
          label: 'Pos 1 · FASYA (Hak Pakai & BMN)',
          description: 'Mengapa tanah kampus negeri bukan SHM pribadi dan tidak bisa diperjualbelikan bebas.',
        },
        {
          time: '00:35',
          seconds: 35,
          label: 'Pos 2 · FDKI (SHM Warga vs HGB)',
          description: 'Membandingkan rumah/kosan warga sekitar kampus dengan bangunan komersial milik PT.',
        },
        {
          time: '00:55',
          seconds: 55,
          label: 'Pos 3 · FEBI (Hak Sewa / Pemanfaatan BMN)',
          description: 'Status hukum kantin, koperasi, dan gerai ATM di lingkungan kampus negeri.',
        },
        {
          time: '01:09',
          seconds: 69,
          label: 'Pos 4 · Rektorat (Tanah Wakaf vs Aset Negara)',
          description: 'Larangan menjual, mewariskan, atau menyita tanah wakaf menurut Pasal 40 UU Wakaf.',
        },
        {
          time: '01:23',
          seconds: 83,
          label: 'Rekap 4 Gedung · 4 Status Tanah',
          description: 'Ringkasan Hak Pakai BMN, SHM & HGB, Hak Sewa, dan Tanah Wakaf di depan Rektorat.',
        },
      ],
    },
    summary:
      'Setiap hari mahasiswa berjalan kaki dari FASYA melewati FDKI dan FEBI hingga Gedung Rektorat. Namun sebenarnya apa status hukum tanah yang kita injak? Studi kasus ini membedah empat status hak atas tanah di sekitar kampus menurut UUPA No. 5/1960, aturan BMN, dan UU Wakaf.',
    caseChronology: [
      'Dalam satu rute jalan kaki harian di lingkungan kampus UIN Siber Syekh Nurjati Cirebon—dimulai dari halaman Fakultas Syariah (FASYA), menyusuri sisi Fakultas Dakwah dan Komunikasi Islam (FDKI) yang berbatasan dengan permukiman warga, melintasi Fakultas Ekonomi dan Bisnis Islam (FEBI), hingga tiba di Gedung Rektorat—mahasiswa sebenarnya melewati empat rezim hukum pertanahan sekaligus.',
      'Di dalam area kampus negeri terdapat lahan pendidikan milik negara dan ruang usaha seperti kantin atau gerai ATM. Tepat di luar pagar berdiri rumah warga, kosan mahasiswa, hingga ruko komersial. Sementara di sekitar masyarakat juga terdapat masjid dan pesantren yang berdiri di atas tanah wakaf.',
      'Banyak masyarakat maupun mahasiswa yang menyamaratakan seluruh tanah tersebut sebagai "hak milik" atau mencampuradukkan status aset kampus negeri dengan tanah wakaf. Padahal dalam Hukum Agraria Indonesia, masing-masing memiliki hak, subjek pemegang, jangka waktu, dan batasan peralihan yang sangat berbeda.',
    ],
    legalQuestion:
      'Apa perbedaan status hukum tanah kampus negeri (BMN), rumah warga (SHM), bangunan komersial (HGB), tenant di dalam kampus (Hak Sewa), serta tanah wakaf menurut UUPA dan peraturan perundang-undangan di Indonesia?',
    legalBasis: [
      {
        code: 'Pasal 41 UUPA & PP No. 18/2021',
        title: 'Hak Pakai Instansi Pemerintah atas Tanah Negara',
        excerpt:
          'Instansi pemerintah pusat (termasuk PTKIN di bawah Kementerian Agama) diberikan Hak Pakai atas tanah negara selama tanah tersebut dipergunakan untuk pelaksanaan tugas pemerintahan dan pendidikan, serta dicatat sebagai Barang Milik Negara (BMN).',
        explanation:
          'Menjelaskan mengapa lahan kampus negeri tidak berstatus SHM pribadi dan tidak dapat diperjualbelikan atau dialihkan secara bebas tanpa prosedur penghapusan/pemindahtanganan BMN.',
      },
      {
        code: 'Pasal 20 & Pasal 35 UUPA',
        title: 'Hak Milik (SHM) vs Hak Guna Bangunan (HGB)',
        excerpt:
          'Hak Milik adalah hak turun-temurun, terkuat, dan terpenuh yang hanya dapat dipunyai Warga Negara Indonesia (dan badan hukum tertentu). Hak Guna Bangunan (HGB) adalah hak mendirikan dan mempunyai bangunan atas tanah yang bukan miliknya sendiri dalam jangka waktu terbatas.',
        explanation:
          'Membedakan rumah atau kosan pribadi milik warga sekitar kampus (umumnya SHM) dengan gedung komersial atau ruko yang dimiliki perusahaan berbentuk PT (menggunakan HGB).',
      },
      {
        code: 'Pasal 44 UUPA & PP No. 28/2020',
        title: 'Hak Sewa untuk Bangunan & Pemanfaatan BMN',
        excerpt:
          'Pihak ketiga seperti pengelola kantin, koperasi, atau gerai ATM di atas lahan instansi pemerintah hanya memperoleh hak pakai/sewa pemanfaatan sementara berdasarkan perjanjian sewa BMN dengan jangka waktu tertentu.',
        explanation:
          'Hak sewa memberi kewenangan berusaha secara sah di dalam kampus tanpa pernah mengubah status kepemilikan tanah negara.',
      },
      {
        code: 'Pasal 40–41 UU No. 41/2004',
        title: 'Perlindungan Hukum Harta Benda Wakaf',
        excerpt:
          'Harta benda wakaf yang sudah diwakafkan dilarang dijadikan jaminan, disita, dihibahkan, dijual, diwariskan, ditukar, atau dialihkan dalam bentuk pengalihan hak lainnya—kecuali tukar-menukar (ruislag) untuk kepentingan umum dengan izin tertulis Menteri atas persetujuan BWI.',
        explanation:
          'Memisahkan secara tegas antara aset negara (BMN) yang dikelola instansi pemerintah dengan tanah wakaf yang kepemilikan pribadinya telah putus dan dikelola oleh Nazhir untuk kemaslahatan umat.',
      },
    ],
    analysisSections: [
      {
        id: 'hak-pakai-bmn-vs-shm',
        heading: '1. Mengapa Kampus Negeri Berstatus Hak Pakai BMN, Bukan SHM?',
        paragraphs: [
          'Menurut Pasal 21 UUPA, pada prinsipnya hanya Warga Negara Indonesia (perorangan) yang dapat mempunyai Hak Milik (SHM). Instansi pemerintah pusat seperti kementerian dan perguruan tinggi negeri tidak memegang SHM, melainkan Hak Pakai selama dipergunakan atas tanah negara.',
          'Karena tercatat sebagai Barang Milik Negara (BMN) sesuai PP No. 27 Tahun 2014 jo. PP No. 28 Tahun 2020, setiap pemanfaatan, sewa, maupun perubahan status lahan kampus tunduk pada pengawasan ketat Kementerian Keuangan dan tidak boleh dikuasai pribadi.',
        ],
        bullets: [
          {
            label: 'Pos 1 · FASYA (Hak Pakai Instansi Pemerintah)',
            detail: 'Berlaku tanpa batas waktu selama digunakan untuk tugas penyelenggaraan pendidikan negeri; bukan objek jual beli bebas.',
          },
          {
            label: 'Pos 2 · Sekitar FDKI (SHM Warga & HGB PT)',
            detail: 'Rumah/kosan warga di luar pagar umumnya bersertifikat SHM (turun-temurun), sedangkan badan hukum swasta/PT memakai HGB berjangka waktu.',
          },
        ],
      },
      {
        id: 'sewa-bmn-dan-wakaf',
        heading: '2. Hak Sewa di Area Kampus vs Kekhususan Tanah Wakaf',
        paragraphs: [
          'Kehadiran kantin, gerai fotokopi, atau ATM di sekitar FEBI dan gedung kampus lainnya sering disalahpahami seolah penyewa menguasai lahan secara permanen. Secara agraria, hubungan hukumnya murni sewa/pemanfaatan sementara yang wajib disetorkan sebagai Penerimaan Negara Bukan Pajak (PNBP).',
          'Sementara itu, mahasiswa Syariah juga perlu jeli membedakan aset negara (BMN) dengan tanah wakaf. Pada tanah wakaf (Pasal 49 ayat (3) UUPA jo. UU No. 41 Tahun 2004), hak milik wakif telah dilepaskan untuk kepentingan ibadah/sosial selamanya di bawah amanah Nazhir.',
        ],
        bullets: [
          {
            label: 'Pos 3 · FEBI (Sewa Pemanfaatan BMN)',
            detail: 'Penyewa hanya punya hak operasional selama masa kontrak sewa; tanah dan bangunan tetap milik negara.',
          },
          {
            label: 'Pos 4 · Rektorat (Prinsip Tanah Wakaf)',
            detail: 'Tanah wakaf dilindungi Pasal 40 UU Wakaf: tidak dapat dijual, diwariskan, dihibahkan, disita, ataupun dijadikan agunan bank.',
          },
        ],
        callout: {
          title: 'Pengecualian Tukar-Menukar (Ruislag) Tanah Wakaf',
          body: 'Berdasarkan Pasal 41 UU No. 41 Tahun 2004, tanah wakaf hanya dapat ditukar apabila digunakan untuk kepentingan umum sesuai RTRW, dengan izin tertulis Menteri Agama atas persetujuan Badan Wakaf Indonesia (BWI), serta harta penggantinya minimal bernilai dan bermanfaat sama.',
        },
      },
    ],
    practicalChecklist: [
      {
        number: '01',
        title: 'Kenali Jenis Sertifikat Sebelum Transaksi',
        detail: 'Selalu bedakan apakah sebidang tanah berstatus SHM, HGB, Hak Pakai, atau Sertifikat Tanah Wakaf sebelum membeli atau menyewa.',
      },
      {
        number: '02',
        title: 'Cek Subjek Hukum Pemegang Hak',
        detail: 'Pastikan kesesuaian subjek hukumnya: SHM untuk WNI perorangan, HGB untuk WNI/badan hukum Indonesia, dan Hak Pakai BMN untuk instansi pemerintah.',
      },
      {
        number: '03',
        title: 'Pastikan Perjanjian Sewa Tertulis',
        detail: 'Untuk usaha di atas lahan pihak lain atau BMN, pastikan masa sewa, ruang lingkup pemanfaatan, dan izin pengelola tercatat resmi.',
      },
      {
        number: '04',
        title: 'Verifikasi Akta Ikrar Wakaf (AIW)',
        detail: 'Tanah masjid/pesantren yang diwakafkan wajib dibuatkan AIW di hadapan PPAIW dan didaftarkan ke BPN agar terlindungi dari sengketa ahli waris.',
      },
    ],
    keyTakeaway:
      'Satu rute jalan kaki dari FASYA hingga Rektorat memperlihatkan empat rezim Hukum Agraria yang berbeda: Hak Pakai BMN (aset pendidikan negara), SHM/HGB (warga & badan hukum), Hak Sewa (tenant sementara), dan Tanah Wakaf (dilindungi Pasal 40 UU Wakaf dan dikelola Nazhir).',
    discussionPrompt:
      'Setelah keliling 4 gedung membahas Hukum Agraria, menurutmu mata kuliah apa lagi yang paling seru buat rute jalan kaki berikutnya—Hukum Perkawinan Islam, Kewarisan, atau Kewenangan Pengadilan Agama?',
    references: [
      'Undang-Undang Nomor 5 Tahun 1960 tentang Peraturan Dasar Pokok-Pokok Agraria (UUPA), Pasal 2, 16, 20, 35, 41, 44, dan 49.',
      'Peraturan Pemerintah Nomor 18 Tahun 2021 tentang Hak Pengelolaan, Hak Atas Tanah, Satuan Rumah Susun, dan Pendaftaran Tanah.',
      'Peraturan Pemerintah Nomor 27 Tahun 2014 jo. Peraturan Pemerintah Nomor 28 Tahun 2020 tentang Pengelolaan Barang Milik Negara/Daerah.',
      'Undang-Undang Nomor 41 Tahun 2004 tentang Wakaf, Pasal 40 dan Pasal 41.',
      'Naskah Episode 3 Hukum Agraria — Hukum Keluarga Kelas A 2025 UINSSC.',
    ],
  },
];

export function getEpisodeBySlug(slug: string): BankMateriEpisode | undefined {
  return BANK_MATERI_EPISODES.find((ep) => ep.slug === slug);
}

export function getUniqueCategories(): BankMateriCategory[] {
  return Array.from(new Set(BANK_MATERI_EPISODES.map((ep) => ep.category)));
}
