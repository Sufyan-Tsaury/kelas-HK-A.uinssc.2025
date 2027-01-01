'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  FileText,
  Film,
  FolderOpen,
  MapPin,
  Play,
  Scale,
  Search,
  Youtube,
  X,
} from 'lucide-react';
import {
  BANK_MATERI_EPISODES,
  BankMateriCategory,
  extractYouTubeId,
  getUniqueCategories,
} from '@/lib/bankMateriData';

type FilterKey = 'SEMUA' | BankMateriCategory;

export default function BankMateriPage() {
  const [activeCategory, setActiveCategory] = useState<FilterKey>('SEMUA');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => getUniqueCategories(), []);

  const totalLegalBases = useMemo(
    () =>
      BANK_MATERI_EPISODES.reduce(
        (acc, ep) => acc + ep.legalBasis.length,
        0
      ),
    []
  );

  const filteredEpisodes = useMemo(() => {
    return BANK_MATERI_EPISODES.filter((ep) => {
      if (activeCategory !== 'SEMUA' && ep.category !== activeCategory) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.subtitle.toLowerCase().includes(q) ||
        ep.summary.toLowerCase().includes(q) ||
        ep.category.toLowerCase().includes(q) ||
        ep.location.toLowerCase().includes(q) ||
        ep.legalBasis.some(
          (b) =>
            b.code.toLowerCase().includes(q) ||
            b.title.toLowerCase().includes(q)
        )
      );
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-[#FAF7F3] pb-28 md:pb-16">
      {/* Header Banner */}
      <section className="sscasn-hero-bg text-white py-10 sm:py-14 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 86% 22%, rgba(243, 206, 132, 0.22), transparent 54%)',
          }}
        />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <Link
              href="/portal"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kembali ke Portal Kelas</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-semibold text-amber-100 transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-amber-200" aria-hidden="true" />
              <span>Ruang 3D</span>
            </Link>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200 mb-2">
                Arsip Akademik · Studi Kasus HK A 2025
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-white tracking-tight leading-[1.12]">
                Bank Materi &amp; Ilustrasi Kasus
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 mt-3 leading-relaxed">
                Materi hukum terstruktur yang disusun selaras dengan seri video studi kasus kelas—menggabungkan bedah pasal, analisis fikih dan perdata, serta video ilustrasi yang diputar ringan lewat YouTube.
              </p>

              {/* Ringkasan metrik ringkas */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5 text-[11px] font-semibold text-amber-100">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/20 border border-white/15">
                  <Film className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  <span>{BANK_MATERI_EPISODES.length} Episode Studi Kasus</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/20 border border-white/15">
                  <Scale className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  <span>{totalLegalBases} Dasar Hukum &amp; Pasal</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/20 border border-white/15">
                  <Youtube className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  <span>Teks + Video YouTube Embed</span>
                </span>
              </div>
            </div>

            {/* Pencarian */}
            <div className="relative w-full lg:w-80 shrink-0">
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul, pasal (misal 1368), topik..."
                aria-label="Cari materi studi kasus"
                className="w-full pl-10 pr-9 py-2.5 text-xs bg-white text-[#2C1A0E] placeholder:text-stone-400 rounded-full border border-[#EAD6BE] focus:border-[#F3CE84] focus:ring-2 focus:ring-[#F3CE84]/40 focus:outline-none shadow-sm transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#9A5B13]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10 space-y-8">
        {/* Bar Filter Kategori */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter bidang hukum"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'SEMUA'}
              onClick={() => setActiveCategory('SEMUA')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 min-h-[40px] ${
                activeCategory === 'SEMUA'
                  ? 'bg-[#9A5B13] text-white shadow-[0_4px_12px_rgba(154,91,19,0.28)]'
                  : 'bg-white text-stone-600 border border-[#E8DDD1] hover:border-[#DFB883] hover:text-[#9A5B13]'
              }`}
            >
              <span>Semua Episode</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-sans tabular-nums ${
                  activeCategory === 'SEMUA'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#FAF5EE] text-stone-500'
                }`}
              >
                {BANK_MATERI_EPISODES.length}
              </span>
            </button>

            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              const count = BANK_MATERI_EPISODES.filter(
                (ep) => ep.category === cat
              ).length;

              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 min-h-[40px] ${
                    isActive
                      ? 'bg-[#9A5B13] text-white shadow-[0_4px_12px_rgba(154,91,19,0.28)]'
                      : 'bg-white text-stone-600 border border-[#E8DDD1] hover:border-[#DFB883] hover:text-[#9A5B13]'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-sans tabular-nums ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[#FAF5EE] text-stone-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-stone-500 font-medium">
            Menampilkan{' '}
            <strong className="text-[#2C1A0E]">
              {filteredEpisodes.length}
            </strong>{' '}
            materi studi kasus
          </p>
        </div>

        {/* Daftar Episode Studi Kasus (Editorial Split Cards) */}
        {filteredEpisodes.length === 0 ? (
          <div className="sscasn-card p-10 text-center">
            <BookOpen
              className="w-9 h-9 text-[#9A5B13] mx-auto mb-3 opacity-80"
              aria-hidden="true"
            />
            <h2 className="font-display font-bold text-lg text-[#2C1A0E]">
              Materi Tidak Ditemukan
            </h2>
            <p className="text-xs text-stone-500 mt-1.5 max-w-md mx-auto">
              Tidak ada episode yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;. Coba cari berdasarkan nama pasal atau topik hukum lain.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('SEMUA');
              }}
              className="mt-4 btn-sscasn-secondary px-5 py-2 text-xs"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredEpisodes.map((ep) => {
              const hasYoutube = Boolean(extractYouTubeId(ep.video.youtubeUrlOrId));
              return (
                <article
                  key={ep.id}
                  className="sscasn-card overflow-hidden transition-all duration-200 hover:border-[#DFB883] hover:shadow-[0_14px_34px_rgba(44,26,14,0.08)]"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    {/* Kiri: Visual Poster Video Studi Kasus */}
                    <Link
                      href={`/bank-materi/${ep.slug}`}
                      className="md:col-span-4 lg:col-span-3 relative block bg-[#1C1109] overflow-hidden group min-h-[240px] md:min-h-[300px]"
                      aria-label={`Buka materi dan video Episode ${ep.episodeNumber}: ${ep.title}`}
                    >
                      <img
                        src={ep.video.posterUrl}
                        alt={`Ilustrasi Episode ${ep.episodeNumber} — ${ep.title}`}
                        loading="lazy"
                        width={540}
                        height={960}
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(20,11,5,0.5) 0%, rgba(20,11,5,0.12) 45%, rgba(20,11,5,0.78) 100%)',
                        }}
                      />

                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#2B1609]/85 backdrop-blur-sm border border-amber-300/30 text-[10px] font-bold uppercase tracking-[0.1em] text-amber-200">
                          Episode {String(ep.episodeNumber).padStart(2, '0')}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-[11px] font-bold tabular-nums text-white">
                          <Clock className="w-3 h-3 text-amber-300" aria-hidden="true" />
                          <span>{ep.duration}</span>
                        </span>
                      </div>

                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-13 h-13 w-[54px] h-[54px] rounded-full bg-[#D49A3A]/95 text-[#1F1208] flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.4)] ring-4 ring-amber-200/25 transition-transform duration-200 group-hover:scale-110">
                          <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 inset-x-3.5 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-amber-200 truncate">
                          {ep.series}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/15 backdrop-blur-sm text-[10px] font-semibold text-white shrink-0">
                          <Youtube className="w-3 h-3 text-amber-300" aria-hidden="true" />
                          <span>{hasYoutube ? 'Siap Putar' : 'YouTube'}</span>
                        </span>
                      </div>
                    </Link>

                    {/* Kanan: Konten Teks Ringkasan & Meta Hukum */}
                    <div className="md:col-span-8 lg:col-span-9 p-5 sm:p-7 flex flex-col justify-between gap-5">
                      <div>
                        {/* Meta baris atas */}
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                          <span className="px-3 py-1 rounded-full bg-[#FDF3E6] text-[#9A5B13] border border-[#EAD6BE] font-bold">
                            {ep.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-stone-500">
                            <MapPin className="w-3.5 h-3.5 text-[#9A5B13]" aria-hidden="true" />
                            <span>{ep.location}</span>
                          </span>
                          <span className="text-stone-300 hidden sm:inline">•</span>
                          <span className="inline-flex items-center gap-1 text-stone-500">
                            <FileText className="w-3.5 h-3.5 text-stone-400" aria-hidden="true" />
                            <span>{ep.readingTime}</span>
                          </span>
                        </div>

                        {/* Judul & Deskripsi */}
                        <Link
                          href={`/bank-materi/${ep.slug}`}
                          className="group block mt-3"
                        >
                          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2C1A0E] group-hover:text-[#9A5B13] transition-colors leading-snug">
                            {ep.title}
                          </h2>
                        </Link>
                        <p className="text-xs sm:text-sm text-stone-600 mt-2.5 leading-relaxed">
                          {ep.summary}
                        </p>

                        {/* Chip Dasar Hukum */}
                        <div className="mt-4 pt-4 border-t border-[#F2E8DC]">
                          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-stone-400 mb-2">
                            Dasar Hukum yang Dibedah
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {ep.legalBasis.map((basis) => (
                              <span
                                key={basis.code}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FAF7F3] border border-[#E8DDD1] text-xs font-serif font-semibold text-[#5C320E]"
                              >
                                <Scale className="w-3 h-3 text-[#9A5B13] shrink-0" aria-hidden="true" />
                                <span>{basis.code}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Aksi Bawah */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F2E8DC]">
                        <div className="flex items-center gap-3 text-[11px] text-stone-500 font-medium">
                          <span>{ep.video.chapters.length} babak video</span>
                          <span className="text-stone-300">•</span>
                          <span>{ep.practicalChecklist.length} poin praktis</span>
                          <span className="text-stone-300 hidden sm:inline">•</span>
                          <span className="hidden sm:inline">{ep.publishedAt}</span>
                        </div>

                        <Link
                          href={`/bank-materi/${ep.slug}`}
                          className="btn-sscasn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs min-h-[42px]"
                        >
                          <span>Baca Materi &amp; Tonton Video</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Tautan Sekunder: Arsip Berkas Perkuliahan per Mata Kuliah */}
        <section
          aria-labelledby="arsip-matkul-heading"
          className="rounded-[20px] bg-white border border-[#E8DDD1] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_6px_22px_rgba(44,26,14,0.04)]"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FDF3E6] border border-[#EAD6BE] text-[#9A5B13] flex items-center justify-center shrink-0">
              <FolderOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="arsip-matkul-heading"
                className="font-display font-bold text-base text-[#2C1A0E]"
              >
                Mencari RPS, Slide, atau Berkas Tugas Mata Kuliah?
              </h2>
              <p className="text-xs text-stone-600 mt-1 leading-relaxed max-w-xl">
                Halaman Bank Materi ini dikhususkan untuk materi teks dan video ilustrasi studi kasus. Berkas perkuliahan per mata kuliah tetap tersedia lengkap di Portal Kelas.
              </p>
            </div>
          </div>

          <Link
            href="/portal#matakuliah"
            className="btn-sscasn-secondary inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs shrink-0 min-h-[42px]"
          >
            <span>Buka Berkas Mata Kuliah</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
