'use client';

import React, { useMemo, useState } from 'react';
import {
  Play,
  ExternalLink,
  Clock,
  Film,
  Youtube,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { VideoChapter, extractYouTubeId } from '@/lib/bankMateriData';

interface YouTubeCasePlayerProps {
  title: string;
  series: string;
  duration: string;
  aspect: '9:16' | '16:9';
  youtubeUrlOrId: string;
  posterUrl: string;
  chapters?: VideoChapter[];
}

export default function YouTubeCasePlayer({
  title,
  series,
  duration,
  aspect,
  youtubeUrlOrId,
  posterUrl,
  chapters = [],
}: YouTubeCasePlayerProps) {
  const [previewInput, setPreviewInput] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [startSeconds, setStartSeconds] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);

  const configuredId = useMemo(
    () => extractYouTubeId(youtubeUrlOrId),
    [youtubeUrlOrId]
  );
  const previewId = useMemo(
    () => extractYouTubeId(previewInput),
    [previewInput]
  );
  const activeVideoId = configuredId || previewId;

  const isVertical = aspect === '9:16';

  const embedUrl = useMemo(() => {
    if (!activeVideoId) return null;
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      playsinline: '1',
      autoplay: '1',
    });
    if (startSeconds > 0) {
      params.set('start', String(startSeconds));
    }
    return `https://www.youtube-nocookie.com/embed/${activeVideoId}?${params.toString()}`;
  }, [activeVideoId, startSeconds]);

  const watchUrl = activeVideoId
    ? isVertical
      ? `https://www.youtube.com/shorts/${activeVideoId}`
      : `https://www.youtube.com/watch?v=${activeVideoId}`
    : null;

  const handlePlayFrom = (seconds: number, chapterIndex?: number) => {
    setStartSeconds(seconds);
    if (typeof chapterIndex === 'number') {
      setActiveChapterIdx(chapterIndex);
    }
    if (activeVideoId) {
      setIsPlaying(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Frame Pemutar Video */}
      <div className="sscasn-card overflow-hidden p-3 sm:p-4 bg-white">
        <div
          className={`relative mx-auto overflow-hidden rounded-[16px] bg-[#1A1008] border border-[#3B2414]/30 shadow-inner ${
            isVertical
              ? 'w-full max-w-[320px] sm:max-w-[340px] aspect-[9/16]'
              : 'w-full aspect-video'
          }`}
        >
          {isPlaying && embedUrl ? (
            <iframe
              key={`${activeVideoId}-${startSeconds}`}
              src={embedUrl}
              title={`Video Ilustrasi: ${title}`}
              className="absolute inset-0 w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <div className="relative w-full h-full group">
              <img
                src={posterUrl}
                alt={`Poster video ilustrasi ${title}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                width={isVertical ? 540 : 1280}
                height={isVertical ? 960 : 720}
              />

              {/* Scrim hangat agar kontrol kontras & terbaca */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(22, 12, 6, 0.55) 0%, rgba(22, 12, 6, 0.18) 42%, rgba(22, 12, 6, 0.82) 100%)',
                }}
              />

              {/* Baris Info Atas */}
              <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1F1209]/80 backdrop-blur-sm border border-amber-200/25 text-[10px] font-bold uppercase tracking-[0.08em] text-amber-200">
                  <Film className="w-3 h-3" aria-hidden="true" />
                  <span>{isVertical ? 'Video 9:16' : 'Video HD'}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1F1209]/80 backdrop-blur-sm border border-white/15 text-[11px] font-bold tabular-nums text-white">
                  <Clock className="w-3 h-3 text-amber-300" aria-hidden="true" />
                  <span>{duration}</span>
                </span>
              </div>

              {/* Tombol Play Tengah (seluruh area poster dapat diklik saat ID YouTube siap) */}
              {activeVideoId ? (
                <button
                  type="button"
                  onClick={() => handlePlayFrom(startSeconds)}
                  aria-label={`Putar video ${title} dari YouTube`}
                  className="absolute inset-0 z-10 w-full h-full flex items-center justify-center p-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300"
                >
                  <span className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full bg-[#D49A3A] group-hover:bg-[#E4AC4B] text-[#1E1107] flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.45)] ring-4 ring-amber-200/30 transition-all duration-200 group-hover:scale-105 active:scale-95">
                    <Play className="w-7 h-7 fill-current ml-1" aria-hidden="true" />
                  </span>
                </button>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                  <div className="max-w-[240px] rounded-2xl bg-[#1A1008]/88 backdrop-blur-md border border-amber-300/30 p-4 text-center shadow-xl">
                    <div className="w-11 h-11 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-300 flex items-center justify-center mx-auto mb-2.5">
                      <Youtube className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <p className="font-display font-bold text-xs text-white">
                      Menunggu Tautan YouTube
                    </p>
                    <p className="text-[11px] text-amber-100/80 mt-1 leading-relaxed">
                      Upload video ke YouTube (Unlisted/Public), lalu pasang ID-nya agar dapat diputar langsung di sini.
                    </p>
                  </div>
                </div>
              )}

              {/* Caption Bawah */}
              <div className="absolute bottom-3 inset-x-3 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-amber-300 truncate">
                    {series}
                  </p>
                  <p className="text-xs font-semibold text-white/95 line-clamp-2 leading-snug mt-0.5">
                    {activeVideoId
                      ? 'Klik tombol putar untuk menonton langsung via YouTube'
                      : 'Video diputar ringan melalui YouTube Embed'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Player: Status YouTube & Link Tonton di YouTube */}
        <div className="mt-3 pt-3 border-t border-[#F0E6DA] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-600">
            <Youtube className="w-4 h-4 text-[#9A5B13]" aria-hidden="true" />
            <span>
              {configuredId
                ? 'Streaming ringan via YouTube'
                : previewId
                ? 'Mode pratinjau tautan YouTube'
                : 'Siap dihubungkan ke YouTube'}
            </span>
          </div>

          {watchUrl && (
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9A5B13] hover:text-[#7A460C] transition-colors"
            >
              <span>Buka di YouTube</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Panel Uji Coba Cepat (hanya tampil jika ID YouTube belum dipasang di kode) */}
        {!configuredId && (
          <details className="mt-3 rounded-xl bg-[#FAF7F3] border border-[#EAD6BE] px-3 py-2.5 text-xs">
            <summary className="cursor-pointer font-bold text-[#5C320E] flex items-center gap-1.5 select-none">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#9A5B13]" aria-hidden="true" />
              <span>Uji coba tempel tautan YouTube</span>
            </summary>
            <div className="mt-2.5 space-y-2">
              <p className="text-[11px] text-stone-600 leading-relaxed">
                Tempel tautan YouTube / Shorts untuk mengetes pemutar di sini. Untuk menyimpan permanen bagi seluruh kelas, isi kolom{' '}
                <code className="px-1 py-0.5 rounded bg-white border border-[#EAD6BE] text-[10px] font-mono text-[#7A460C]">
                  youtubeUrlOrId
                </code>{' '}
                pada data episode.
              </p>
              <input
                type="url"
                value={previewInput}
                onChange={(e) => {
                  setPreviewInput(e.target.value);
                  setIsPlaying(false);
                }}
                placeholder="https://youtube.com/shorts/... atau ID 11 huruf"
                aria-label="Tautan atau ID YouTube untuk pratinjau"
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#DECBB4] text-xs text-[#2C1A0E] placeholder:text-stone-400 focus:border-[#9A5B13] focus:outline-none"
              />
              {previewInput.trim() && (
                <p
                  className={`text-[11px] font-semibold flex items-center gap-1 ${
                    previewId ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {previewId ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>ID YouTube terbaca ({previewId}). Klik tombol Play di atas!</span>
                    </>
                  ) : (
                    <span>Format tautan atau ID YouTube belum valid.</span>
                  )}
                </p>
              )}
            </div>
          </details>
        )}
      </div>

      {/* Daftar Babak / Timestamp Video */}
      {chapters.length > 0 && (
        <div className="sscasn-card p-4 sm:p-5 bg-white">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display font-bold text-sm text-[#2C1A0E]">
              Alur Babak Video
            </h2>
            <span className="text-[11px] font-semibold text-stone-500">
              {chapters.length} segmen
            </span>
          </div>

          <ol className="space-y-1.5">
            {chapters.map((ch, idx) => {
              const isSelected = activeChapterIdx === idx && isPlaying;
              return (
                <li key={`${ch.time}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => handlePlayFrom(ch.seconds, idx)}
                    disabled={!activeVideoId}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all flex items-start gap-3 min-h-[44px] ${
                      isSelected
                        ? 'bg-[#FDF3E6] border-[#DFB883] text-[#2C1A0E]'
                        : activeVideoId
                        ? 'bg-[#FAF7F3]/70 hover:bg-[#FDF3E6]/70 border-transparent hover:border-[#EAD6BE] text-[#2C1A0E]'
                        : 'bg-[#FAF7F3]/60 border-transparent text-stone-600 cursor-default'
                    }`}
                  >
                    <span
                      className={`shrink-0 mt-0.5 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold tabular-nums ${
                        isSelected
                          ? 'bg-[#9A5B13] text-white'
                          : 'bg-white text-[#9A5B13] border border-[#EAD6BE]'
                      }`}
                    >
                      {ch.time}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold leading-snug text-[#2C1A0E]">
                        {ch.label}
                      </span>
                      <span className="block text-[11px] text-stone-500 leading-relaxed mt-0.5">
                        {ch.description}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
