'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Calendar,
  CalendarDays,
  Video,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { appStore } from '@/lib/store';
import { Course, Student, AuthSession } from '@/lib/types';
import { detectMeetingPlatform } from '@/lib/meetUtils';

function getCourseIconSrc(courseName: string): string {
  const normalized = (courseName || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .trim();

  if (normalized.includes('praktik ibadah')) return '/icons/Praktik Ibadah.webp';
  if (normalized.includes('ilmu tafsir')) return '/icons/Ilmu Tafsir.webp';
  if (normalized.includes('bisnis islam')) return '/icons/Hukum Bisnis Islam.webp';
  if (normalized.includes('qowaid')) return '/icons/Qowaid Fiqhiyyah.webp';
  if (normalized.includes('perkawinan')) return '/icons/Hukum Perkawinan Islam.webp';
  if (normalized.includes('perdata islam')) return '/icons/Hukum Perdata islam Indonesia.webp';
  if (normalized.includes('kewarisan')) return '/icons/Hukum Kewarisan.webp';
  if (normalized.includes('perdata internasional')) return '/icons/Hukum Perdata Internasional.webp';
  if (normalized.includes('tarikh')) return '/icons/Tarikh Tasyri.webp';
  if (normalized.includes('agraria')) return '/icons/Hukum Agraria.webp';
  if (normalized.includes('hadits') || normalized.includes('hadis')) {
    return '/icons/Hadis Hukum Keluarga.webp';
  }
  return '/logo.png';
}

function AnimatedCounter({
  value,
  duration = 1400,
  prefix = '',
  suffix = '',
}: {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number | null = null;
    let animFrame: number;
    const target = Number(value) || 0;

    const updateCounter = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easeOut * target);
      setCount(current);

      if (progress < 1) {
        animFrame = requestAnimationFrame(updateCounter);
      } else {
        setCount(target);
      }
    };

    animFrame = requestAnimationFrame(updateCounter);
    return () => cancelAnimationFrame(animFrame);
  }, [value, duration]);

  return (
    <span>
      {prefix}
      {count}
      {suffix}
    </span>
  );
}

// Jalur Winding Timeline 7 Hari (Senin -> Minggu)
const TIMELINE_DAYS = [
  { name: 'Senin', short: 'SEN', x: 50, y: 20 },
  { name: 'Selasa', short: 'SEL', x: 80, y: 20 },
  { name: 'Rabu', short: 'RAB', x: 80, y: 50 },
  { name: 'Kamis', short: 'KAM', x: 50, y: 50 },
  { name: 'Jumat', short: 'JUM', x: 20, y: 50 },
  { name: 'Sabtu', short: 'SAB', x: 20, y: 80 },
  { name: 'Minggu', short: 'MIN', x: 50, y: 80 },
];

