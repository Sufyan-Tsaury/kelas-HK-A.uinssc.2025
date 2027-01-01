'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  HelpCircle,
  Lightbulb,
  MapPin,
  MessageSquareQuote,
  Scale,
  Download,
  ExternalLink,
} from 'lucide-react';
import { BankMateriEpisode } from '@/lib/bankMateriData';
import YouTubeCasePlayer from './YouTubeCasePlayer';

interface BankMateriDetailViewProps {
  episode: BankMateriEpisode;
  prevEpisode?: BankMateriEpisode;
  nextEpisode?: BankMateriEpisode;
}

const SECTION_ANCHORS = [
  { id: 'duduk-perkara', label: 'Duduk Perkara' },
  { id: 'dasar-hukum', label: 'Dasar Hukum' },
  { id: 'pembahasan', label: 'Analisis Hukum' },
  { id: 'checklist-praktis', label: 'Poin Praktis' },
  { id: 'rujukan', label: 'Intisari & Rujukan' },
];

export default function BankMateriDetailView({
  episode,
  prevEpisode,
  nextEpisode,
}: BankMateriDetailViewProps) {
  return (
    <div className="min-h-screen bg-[#FAF7F3] pb-28 md:pb-16">
      {/* Header Artikel */}
      <section className="sscasn-hero-bg text-white py-9 sm:py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 84% 20%, rgba(243, 206, 132, 0.2), transparent 55%)',
          }}
        />
        <div className="max-w-6xl mx-auto relative z-10">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-200/90 mb-5"
          >
            <Link
              href="/bank-materi"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bank Materi</span>
            </Link>
            <span className="text-amber-200/40">/</span>
            <span className="text-amber-100">
              Episode {String(episode.episodeNumber).padStart(2, '0')}
            </span>
          </nav>

          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-[#D49A3A] text-[#1F1208] text-[11px] font-extrabold uppercase tracking-[0.08em]">
                Episode {String(episode.episodeNumber).padStart(2, '0')}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/12 border border-white/20 text-amber-100 text-[11px] font-bold">
                {episode.category}
              </span>
              <span className="text-xs font-medium text-amber-200/90">
                {episode.series}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-[1.18]">
              {episode.title}
            </h1>

            <p className="text-xs sm:text-sm text-amber-100/90 mt-3 leading-relaxed max-w-3xl">
              {episode.subtitle}
            </p>

            {/* Meta strip */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-amber-100/85 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>{episode.location}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>Durasi video {episode.duration}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                <span>{episode.readingTime}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Navigasi Cepat Bagian Materi */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-[#E8DDD1] sticky top-16 sm:top-[76px] z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-2.5 scrollbar-none">
            {SECTION_ANCHORS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold text-stone-600 hover:text-[#9A5B13] hover:bg-[#FDF3E6] border border-transparent hover:border-[#EAD6BE] whitespace-nowrap transition-colors"
              >
                {sec.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Konten Utama: Video Ilustrasi + Materi Teks Terstruktur */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* Kolom Kiri (Sticky di Desktop): Video Ilustrasi YouTube & Babak */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-32 space-y-4">
            <YouTubeCasePlayer
              title={episode.title}
              series={episode.series}
              duration={episode.duration}
              aspect={episode.video.aspect}
              youtubeUrlOrId={episode.video.youtubeUrlOrId}
              posterUrl={episode.video.posterUrl}
              chapters={episode.video.chapters}
            />
          </aside>

          {/* Kolom Kanan: Materi Teks Studi Kasus */}
          <article className="lg:col-span-7 xl:col-span-8 space-y-6">
            {/* 1. Duduk Perkara */}
            <section
              id="duduk-perkara"
              className="scroll-mt-36 sscasn-card p-6 sm:p-8"
            >
              <div className="flex items-center gap-2.5 mb-4">
                <span className="w-8 h-8 rounded-xl bg-[#FDF3E6] border border-[#EAD6BE] text-[#9A5B13] flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9A5B13]">
                    Bagian 01 · Studi Kasus
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#2C1A0E]">
                    Duduk Perkara &amp; Kronologi
                  </h2>
                </div>
              </div>

              <div className="space-y-3.5 text-sm sm:text-[15px] text-stone-700 leading-[1.78]">
                {episode.caseChronology.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Rumusan Masalah */}
              <div className="mt-6 rounded-2xl bg-[#FDF3E6] border border-[#EAD6BE] p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <HelpCircle
                    className="w-5 h-5 text-[#9A5B13] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#7A460C]">
                      Rumusan Masalah Hukum
                    </p>
                    <p className="font-serif text-sm sm:text-[15px] font-semibold text-[#2C1A0E] mt-1 leading-relaxed">
                      {episode.legalQuestion}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Dasar Hukum & Pasal Rujukan */}
            <section
              id="dasar-hukum"
              className="scroll-mt-36 sscasn-card p-6 sm:p-8"
            >
              <div className="flex items-center gap-2.5 mb-5">
                <span className="w-8 h-8 rounded-xl bg-[#FDF3E6] border border-[#EAD6BE] text-[#9A5B13] flex items-center justify-center shrink-0">
                  <Scale className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9A5B13]">
                    Bagian 02 · Landasan Normatif
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#2C1A0E]">
                    Dasar Hukum &amp; Pasal Rujukan
                  </h2>
                </div>
              </div>

              <div className="space-y-4">
                {episode.legalBasis.map((basis) => (
                  <div
                    key={basis.code}
                    className="rounded-2xl bg-[#FAF7F3] border border-[#E8DDD1] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#2B1609] text-amber-200 text-[11px] font-bold tracking-wide">
                        {basis.code}
                      </span>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#2C1A0E]">
                        {basis.title}
                      </h3>
                    </div>

                    <blockquote className="mt-2.5 pl-3.5 border-l-[3px] border-[#C98A32] font-serif text-xs sm:text-sm text-[#3B2414] leading-relaxed">
                      {basis.excerpt}
                    </blockquote>

                    <p className="mt-3 text-xs sm:text-[13.5px] text-stone-600 leading-relaxed">
                      <strong className="text-[#5C320E]">Penerapan:</strong>{' '}
                      {basis.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Pembahasan & Analisis Hukum */}
            <section
              id="pembahasan"
              className="scroll-mt-36 sscasn-card p-6 sm:p-8 space-y-7"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[#FDF3E6] border border-[#EAD6BE] text-[#9A5B13] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9A5B13]">
                    Bagian 03 · Uraian Materi
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#2C1A0E]">
                    Pembahasan &amp; Analisis Hukum
                  </h2>
                </div>
              </div>

              {episode.analysisSections.map((sec) => (
                <div
                  key={sec.id}
                  className="pt-5 first:pt-0 border-t first:border-t-0 border-[#F0E6DA] space-y-3.5"
                >
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#2C1A0E]">
                    {sec.heading}
                  </h3>

                  <div className="space-y-3 text-sm sm:text-[15px] text-stone-700 leading-[1.78]">
                    {sec.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>

                  {sec.bullets && sec.bullets.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {sec.bullets.map((b, i) => (
                        <div
                          key={i}
                          className="rounded-xl bg-[#FAF7F3] border border-[#E8DDD1] p-4"
                        >
                          <p className="font-display font-bold text-xs sm:text-sm text-[#5C320E]">
                            {b.label}
                          </p>
                          <p className="text-xs sm:text-[13px] text-stone-600 mt-1.5 leading-relaxed">
                            {b.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {sec.callout && (
                    <div className="rounded-xl bg-[#FFF8EE] border border-[#DFB883] p-4 flex items-start gap-3">
                      <Lightbulb
                        className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-bold text-[#5C320E]">
                          {sec.callout.title}
                        </p>
                        <p className="text-xs sm:text-[13px] text-stone-700 mt-1 leading-relaxed">
                          {sec.callout.body}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </section>

            {/* 4. Checklist / Langkah Praktis */}
            <section
              id="checklist-praktis"
              className="scroll-mt-36 sscasn-card p-6 sm:p-8"
            >
              <div className="flex items-center gap-2.5 mb-5">
                <span className="w-8 h-8 rounded-xl bg-[#FDF3E6] border border-[#EAD6BE] text-[#9A5B13] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9A5B13]">
                    Bagian 04 · Penerapan Lapangan
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#2C1A0E]">
                    Langkah &amp; Checklist Praktis
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {episode.practicalChecklist.map((item) => (
                  <div
                    key={item.number}
                    className="rounded-2xl bg-[#FAF7F3] border border-[#E8DDD1] p-4 sm:p-5 flex items-start gap-3.5"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#9A5B13] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                      {item.number}
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-sm text-[#2C1A0E]">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-stone-600 mt-1 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Intisari, Pemantik Diskusi & Daftar Rujukan */}
            <section id="rujukan" className="scroll-mt-36 space-y-5">
              {/* Intisari */}
              <div className="rounded-[20px] sscasn-hero-bg text-white p-6 sm:p-7 shadow-[0_12px_30px_rgba(44,26,14,0.16)]">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                  Intisari Materi
                </p>
                <p className="font-serif text-sm sm:text-base text-white mt-2 leading-relaxed">
                  {episode.keyTakeaway}
                </p>

                <div className="mt-5 pt-4 border-t border-white/15 flex items-start gap-3">
                  <MessageSquareQuote
                    className="w-5 h-5 text-amber-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-amber-200">
                      Pemantik Diskusi Kelas
                    </p>
                    <p className="text-xs sm:text-sm text-amber-50/95 mt-1 leading-relaxed">
                      {episode.discussionPrompt}
                    </p>
                  </div>
                </div>
              </div>

              {/* Lampiran Opsional (jika tersedia) */}
              {episode.attachments && episode.attachments.length > 0 && (
                <div className="sscasn-card p-6">
                  <h2 className="font-display font-bold text-base text-[#2C1A0E] mb-3">
                    Lampiran Pendamping
                  </h2>
                  <div className="space-y-2">
                    {episode.attachments.map((att, idx) => (
                      <a
                        key={idx}
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF7F3] hover:bg-[#FDF3E6] border border-[#E8DDD1] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="px-2 py-1 rounded-md bg-[#9A5B13] text-white text-[10px] font-bold shrink-0">
                            {att.format}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-[#2C1A0E] truncate">
                              {att.title}
                            </p>
                            {att.note && (
                              <p className="text-[11px] text-stone-500 truncate">
                                {att.note}
                              </p>
                            )}
                          </div>
                        </div>
                        {att.format === 'LINK' ? (
                          <ExternalLink className="w-4 h-4 text-[#9A5B13] shrink-0" />
                        ) : (
                          <Download className="w-4 h-4 text-[#9A5B13] shrink-0" />
                        )}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Daftar Rujukan */}
              <div className="sscasn-card p-6">
                <h2 className="font-display font-bold text-base text-[#2C1A0E] mb-3">
                  Daftar Rujukan
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-stone-600 list-disc pl-5 leading-relaxed">
                  {episode.references.map((ref, idx) => (
                    <li key={idx}>{ref}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Navigasi Episode Sebelumnya / Selanjutnya */}
            <nav
              aria-label="Navigasi antar episode"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2"
            >
              {prevEpisode ? (
                <Link
                  href={`/bank-materi/${prevEpisode.slug}`}
                  className="sscasn-card p-4 sm:p-5 hover:border-[#DFB883] transition-all group flex items-center gap-3"
                >
                  <span className="w-9 h-9 rounded-full bg-[#FDF3E6] text-[#9A5B13] flex items-center justify-center shrink-0 group-hover:-translate-x-0.5 transition-transform">
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-stone-400">
                      Episode Sebelumnya
                    </p>
                    <p className="font-display font-bold text-xs sm:text-sm text-[#2C1A0E] group-hover:text-[#9A5B13] truncate mt-0.5">
                      Ep {prevEpisode.episodeNumber}: {prevEpisode.title}
                    </p>
                  </div>
                </Link>
              ) : (
                <Link
                  href="/bank-materi"
                  className="sscasn-card p-4 sm:p-5 hover:border-[#DFB883] transition-all group flex items-center gap-3"
                >
                  <span className="w-9 h-9 rounded-full bg-[#FDF3E6] text-[#9A5B13] flex items-center justify-center shrink-0">
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-stone-400">
                      Katalog Lengkap
                    </p>
                    <p className="font-display font-bold text-xs sm:text-sm text-[#2C1A0E] group-hover:text-[#9A5B13] mt-0.5">
                      Kembali ke Daftar Bank Materi
                    </p>
                  </div>
                </Link>
              )}

              {nextEpisode ? (
                <Link
                  href={`/bank-materi/${nextEpisode.slug}`}
                  className="sscasn-card p-4 sm:p-5 hover:border-[#DFB883] transition-all group flex items-center justify-between gap-3 text-right sm:justify-end"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-stone-400">
                      Episode Selanjutnya
                    </p>
                    <p className="font-display font-bold text-xs sm:text-sm text-[#2C1A0E] group-hover:text-[#9A5B13] truncate mt-0.5">
                      Ep {nextEpisode.episodeNumber}: {nextEpisode.title}
                    </p>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#9A5B13] text-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              ) : (
                <Link
                  href="/bank-materi"
                  className="sscasn-card p-4 sm:p-5 hover:border-[#DFB883] transition-all group flex items-center justify-between gap-3 text-right sm:justify-end"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-stone-400">
                      Jelajahi Lainnya
                    </p>
                    <p className="font-display font-bold text-xs sm:text-sm text-[#2C1A0E] group-hover:text-[#9A5B13] mt-0.5">
                      Lihat Semua Episode Studi Kasus
                    </p>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#9A5B13] text-white flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              )}
            </nav>
          </article>
        </div>
      </div>
    </div>
  );
}
