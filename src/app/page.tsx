'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Calendar,
  CalendarDays,
  GraduationCap,
  LogIn,
  Sparkles,
  Users,
  FileText,
  Bell,
  ShieldCheck,
  CheckCircle2,
  Upload,
  Trash2,
  Download,
  Lock,
  User,
  Video,
  ExternalLink,
  X,
  Clock,
  MapPin,
  ChevronRight,
  Search,
} from 'lucide-react';
import { appStore } from '@/lib/store';
import { Course, Announcement, Student, CourseMaterial, AuthSession } from '@/lib/types';
import { detectMeetingPlatform } from '@/lib/meetUtils';
import ModalDialog from '@/components/common/ModalDialog';
import CourseTileIcon from '@/components/common/CourseTileIcon';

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

export default function HomePage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [auth, setAuth] = useState<AuthSession | null>(null);
  const [activeSemester, setActiveSemester] = useState<number>(3);

  // Inline Weekly Schedule Filter & Search
  const [scheduleDayFilter, setScheduleDayFilter] = useState<string>('all');
  const [scheduleSearchQuery, setScheduleSearchQuery] = useState<string>('');

  // Inline Roster Search
  const [rosterSearchQuery, setRosterSearchQuery] = useState<string>('');

  // Detail Modals (Hanya untuk detail item spesifik)
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  // Direct File Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showExitToast, setShowExitToast] = useState(false);

  const selectedCourseRef = React.useRef(selectedCourse);
  const selectedAnnouncementRef = React.useRef(selectedAnnouncement);

  useEffect(() => {
    selectedCourseRef.current = selectedCourse;
  }, [selectedCourse]);

  useEffect(() => {
    selectedAnnouncementRef.current = selectedAnnouncement;
  }, [selectedAnnouncement]);

  // Mobile Back Button Guard
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let lastBackPressTime = 0;
    window.history.pushState({ isHomeRoot: true }, '', window.location.pathname);

    const handlePopState = () => {
      if (selectedCourseRef.current || selectedAnnouncementRef.current) {
        setSelectedCourse(null);
        setSelectedAnnouncement(null);
        window.history.pushState({ isHomeRoot: true }, '', window.location.pathname);
        return;
      }

      const now = Date.now();
      if (now - lastBackPressTime < 2000) {
        window.history.go(-1);
      } else {
        lastBackPressTime = now;
        window.history.pushState({ isHomeRoot: true }, '', window.location.pathname);
        setShowExitToast(true);
        setTimeout(() => {
          setShowExitToast(false);
        }, 2000);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDirectFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!auth) {
      alert('Akses Ditolak: Anda harus login sebagai Mahasiswa, PJ, atau Admin untuk mengunggah berkas.');
      e.target.value = '';
      return;
    }

    const file = e.target.files?.[0];
    if (!file || !selectedCourse) return;

    setIsUploading(true);
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(2);
    const fileSizeStr = `${sizeInMb} MB`;
    const cleanFileName = file.name;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      appStore.addMaterial({
        courseId: selectedCourse.id,
        title: cleanFileName,
        type: 'TUGAS',
        url: result,
        uploadedBy: auth?.role === 'ADMIN' ? 'Admin' : (auth?.name || 'Mahasiswa'),
        fileSize: fileSizeStr,
      });
      setIsUploading(false);
      showToast(`Berkas "${cleanFileName}" berhasil diunggah!`);
      e.target.value = '';
    };
    reader.onerror = () => {
      setIsUploading(false);
      alert('Gagal membaca berkas. Silakan coba lagi.');
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteMaterial = (id: string, title: string) => {
    if (!auth) {
      alert('Akses Ditolak: Anda harus login untuk menghapus berkas.');
      return;
    }
    if (confirm(`Hapus berkas "${title}"? Tindakan ini akan menghapus berkas secara permanen.`)) {
      appStore.deleteMaterial(id);
      showToast(`Berkas "${title}" berhasil dihapus.`);
    }
  };

  useEffect(() => {
    const updateData = () => {
      setCourses(appStore.getCourses());
      setAnnouncements(appStore.getAnnouncements());
      setStudents(appStore.getStudents());
      setMaterials(appStore.getMaterials());
      setAuth(appStore.getAuth());
      setActiveSemester(appStore.getActiveSemester());
    };

    updateData();
    const unsub = appStore.subscribe(updateData);
    return () => unsub();
  }, []);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const parseStartTime = (timeStr?: string): number => {
    if (!timeStr || typeof timeStr !== 'string') return 9999;
    const match = timeStr.match(/(\d{1,2})[:.](\d{2})/);
    if (!match) return 9999;
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  };

  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const todayName = dayNames[new Date().getDay()];
  const todayCourses = (courses || [])
    .filter((c) => (c?.day || '').toLowerCase().trim() === todayName.toLowerCase().trim())
    .sort((a, b) => parseStartTime(a?.time) - parseStartTime(b?.time));

  const getPjNames = (pjNims?: string[]) => {
    if (!pjNims || !Array.isArray(pjNims) || pjNims.length === 0) return 'Belum ditugaskan';
    const pjs = (students || []).filter((s) => s?.nim && pjNims.includes(s.nim.trim()));
    if (pjs.length === 0) return 'Belum ditugaskan';
    return pjs.map((p) => p.name || p.nim).join(', ');
  };

  const isUserPj = Boolean(
    auth?.nim &&
      (courses || []).some(
        (c) => Array.isArray(c?.pjNims) && c.pjNims.some((pNim) => (pNim || '').trim() === (auth.nim || '').trim())
      )
  );

  const filteredStudentsList = [...students]
    .filter((st) => {
      if (!rosterSearchQuery.trim()) return true;
      const q = rosterSearchQuery.toLowerCase();
      return st.name.toLowerCase().includes(q) || st.nim.toLowerCase().includes(q);
    })
    .sort((a, b) => a.nim.trim().localeCompare(b.nim.trim(), undefined, { numeric: true }));

  return (
    <div id="beranda" className="flex flex-col min-h-screen bg-[#F4F7FA] pb-20 md:pb-0">
      {/* Hero Banner Biru Menyatu dengan Top Bar Transparan */}
      <section className="relative overflow-hidden sscasn-hero-bg text-white -mt-16 sm:-mt-[72px] pt-24 pb-20 sm:pt-32 sm:pb-24 px-4 sm:px-6 lg:px-8">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 25%, rgba(56, 189, 248, 0.22), transparent 55%)',
          }}
        />

        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <div className="flex flex-col items-center">
            <div className="flex justify-center mb-5 animate-fade-up">
              <img
                src="/logo.png"
                alt="Logo Resmi Hukum Keluarga A 2025"
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-[0_10px_22px_rgba(7,26,48,0.45)]"
              />
            </div>

            <p className="animate-fade-up text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-sky-200 mb-2">
              Sistem Informasi Akademik & Presensi • HK A 2025
            </p>

            <h1 className="animate-fade-up delay-100 text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-3">
              Hukum Keluarga A 2025
            </h1>

            <p className="animate-fade-up delay-200 text-xs sm:text-sm font-medium text-sky-100/90 tracking-wide mb-7 max-w-xl leading-relaxed">
              Portal Terpadu Presensi Digital, Jadwal Perkuliahan, dan Repositori Materi • Fakultas Syariah UIN Siber Syekh Nurjati Cirebon
            </p>

            <div className="animate-fade-up delay-300 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              {auth ? (
                auth.role === 'ADMIN' ? (
                  <Link
                    href="/admin"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-sky-50 text-[#1D70B8] font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#1D70B8]" />
                    <span>Buka Dashboard Admin</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/mahasiswa"
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-sky-50 text-[#1D70B8] font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#1D70B8]" />
                      <span>Presensi Saya ({(auth.name || 'Mahasiswa').split(' ')[0]})</span>
                    </Link>
                    <Link
                      href="/library"
                      className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#0B3B66] hover:bg-[#082c4d] text-white font-semibold text-xs sm:text-sm border border-sky-400/30 transition-all flex items-center justify-center space-x-2"
                    >
                      <BookOpen className="w-4 h-4 text-sky-300" />
                      <span>E-Library</span>
                    </Link>
                    {isUserPj && (
                      <Link
                        href="/pj"
                        className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#0B3B66] hover:bg-[#082c4d] text-white font-semibold text-xs sm:text-sm border border-sky-400/30 transition-all flex items-center justify-center space-x-2"
                      >
                        <Sparkles className="w-4 h-4 text-sky-300" />
                        <span>Portal PJ Mata Kuliah</span>
                      </Link>
                    )}
                  </>
                )
              ) : (
                <>
                  <Link
                    href="/login"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white hover:bg-sky-50 text-[#1D70B8] font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2"
                  >
                    <LogIn className="w-4 h-4 text-[#1D70B8]" />
                    <span>Masuk Portal Presensi</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => scrollToSection('mahasiswa-kelas')}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#0B3B66] hover:bg-[#082c4d] text-white font-semibold text-xs sm:text-sm border border-sky-400/30 transition-all flex items-center justify-center space-x-2"
                  >
                    <Users className="w-4 h-4 text-sky-300" />
                    <span>Daftar {students.length} Mahasiswa</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Single-Page Content Container */}
      <div className="relative z-20 -mt-10 sm:-mt-12 flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full space-y-12 sm:space-y-14">
          {/* KARTU STATISTIK RINGKAS */}
          <section className="sscasn-card p-5 sm:p-6">
            <div className="grid grid-cols-3 gap-2 sm:gap-6 divide-x divide-slate-200/80">
              <div className="flex flex-col items-center justify-center text-center px-2 py-1">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-[#1D70B8] mb-2" />
                <div className="text-2xl sm:text-3xl font-extrabold text-[#0F2942] tracking-tight">
                  <AnimatedCounter value={students.length || 32} duration={1400} />
                </div>
                <div className="text-[10px] sm:text-xs font-bold text-slate-500 mt-0.5 uppercase tracking-wider">
                  Mahasiswa
                </div>
              </div>

              <div className="flex flex-col items-center justify-center text-center px-2 py-1">
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-[#1D70B8] mb-2" />
                <div className="text-2xl sm:text-3xl font-extrabold text-[#1D70B8] tracking-tight flex items-center justify-center">
                  <span className="text-xs sm:text-base font-bold text-slate-400 mr-1">Sem</span>
                  <AnimatedCounter value={activeSemester} duration={1000} />
                </div>
                <div className="text-[10px] sm:text-xs font-bold text-slate-500 mt-0.5 uppercase tracking-wider">
                  Semester Aktif
                </div>
              </div>

              <div className="flex flex-col items-center justify-center text-center px-2 py-1">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-[#1D70B8] mb-2" />
                <div className="text-2xl sm:text-3xl font-extrabold text-[#0F2942] tracking-tight">
                  <AnimatedCounter value={courses.length || 11} duration={1200} />
                </div>
                <div className="text-[10px] sm:text-xs font-bold text-slate-500 mt-0.5 uppercase tracking-wider">
                  Mata Kuliah
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 1: JADWAL KULIAH HARI INI */}
          <section id="jadwal" className="scroll-mt-24">
            <div className="text-center mb-6">
              <h2 className="text-lg sm:text-2xl font-extrabold text-[#0F2942] uppercase tracking-wide">
                Jadwal Kuliah Hari Ini
              </h2>
              <div className="w-16 h-1 bg-[#1D70B8] rounded-full mx-auto mt-2 mb-3" />
              <div className="inline-flex items-center gap-2">
                <span className="px-4 py-1 rounded-full bg-[#1D70B8] text-white text-xs font-bold shadow-xs">
                  Hari {todayName}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToSection('jadwal-seminggu')}
                  className="px-4 py-1 rounded-full bg-white hover:bg-[#EBF5FF] text-slate-600 hover:text-[#1D70B8] border border-slate-200 text-xs font-bold transition-all flex items-center space-x-1.5"
                >
                  <CalendarDays className="w-3.5 h-3.5 text-[#1D70B8]" />
                  <span>Lihat Jadwal Seminggu</span>
                </button>
              </div>
            </div>

            {todayCourses.length === 0 ? (
              <div className="sscasn-card p-6 sm:p-8 text-center">
                <Calendar className="w-8 h-8 text-[#1D70B8] mx-auto mb-3" />
                <h3 className="text-base font-extrabold text-[#0F2942]">Tidak Ada Jadwal Kuliah Hari Ini</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Hari ini ({todayName}) tidak ada perkuliahan terjadwal. Silakan periksa jadwal hari lainnya di bawah atau akses repositori materi kuliah.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {todayCourses.map((c, index) => (
                  <div
                    key={c.id}
                    className="sscasn-card p-5 hover:border-[#1D70B8]/50 transition-all flex flex-col justify-between group relative"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs mb-3">
                        <span className="font-mono font-bold text-[#1D70B8] bg-[#EBF5FF] px-2.5 py-1 rounded-full border border-[#D0E4F7] text-[11px]">
                          Sesi {index + 1} • {c.code}
                        </span>
                        <span className="font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full text-[11px]">
                          {c.sks} SKS
                        </span>
                      </div>

                      <h3 className="font-extrabold text-base text-[#0F2942] mb-1 leading-snug group-hover:text-[#1D70B8] transition-colors">
                        {c.name}
                      </h3>
                      <p className="text-xs text-slate-500 mb-3.5 font-medium">
                        {c.dosen}
                      </p>

                      <div className="pt-3 border-t border-slate-100 text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#E11D48]" />
                            <span>Waktu:</span>
                          </span>
                          <span className="font-bold text-[#E11D48] bg-[#FFF1F2] px-2.5 py-0.5 rounded-full">
                            {c.time}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#1D70B8]" />
                            <span>Ruang:</span>
                          </span>
                          <span className="font-bold text-[#0F2942]">{c.room}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-[#1D70B8]" />
                            <span>PJ Kelas:</span>
                          </span>
                          <span className="font-semibold text-[#1D70B8] truncate max-w-[165px]">
                            {getPjNames(c.pjNims)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCourse(c)}
                        className="btn-sscasn-secondary py-2 px-2.5 rounded-full font-bold text-xs flex items-center justify-center space-x-1.5"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Materi / Tugas</span>
                      </button>
                      {c.meetingUrl && c.meetingUrl.trim() ? (
                        <a
                          href={c.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-sscasn-primary py-2 px-2.5 rounded-full font-bold text-xs flex items-center justify-center space-x-1 text-center"
                          title={`Buka ${detectMeetingPlatform(c.meetingUrl).label}`}
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span className="truncate">{detectMeetingPlatform(c.meetingUrl).actionText}</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="py-2 px-2.5 rounded-full bg-slate-100 border border-slate-200 text-slate-400 font-semibold text-xs flex items-center justify-center space-x-1 cursor-not-allowed"
                          title="Tautan Google Meet / Zoom belum disematkan oleh PJ atau Dosen"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Belum Ada Link</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SECTION 2: MATA KULIAH & REPOSITORI */}
          <section id="matakuliah" className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center space-x-2.5">
                <BookOpen className="w-5 h-5 text-[#1D70B8]" />
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0F2942] tracking-tight">
                    Mata Kuliah & Repositori Berkas
                  </h2>
                  <p className="text-xs text-slate-500">Pilih mata kuliah untuk mengakses silabus, materi, dan pengumpulan tugas</p>
                </div>
              </div>
              <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#EBF5FF] text-[#1D70B8] border border-[#D0E4F7]">
                {courses.length} Mata Kuliah
              </span>
            </div>

            <div className="sscasn-card p-4 sm:p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 sm:gap-4">
                {courses.map((c) => {
                  const courseMats = materials.filter((m) => m.courseId === c.id);
                  const isTodayCourse = (c?.day || '').toLowerCase().trim() === todayName.toLowerCase().trim();

                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCourse(c)}
                      className={`group rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-between text-center min-h-[160px] sm:min-h-[175px] border transition-all ${
                        isTodayCourse
                          ? 'bg-[#EBF5FF]/70 border-[#1D70B8]/50 hover:bg-[#EBF5FF] shadow-xs'
                          : 'bg-[#F8FAFC] hover:bg-white border-slate-200 hover:border-[#1D70B8]/50 hover:shadow-md'
                      }`}
                    >
                      <CourseTileIcon
                        courseId={c.id}
                        courseName={c.name}
                        isHighlighted={isTodayCourse}
                        badgeCount={courseMats.length}
                        badgeLabel={isTodayCourse ? 'HARI INI' : undefined}
                      />

                      <div className="mt-3 w-full">
                        <h3 className="font-bold text-xs sm:text-[13px] leading-snug line-clamp-2 text-[#0F2942] group-hover:text-[#1D70B8] transition-colors">
                          {c.name}
                        </h3>
                        <div className="mt-2 flex items-center justify-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              isTodayCourse
                                ? 'bg-[#1D70B8] text-white'
                                : 'bg-white text-slate-600 border border-slate-200'
                            }`}
                          >
                            {c.day || c.code}
                          </span>
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white text-[#1D70B8] border border-[#D0E4F7]">
                            {c.sks} SKS
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 3: JADWAL KULIAH MINGGUAN TERPADU (INLINE, TANPA POP-UP) */}
          <section id="jadwal-seminggu" className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center space-x-2.5">
                <CalendarDays className="w-5 h-5 text-[#1D70B8]" />
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0F2942] tracking-tight">
                    Jadwal Kuliah Seminggu
                  </h2>
                  <p className="text-xs text-slate-500">
                    Jadwal perkuliahan terpadu Senin – Sabtu • Semester {activeSemester} ({activeSemester % 2 === 1 ? 'Ganjil' : 'Genap'})
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#EBF5FF] text-[#1D70B8] border border-[#D0E4F7]">
                {courses.length} Mata Kuliah • {courses.reduce((sum, c) => sum + (c.sks || 0), 0)} SKS
              </span>
            </div>

            <div className="sscasn-card overflow-hidden">
              {/* Filter & Search Bar */}
              <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={scheduleSearchQuery}
                      onChange={(e) => setScheduleSearchQuery(e.target.value)}
                      placeholder="Cari mata kuliah, dosen, ruang, atau PJ..."
                      aria-label="Cari jadwal mata kuliah"
                      className="w-full pl-9 pr-8 py-2 text-xs bg-[#F4F7FA] rounded-full border border-slate-200 text-[#0F2942] placeholder:text-slate-400 focus:bg-white focus:border-[#1D70B8] transition-all"
                    />
                    {scheduleSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setScheduleSearchQuery('')}
                        aria-label="Hapus kata kunci"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1D70B8] p-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 text-[11px] text-slate-500 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span>Waktu Indonesia Barat (WIB)</span>
                  </div>
                </div>

                {/* Pill Day Filter Tabs */}
                <div className="flex items-center space-x-2 overflow-x-auto pb-1 pt-0.5 scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setScheduleDayFilter('all')}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all ${
                      scheduleDayFilter === 'all'
                        ? 'bg-[#1D70B8] text-white shadow-xs'
                        : 'bg-[#F4F7FA] text-slate-600 hover:bg-[#EBF5FF] hover:text-[#1D70B8] border border-slate-200'
                    }`}
                  >
                    Semua Hari ({courses.length})
                  </button>
                  {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((d) => {
                    const dCount = (courses || []).filter((c) => (c?.day || '').toLowerCase() === d.toLowerCase()).length;
                    const isToday = d.toLowerCase() === todayName.toLowerCase();
                    const isSelected = scheduleDayFilter.toLowerCase() === d.toLowerCase();

                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setScheduleDayFilter(d)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 flex items-center space-x-1.5 transition-all ${
                          isSelected
                            ? 'bg-[#1D70B8] text-white shadow-xs'
                            : 'bg-[#F4F7FA] text-slate-600 hover:bg-[#EBF5FF] hover:text-[#1D70B8] border border-slate-200'
                        }`}
                      >
                        <span>{d}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                            isSelected
                              ? 'bg-white text-[#1D70B8] font-bold'
                              : 'bg-white text-slate-600 border border-slate-200'
                          }`}
                        >
                          {dCount}
                        </span>
                        {isToday && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-sky-200' : 'bg-emerald-500'} animate-pulse`}
                            title="Hari Ini"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Days & Courses Body */}
              <div className="p-4 sm:p-6 space-y-5 bg-[#F8FAFC]">
                {(scheduleDayFilter === 'all' ? ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] : [scheduleDayFilter]).map((day) => {
                  let dayCourses = (courses || []).filter((c) => (c?.day || '').toLowerCase() === day.toLowerCase());
                  const isToday = day.toLowerCase() === todayName.toLowerCase();

                  if (scheduleSearchQuery.trim()) {
                    const q = scheduleSearchQuery.toLowerCase();
                    dayCourses = dayCourses.filter(
                      (c) =>
                        c.name.toLowerCase().includes(q) ||
                        c.code.toLowerCase().includes(q) ||
                        c.dosen.toLowerCase().includes(q) ||
                        c.room.toLowerCase().includes(q) ||
                        getPjNames(c.pjNims).toLowerCase().includes(q)
                    );
                  }

                  const sortedCourses = [...dayCourses].sort((a, b) => parseStartTime(a.time) - parseStartTime(b.time));
                  const daySks = sortedCourses.reduce((acc, c) => acc + (c.sks || 0), 0);

                  if (scheduleSearchQuery.trim() && sortedCourses.length === 0 && scheduleDayFilter === 'all') {
                    return null;
                  }

                  return (
                    <div
                      key={day}
                      className={`rounded-2xl p-4 sm:p-5 border space-y-3.5 transition-all bg-white ${
                        isToday
                          ? 'border-[#1D70B8] shadow-sm ring-2 ring-[#1D70B8]/10'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-xs ${
                              sortedCourses.length > 0
                                ? 'bg-[#1D70B8] text-white'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {day.slice(0, 3).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <h3 className="font-extrabold text-[#0F2942] text-base tracking-tight">
                                {day}
                              </h3>
                              {isToday && (
                                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  Hari Ini
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 font-medium">
                              {sortedCourses.length > 0
                                ? `${sortedCourses.length} Mata Kuliah • Total ${daySks} SKS`
                                : day === 'Sabtu'
                                ? 'Libur Perkuliahan'
                                : 'Tidak Ada Jadwal Kuliah'}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full ${
                            sortedCourses.length > 0
                              ? 'bg-[#EBF5FF] text-[#1D70B8] border border-[#D0E4F7]'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {sortedCourses.length > 0 ? `${sortedCourses.length} MK` : 'Libur'}
                        </span>
                      </div>

                      {sortedCourses.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                          {sortedCourses.map((c) => (
                            <div
                              key={c.id}
                              onClick={() => setSelectedCourse(c)}
                              className="cursor-pointer p-4 rounded-xl bg-[#F8FAFC] hover:bg-white border border-slate-200 hover:border-[#1D70B8]/50 hover:shadow-sm transition-all flex flex-col justify-between space-y-3 group"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center space-x-1.5">
                                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#EBF5FF] text-[#1D70B8] border border-[#D0E4F7]">
                                    {c.code}
                                  </span>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200">
                                    {c.sks} SKS
                                  </span>
                                </div>
                                <div className="flex items-center space-x-1.5 text-xs font-bold text-[#E11D48] bg-[#FFF1F2] border border-rose-200/80 px-2.5 py-1 rounded-full">
                                  <Clock className="w-3.5 h-3.5 text-[#E11D48]" />
                                  <span>{c.time.replace(' WIB', '')} WIB</span>
                                </div>
                              </div>

                              <div className="flex items-start space-x-3">
                                <BookOpen className="w-5 h-5 text-[#1D70B8] shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-bold text-[#0F2942] text-sm tracking-tight leading-snug group-hover:text-[#1D70B8] transition-colors">
                                    {c.name}
                                  </h4>
                                  <p className="text-xs text-slate-600 mt-1 flex items-center space-x-1.5 font-medium">
                                    <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span className="truncate">{c.dosen}</span>
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2.5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">
                                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  <span className="truncate max-w-[140px] sm:max-w-[170px]">{c.room}</span>
                                </div>

                                <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-white text-slate-700 border border-slate-200 font-semibold text-[11px]">
                                  <Users className="w-3.5 h-3.5 text-[#1D70B8] shrink-0" />
                                  <span className="truncate max-w-[140px] sm:max-w-[170px]">PJ: {getPjNames(c.pjNims)}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-3 text-center text-xs text-slate-400 italic">
                          {day === 'Sabtu'
                            ? 'Waktu istirahat / libur akhir pekan perkuliahan.'
                            : scheduleSearchQuery
                            ? 'Tidak ada mata kuliah yang cocok dengan kata kunci pencarian.'
                            : 'Tidak ada jadwal mata kuliah terjadwal pada hari ini.'}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 4: PAPAN INFORMASI & PENGUMUMAN KELAS */}
          <section id="pengumuman" className="scroll-mt-24">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center space-x-2.5">
                <Bell className="w-5 h-5 text-[#1D70B8]" />
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0F2942] tracking-tight">
                    Papan Informasi & Pengumuman
                  </h2>
                  <p className="text-xs text-slate-500">Info akademik, tugas, dan agenda kelas HK A</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#1D70B8] bg-[#EBF5FF] px-3 py-1 rounded-full border border-[#D0E4F7]">
                {announcements.length} Info
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {announcements.map((ann) => (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => setSelectedAnnouncement(ann)}
                  className="text-left sscasn-card p-5 hover:border-[#1D70B8]/50 transition-all flex flex-col justify-between group"
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between text-xs mb-2.5">
                      <span
                        className={`font-bold px-2.5 py-0.5 rounded-full text-[10px] ${
                          ann.category === 'PENTING'
                            ? 'bg-[#FFF1F2] text-[#E11D48] border border-rose-200'
                            : ann.category === 'TUGAS'
                            ? 'bg-[#EBF5FF] text-[#1D70B8] border border-[#D0E4F7]'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {ann.category}
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">{ann.date}</span>
                    </div>
                    <h3 className="font-bold text-sm text-[#0F2942] group-hover:text-[#1D70B8] transition-colors line-clamp-2 mb-1.5 leading-snug">
                      {ann.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {ann.content}
                    </p>
                  </div>
                  <div className="w-full mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate max-w-[140px]">Oleh: {ann.author}</span>
                    <span className="text-[#1D70B8] font-bold flex items-center space-x-1 group-hover:translate-x-0.5 transition-transform">
                      <span>Selengkapnya</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* SECTION 5: DAFTAR MAHASISWA RESMI HK A 2025 (INLINE, TANPA POP-UP) */}
          <section id="mahasiswa-kelas" className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center space-x-2.5">
                <Users className="w-5 h-5 text-[#1D70B8]" />
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0F2942] tracking-tight">
                    Daftar Mahasiswa Resmi HK A 2025
                  </h2>
                  <p className="text-xs text-slate-500">
                    Total {students.length} mahasiswa terdaftar di sistem kelas
                  </p>
                </div>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={rosterSearchQuery}
                  onChange={(e) => setRosterSearchQuery(e.target.value)}
                  placeholder="Cari nama mahasiswa..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-white rounded-full border border-slate-200 text-[#0F2942] placeholder:text-slate-400 focus:border-[#1D70B8] focus:outline-none"
                />
              </div>
            </div>

            <div className="sscasn-card overflow-hidden">
              <div className="max-h-[420px] overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="sticky top-0 z-10 bg-[#F4F7FA] border-b border-slate-200 text-[#0F2942] font-bold uppercase text-[11px]">
                    <tr>
                      <th className="py-3 px-3 text-center w-12">No</th>
                      <th className="py-3 px-3">NIM</th>
                      <th className="py-3 px-3">Nama Lengkap</th>
                      <th className="py-3 px-3 text-center">L/P</th>
                      <th className="py-3 px-3 text-center">Status PIN</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredStudentsList.map((st, idx) => {
                      const cleanNim = (st.nim || '').trim();
                      const maskedNim = cleanNim.length > 4 ? cleanNim.slice(0, -4) + 'xxxx' : 'xxxx';
                      return (
                        <tr key={st.nim} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="py-2.5 px-3 text-center text-slate-400 font-medium">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <span className="font-mono font-bold text-[#1D70B8] bg-[#EBF5FF] px-2 py-0.5 rounded-md">
                              {maskedNim}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[#0F2942]">{st.name}</td>
                          <td className="py-2.5 px-3 text-center text-slate-600">{st.gender}</td>
                          <td className="py-2.5 px-3 text-center">
                            {st.isPinSet ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Aktif
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">
                                Belum Set PIN
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 bg-[#F4F7FA] border-t border-slate-200 text-[11px] text-slate-500">
                Demi privasi identitas, 4 digit terakhir NIM disensor. Hanya mahasiswa pada daftar ini yang dapat masuk ke portal presensi.
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Modal: Detail Materi Mata Kuliah (Saat kartu mata kuliah diklik) */}
      <ModalDialog
        open={Boolean(selectedCourse)}
        onClose={() => setSelectedCourse(null)}
        labelledBy="course-modal-title"
        maxWidthClass="max-w-2xl"
      >
        {selectedCourse && (
          <>
            <div className="sscasn-hero-bg p-5 text-white flex items-start justify-between shrink-0">
              <div className="pr-4">
                <span className="text-xs font-mono text-sky-200 font-bold">
                  {selectedCourse.code} • {selectedCourse.sks} SKS
                </span>
                <h1 id="course-modal-title" className="text-lg font-extrabold mt-1">
                  {selectedCourse.name}
                </h1>
                <p className="text-xs text-sky-100 mt-0.5">
                  Dosen: {selectedCourse.dosen} | PJ: {getPjNames(selectedCourse.pjNims)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                aria-label="Tutup Detail Mata Kuliah"
                className="bg-white hover:bg-slate-100 text-[#0F2942] w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-xs bg-[#F4F7FA]">
              <div>
                <h2 className="font-extrabold text-[#0F2942] uppercase tracking-wider text-[11px] mb-1.5">
                  Deskripsi & Silabus
                </h2>
                <p className="text-slate-600 leading-relaxed bg-white p-3.5 rounded-2xl border border-slate-200">
                  {selectedCourse.description}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#EBF5FF] border border-[#D0E4F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start space-x-3">
                  <Video className="w-5 h-5 text-[#1D70B8] flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center space-x-2 flex-wrap gap-1">
                      <h2 className="font-extrabold text-[#0F2942] text-xs sm:text-sm">
                        Kuliah Online (Tatap Muka Virtual)
                      </h2>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Bebas Waktu
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                      Ruang tatap muka virtual tanpa batas waktu 60 menit. Mahasiswa wajib login terlebih dahulu untuk bergabung.
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 self-end sm:self-center flex-shrink-0">
                  <Link
                    href={auth ? `/kuliah-online/${selectedCourse.id}` : `/login?redirect=/kuliah-online/${selectedCourse.id}`}
                    className="btn-sscasn-primary px-4 py-2 rounded-full font-bold text-xs flex items-center space-x-1.5"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Masuk Ruang Kuliah</span>
                  </Link>
                </div>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 p-3.5 bg-white rounded-2xl border border-slate-200">
                  <div>
                    <h2 className="font-extrabold text-[#0F2942] uppercase tracking-wider text-[11px]">
                      Berkas Materi & Tugas Kuliah
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      {auth
                        ? 'Daftar materi dan tugas perkuliahan.'
                        : 'Login diperlukan untuk mengunggah materi.'}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {auth ? (
                      <label
                        className={`cursor-pointer px-4 py-2 rounded-full font-bold text-xs flex items-center space-x-2 ${
                          isUploading
                            ? 'bg-slate-400 text-white cursor-not-allowed'
                            : 'btn-sscasn-primary'
                        }`}
                      >
                        <Upload className="w-4 h-4" />
                        <span>{isUploading ? 'Mengunggah Berkas...' : 'Upload File / Tugas'}</span>
                        <input
                          type="file"
                          onChange={handleDirectFileUpload}
                          disabled={isUploading}
                          className="hidden"
                        />
                      </label>
                    ) : (
                      <Link
                        href="/login"
                        className="btn-sscasn-secondary px-3.5 py-2 rounded-full font-bold text-xs flex items-center space-x-1.5"
                      >
                        <Lock className="w-3.5 h-3.5 text-[#1D70B8]" />
                        <span>Login untuk Upload</span>
                      </Link>
                    )}

                    {selectedCourse.driveLink && auth && (
                      <a
                        href={selectedCourse.driveLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-sscasn-secondary px-3.5 py-2 rounded-full font-bold text-xs flex items-center space-x-1"
                      >
                        <span>Google Drive</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                {materials.filter((m) => m.courseId === selectedCourse.id).length === 0 ? (
                  <div className="text-center py-8 bg-white rounded-2xl border border-dashed border-slate-300 text-slate-500 space-y-1.5">
                    <FileText className="w-8 h-8 mx-auto text-slate-400" />
                    <p className="font-semibold text-[#0F2942]">
                      Belum ada berkas atau tugas yang diunggah untuk mata kuliah ini.
                    </p>
                    {!auth && (
                      <p className="text-[11px] text-slate-400">
                        Silakan login terlebih dahulu untuk mengunggah materi perkuliahan.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {materials
                      .filter((m) => m.courseId === selectedCourse.id)
                      .map((mat) => (
                        <div
                          key={mat.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:border-[#1D70B8]/50 transition-all bg-white gap-3 shadow-2xs"
                        >
                          <div className="flex items-start space-x-3">
                            <FileText className="w-5 h-5 text-[#1D70B8] flex-shrink-0 mt-0.5" />
                            <div className="min-w-0 flex-1">
                              <p className="font-bold text-[#0F2942] text-xs sm:text-sm">
                                {mat.title}
                              </p>
                              <div className="text-[11px] text-slate-500 mt-1 flex flex-wrap items-center gap-1.5">
                                <span className="inline-flex items-center gap-1 font-semibold text-[#1D70B8] bg-[#EBF5FF] border border-[#D0E4F7] px-2 py-0.5 rounded-full">
                                  <User className="w-3 h-3" />
                                  <span>Oleh: {mat.uploadedBy || 'Mahasiswa'}</span>
                                </span>
                                <span>•</span>
                                <span>{mat.uploadedAt}</span>
                                {mat.fileSize && (
                                  <>
                                    <span>•</span>
                                    <span className="font-mono text-slate-600 font-semibold text-[10px] bg-slate-100 px-2 py-0.5 rounded-full">
                                      {mat.fileSize}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 self-end sm:self-center flex-shrink-0">
                            {auth ? (
                              <a
                                href={mat.url}
                                download={mat.title}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3.5 py-1.5 rounded-xl bg-[#EBF5FF] hover:bg-[#1D70B8] text-[#1D70B8] hover:text-white border border-[#D0E4F7] font-bold text-xs flex items-center space-x-1.5 transition-colors"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Unduh / Buka</span>
                              </a>
                            ) : (
                              <Link
                                href="/login"
                                className="btn-sscasn-secondary px-3 py-1.5 rounded-xl font-bold text-xs flex items-center space-x-1.5"
                              >
                                <Lock className="w-3.5 h-3.5 text-[#1D70B8]" />
                                <span>Login untuk Unduh</span>
                              </Link>
                            )}

                            {auth && (
                              <button
                                type="button"
                                onClick={() => handleDeleteMaterial(mat.id, mat.title)}
                                title="Hapus berkas ini"
                                aria-label={`Hapus berkas ${mat.title}`}
                                className="p-2 rounded-xl bg-[#FFF1F2] hover:bg-rose-100 text-[#E11D48] border border-rose-200 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-white border-t border-slate-200 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="btn-sscasn-secondary px-5 py-2 rounded-full text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </>
        )}
      </ModalDialog>

      {/* Modal: Detail Pengumuman */}
      <ModalDialog
        open={Boolean(selectedAnnouncement)}
        onClose={() => setSelectedAnnouncement(null)}
        labelledBy="announcement-modal-title"
        maxWidthClass="max-w-lg"
      >
        {selectedAnnouncement && (
          <>
            <div className="sscasn-hero-bg p-5 text-white flex items-start justify-between shrink-0">
              <div className="pr-4">
                <span className="text-[10px] font-bold text-sky-200 uppercase tracking-widest">
                  {selectedAnnouncement.category}
                </span>
                <h1 id="announcement-modal-title" className="text-base sm:text-lg font-extrabold mt-1 text-white leading-snug">
                  {selectedAnnouncement.title}
                </h1>
                <p className="text-xs text-sky-100 mt-1">
                  {selectedAnnouncement.date} • Diposting oleh: {selectedAnnouncement.author}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                aria-label="Tutup Detail Pengumuman"
                className="bg-white hover:bg-slate-100 text-[#0F2942] w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-[#F4F7FA] text-[#0F2942] text-xs sm:text-sm leading-relaxed whitespace-pre-line">
              {selectedAnnouncement.content}
            </div>
            <div className="p-4 bg-white border-t border-slate-200 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                className="btn-sscasn-primary px-5 py-2 rounded-full text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </>
        )}
      </ModalDialog>

      {/* Floating Toast Notification */}
      {toastMsg && (
        <div role="status" aria-live="polite" className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-50 bg-[#0B3B66] text-white px-4 py-3 rounded-2xl shadow-xl border border-sky-400/30 flex items-center space-x-2 text-xs font-semibold animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Mobile Double-Back to Exit Toast */}
      {showExitToast && (
        <div role="status" aria-live="polite" className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0F2942] text-white px-5 py-2.5 rounded-full shadow-2xl border border-sky-400/30 flex items-center space-x-2 text-xs font-semibold animate-in fade-in slide-in-from-bottom-4 pointer-events-none">
          <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
          <span>Tekan sekali lagi untuk keluar</span>
        </div>
      )}
    </div>
  );
}