export default function PortalPage() {
  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const todayName = dayNames[new Date().getDay()];

  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [, setAuth] = useState<AuthSession | null>(null);
  const [activeSemester, setActiveSemester] = useState<number>(3);

  // Ref langsung ke DOM Hero (0 re-render React saat scroll)
  const heroRef = useRef<HTMLElement | null>(null);
  const heroMainRef = useRef<HTMLDivElement | null>(null);
  const heroStatsRef = useRef<HTMLDivElement | null>(null);

  // Selected Day on Winding Timeline (Default: Hari Ini)
  const [selectedTimelineDay, setSelectedTimelineDay] = useState<string>(todayName);

  // Efek Fade & Parallax Hero berbasis requestAnimationFrame (Tanpa re-render React)
  useEffect(() => {
    let ticking = false;

    const applyHeroVisual = () => {
      ticking = false;
      const scrollY = window.scrollY;
      const heroHeight = heroRef.current?.offsetHeight || window.innerHeight || 700;

      if (scrollY > heroHeight) {
        if (heroMainRef.current) heroMainRef.current.style.opacity = '0';
        if (heroStatsRef.current) heroStatsRef.current.style.opacity = '0';
        return;
      }

      const ratio = Math.min(1, Math.max(0, scrollY / (heroHeight * 0.65)));

      if (heroMainRef.current) {
        heroMainRef.current.style.opacity = String(Math.max(0, 1 - ratio * 1.35));
        heroMainRef.current.style.transform = `translate3d(0, ${ratio * 32}px, 0)`;
      }
      if (heroStatsRef.current) {
        heroStatsRef.current.style.opacity = String(Math.max(0, 1 - ratio * 1.6));
        heroStatsRef.current.style.transform = `translate3d(0, ${ratio * 18}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(applyHeroVisual);
        ticking = true;
      }
    };

    applyHeroVisual();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Scroll otomatis ke anchor jika masuk dengan hash (#jadwal, #matakuliah, #jadwal-seminggu)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) return;
    const id = window.location.hash.replace('#', '');
    const timer = setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 180);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const updateData = () => {
      setCourses(appStore.getCourses());
      setStudents(appStore.getStudents());
      setAuth(appStore.getAuth());
      setActiveSemester(appStore.getActiveSemester());
    };

    updateData();
    const unsub = appStore.subscribe(updateData);
    return () => unsub();
  }, []);

  const parseStartTime = (timeStr?: string): number => {
    if (!timeStr || typeof timeStr !== 'string') return 9999;
    const match = timeStr.match(/(\d{1,2})[:.](\d{2})/);
    if (!match) return 9999;
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  };

  const todayCourses = (courses || [])
    .filter((c) => (c?.day || '').toLowerCase().trim() === todayName.toLowerCase().trim())
    .sort((a, b) => parseStartTime(a?.time) - parseStartTime(b?.time));

  const selectedDayCourses = (courses || [])
    .filter((c) => (c?.day || '').toLowerCase().trim() === selectedTimelineDay.toLowerCase().trim())
    .sort((a, b) => parseStartTime(a?.time) - parseStartTime(b?.time));

  const getPjNames = (pjNims?: string[]) => {
    if (!pjNims || !Array.isArray(pjNims) || pjNims.length === 0) return 'Belum ditugaskan';
    const pjs = (students || []).filter((s) => s?.nim && pjNims.includes(s.nim.trim()));
    if (pjs.length === 0) return 'Belum ditugaskan';
    return pjs.map((p) => p.name || p.nim).join(', ');
  };

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  return (
    <div id="beranda" className="flex flex-col min-h-screen bg-[#FAF7F3] pb-28 md:pb-16">
      {/* HERO FULL LAYAR (100dvh) DENGAN EFEK FADE GPU-ACCELERATED */}
      <section
        id="hero-section"
        ref={heroRef}
        className="relative overflow-hidden sscasn-hero-bg text-white -mt-16 sm:-mt-[76px] min-h-[100dvh] flex flex-col justify-between pt-24 sm:pt-28 pb-24 md:pb-12 px-4 sm:px-6 lg:px-8"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 25%, rgba(243, 206, 132, 0.22), transparent 55%)',
          }}
        />

        {/* Area Tengah: Logo & Identitas Utama */}
        <div
          ref={heroMainRef}
          className="max-w-4xl mx-auto relative z-10 text-center my-auto py-6 will-change-transform"
        >
          <div className="flex flex-col items-center">
            <div className="flex justify-center mb-6 animate-fade-up">
              <img
                src="/logo.png"
                alt="Logo Resmi Hukum Keluarga A 2025"
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-[0_12px_26px_rgba(27,13,6,0.48)]"
              />
            </div>

            <p className="animate-fade-up text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-amber-200 mb-3">
              Sistem Informasi Akademik • HK A 2025
            </p>

            <h1 className="font-display animate-fade-up delay-100 text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.15] mb-4">
              Hukum Keluarga A 2025
            </h1>

            <p className="animate-fade-up delay-200 text-xs sm:text-base font-normal text-amber-100/90 max-w-2xl leading-relaxed">
              Portal Terpadu Jadwal Perkuliahan, Repositori Materi, dan Informasi Akademik • Fakultas Syariah UIN Siber Syekh Nurjati Cirebon
            </p>
          </div>
        </div>

        {/* Area Bawah Hero: Ringkasan Angka Akademik */}
        <div
          ref={heroStatsRef}
          className="max-w-3xl w-full mx-auto relative z-10 pt-6 border-t border-white/15 will-change-transform"
        >
          <div className="grid grid-cols-3 divide-x divide-white/15 text-center">
            <div className="px-2">
              <div className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                <AnimatedCounter value={students.length || 32} duration={1400} />
              </div>
              <div className="text-[10px] sm:text-xs font-semibold text-amber-200/85 mt-1 uppercase tracking-[0.1em]">
                Mahasiswa
              </div>
            </div>

            <div className="px-2">
              <div className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center justify-center">
                <span className="font-sans text-xs sm:text-sm font-semibold text-amber-200/80 mr-1.5">Sem</span>
                <AnimatedCounter value={activeSemester} duration={1000} />
              </div>
              <div className="text-[10px] sm:text-xs font-semibold text-amber-200/85 mt-1 uppercase tracking-[0.1em]">
                Semester Aktif
              </div>
            </div>

            <div className="px-2">
              <div className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                <AnimatedCounter value={courses.length || 11} duration={1200} />
              </div>
              <div className="text-[10px] sm:text-xs font-semibold text-amber-200/85 mt-1 uppercase tracking-[0.1em]">
                Mata Kuliah
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="flex-1 pt-12 sm:pt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-14 sm:space-y-16">
          {/* SECTION 1: JADWAL KULIAH HARI INI */}
          <section id="jadwal" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#9A5B13]">
                  {todayFormatted}
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2C1A0E] tracking-tight mt-0.5">
                  Jadwal Kuliah Hari Ini
                </h2>
              </div>
            </div>

            {todayCourses.length === 0 ? (
              <div className="sscasn-card p-8 text-center">
                <Calendar className="w-7 h-7 text-stone-400 mx-auto mb-2.5" />
                <h3 className="font-display text-base font-bold text-[#2C1A0E]">Tidak Ada Jadwal Kuliah Hari Ini</h3>
                <p className="text-xs sm:text-[13.5px] text-stone-500 mt-1 max-w-md mx-auto leading-relaxed">
                  Hari ini ({todayName}) tidak ada perkuliahan terjadwal. Gunakan linimasa di bawah untuk memeriksa jadwal hari lain.
                </p>
              </div>
            ) : (
              <div className="sscasn-card divide-y divide-[#F0E6DA] overflow-hidden">
                {todayCourses.map((c, index) => (
                  <div
                    key={c.id}
                    className="p-5 sm:p-6 hover:bg-[#FAF5EE] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex sm:flex-col items-baseline sm:items-start justify-between sm:justify-center sm:w-44 shrink-0 sm:border-r sm:border-[#F0E6DA] sm:pr-5">
                      <span className="font-sans tabular-nums text-sm sm:text-base font-bold text-[#2C1A0E] tracking-tight">
                        {c.time.replace(' WIB', '')}
                      </span>
                      <span className="text-[11px] font-semibold text-stone-400 mt-0.5">
                        Sesi {index + 1} • {c.sks} SKS
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-sans tabular-nums font-semibold text-[#9A5B13]">
                        <span>{c.code}</span>
                        <span className="text-stone-300">•</span>
                        <span className="text-stone-600 font-sans font-bold">{c.room}</span>
                      </div>
                      <h3 className="font-display font-bold text-base sm:text-[17px] text-[#2C1A0E] mt-0.5 leading-snug">
                        {c.name}
                      </h3>
                      <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                        {c.dosen} <span className="text-stone-300 mx-1">•</span> PJ: {getPjNames(c.pjNims)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F0E6DA]">
                      <Link
                        href={`/mata-kuliah/${c.id}`}
                        className="px-4 py-2 rounded-full border border-[#E5D5C3] hover:border-[#9A5B13] text-[#2C1A0E] hover:text-[#9A5B13] font-bold text-xs flex items-center gap-1.5 transition-all hover:-translate-y-0.5"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Materi</span>
                      </Link>
                      {c.meetingUrl && c.meetingUrl.trim() ? (
                        <a
                          href={c.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4.5 py-2 rounded-full bg-[#9A5B13] hover:bg-[#7A460C] text-white font-bold text-xs flex items-center gap-1.5 shadow-[0_2px_6px_rgba(154,91,19,0.25)] transition-all hover:-translate-y-0.5"
                          title={`Buka ${detectMeetingPlatform(c.meetingUrl).label}`}
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>{detectMeetingPlatform(c.meetingUrl).actionText}</span>
                        </a>
                      ) : (
                        <span className="px-4 py-2 rounded-full bg-[#F5EFE7] text-stone-500 font-semibold text-xs flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Tatap Muka</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SECTION 2: MATA KULIAH & REPOSITORI */}
          <section id="matakuliah" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2C1A0E] tracking-tight mt-0.5">
                  Mata Kuliah & Berkas Tugas
                </h2>
              </div>
            </div>

            <div className="sscasn-card p-6 sm:p-8">
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8">
                {courses.map((c) => {
                  const iconSrc = getCourseIconSrc(c.name);

                  return (
                    <Link
                      key={c.id}
                      href={`/mata-kuliah/${c.id}`}
                      className="group flex flex-col items-center text-center focus:outline-none"
                    >
                      <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-105 group-active:scale-95">
                        <img
                          src={iconSrc}
                          alt={c.name}
                          loading="lazy"
                          className="w-full h-full object-contain drop-shadow-[0_8px_14px_rgba(44,26,14,0.12)]"
                        />
                      </div>

                      <h3 className="font-sans mt-2.5 font-bold text-[11px] sm:text-xs leading-snug line-clamp-2 text-[#2C1A0E] group-hover:text-[#9A5B13] transition-colors px-0.5">
                        {c.name}
                      </h3>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 3: JADWAL KULIAH SEMINGGU (INTERACTIVE WINDING TIMELINE SENIN - MINGGU) */}
          <section id="jadwal-seminggu" className="scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#9A5B13]">
                  Semester {activeSemester} ({activeSemester % 2 === 1 ? 'Ganjil' : 'Genap'}) • {courses.reduce((sum, c) => sum + (c.sks || 0), 0)} SKS
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2C1A0E] tracking-tight mt-0.5">
                  Jadwal Kuliah Seminggu
                </h2>
              </div>
            </div>

            <div className="sscasn-card overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Sisi Kiri: Jalur Ular / Winding Timeline Senin - Minggu */}
                <div className="lg:col-span-5 p-6 sm:p-8 bg-[#FAF5EE] border-b lg:border-b-0 lg:border-r border-[#EAE0D5] flex flex-col items-center justify-center">
                  <div className="relative w-full max-w-[320px] aspect-square select-none">
                    <svg
                      viewBox="0 0 100 100"
                      className="w-full h-full overflow-visible"
                      aria-hidden="true"
                    >
                      <path
                        d="M 50 20 L 80 20 A 15 15 0 0 1 80 50 L 20 50 A 15 15 0 0 0 20 80 L 50 80"
                        fill="none"
                        stroke="#DFCBB5"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 50 20 L 80 20 A 15 15 0 0 1 80 50 L 20 50 A 15 15 0 0 0 20 80 L 50 80"
                        fill="none"
                        stroke="#B87324"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeDasharray="244"
                        strokeDashoffset={
                          244 -
                          (Math.max(
                            0,
                            TIMELINE_DAYS.findIndex(
                              (d) => d.name.toLowerCase() === selectedTimelineDay.toLowerCase()
                            )
                          ) /
                            (TIMELINE_DAYS.length - 1)) *
                            244
                        }
                        className="transition-all duration-500 ease-out"
                      />
                    </svg>

                    {TIMELINE_DAYS.map((dayObj) => {
                      const dayCount = (courses || []).filter(
                        (c) => (c?.day || '').toLowerCase() === dayObj.name.toLowerCase()
                      ).length;
                      const isSelected =
                        selectedTimelineDay.toLowerCase() === dayObj.name.toLowerCase();
                      const isToday = todayName.toLowerCase() === dayObj.name.toLowerCase();

                      return (
                        <button
                          key={dayObj.name}
                          type="button"
                          onClick={() => setSelectedTimelineDay(dayObj.name)}
                          style={{ left: `${dayObj.x}%`, top: `${dayObj.y}%` }}
                          aria-label={`Lihat jadwal hari ${dayObj.name}`}
                          aria-pressed={isSelected}
                          className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center focus:outline-none"
                        >
                          <div
                            className={`font-display w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-bold text-[11px] sm:text-xs transition-all duration-200 ${
                              isSelected
                                ? 'bg-[#9A5B13] text-white scale-115 ring-4 ring-[#B87324]/25 shadow-md'
                                : dayCount > 0
                                ? 'bg-[#B87324] text-white hover:bg-[#9A5B13] hover:scale-105 shadow-xs'
                                : 'bg-white text-stone-400 border-2 border-[#DFCBB5] hover:border-[#B87324] hover:text-[#9A5B13]'
                            }`}
                          >
                            {dayObj.short}
                          </div>

                          <span
                            className={`mt-1.5 text-[10px] font-bold tracking-tight whitespace-nowrap flex items-center gap-1 ${
                              isSelected ? 'text-[#2C1A0E]' : 'text-stone-500'
                            }`}
                          >
                            <span>{dayObj.name}</span>
                            {isToday && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                                title="Hari Ini"
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex items-center justify-center gap-5 text-[11px] text-stone-500">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#B87324]" />
                      <span>Ada Kuliah</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full border-2 border-[#DFCBB5] bg-white" />
                      <span>Kosong / Libur</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      <span>Hari Ini</span>
                    </span>
                  </div>
                </div>

                {/* Sisi Kanan: Daftar Mata Kuliah untuk Hari yang Dipilih */}
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-white">
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-[#F0E6DA]">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-lg sm:text-xl font-bold text-[#2C1A0E]">
                            Hari {selectedTimelineDay}
                          </h3>
                          {selectedTimelineDay.toLowerCase() === todayName.toLowerCase() && (
                            <span className="text-[11px] font-bold text-emerald-700">
                              - Hari Ini
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">
                          {selectedDayCourses.length > 0
                            ? `${selectedDayCourses.length} mata kuliah • Total ${selectedDayCourses.reduce(
                                (acc, c) => acc + (c.sks || 0),
                                0
                              )} SKS`
                            : 'Tidak ada jadwal perkuliahan'}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        {TIMELINE_DAYS.map((d) => {
                          const active = d.name.toLowerCase() === selectedTimelineDay.toLowerCase();
                          return (
                            <button
                              key={d.name}
                              type="button"
                              onClick={() => setSelectedTimelineDay(d.name)}
                              className={`hidden sm:inline-flex w-7 h-7 rounded-full text-[11px] font-bold items-center justify-center transition-colors ${
                                active
                                  ? 'bg-[#2C1A0E] text-white'
                                  : 'text-stone-400 hover:bg-[#F5EFE7] hover:text-[#2C1A0E]'
                              }`}
                              title={d.name}
                            >
                              {d.name.slice(0, 1)}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {selectedDayCourses.length === 0 ? (
                      <div className="py-14 text-center">
                        <CalendarDays className="w-8 h-8 text-stone-300 mx-auto mb-2.5" />
                        <p className="font-display text-base font-bold text-[#2C1A0E]">
                          {selectedTimelineDay === 'Sabtu' || selectedTimelineDay === 'Minggu'
                            ? 'Libur Akhir Pekan'
                            : 'Jadwal Kosong'}
                        </p>
                        <p className="text-xs text-stone-400 mt-1 max-w-xs mx-auto leading-relaxed">
                          Tidak ada perkuliahan pada hari {selectedTimelineDay}. Silakan klik titik hari lain pada linimasa.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-[#F0E6DA]">
                        {selectedDayCourses.map((c) => (
                          <Link
                            key={c.id}
                            href={`/mata-kuliah/${c.id}`}
                            className="py-4 first:pt-4 last:pb-2 group flex items-start justify-between gap-4 hover:bg-[#FAF5EE] -mx-2.5 px-2.5 rounded-2xl transition-colors"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                                <span className="font-sans tabular-nums font-bold text-[#9A5B13]">
                                  {c.time.replace(' WIB', '')} WIB
                                </span>
                                <span className="text-stone-300">•</span>
                                <span className="font-bold text-[#2C1A0E]">{c.room}</span>
                                <span className="text-stone-300">•</span>
                                <span className="text-stone-500">{c.sks} SKS</span>
                              </div>

                              <h4 className="font-display font-bold text-sm sm:text-base text-[#2C1A0E] group-hover:text-[#9A5B13] transition-colors mt-1 leading-snug">
                                {c.name}
                              </h4>

                              <p className="text-xs text-stone-500 mt-1">
                                {c.dosen}
                              </p>
                              <p className="text-[11px] text-stone-400 mt-0.5">
                                PJ: {getPjNames(c.pjNims)}
                              </p>
                            </div>

                            <div className="self-center shrink-0 text-stone-300 group-hover:text-[#9A5B13] group-hover:translate-x-0.5 transition-all">
                              <ChevronRight className="w-5 h-5" />
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
