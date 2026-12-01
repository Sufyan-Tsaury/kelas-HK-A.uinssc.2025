'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { appStore } from '@/lib/store';
import { AuthSession, Course, Student } from '@/lib/types';
import ModalDialog from '@/components/common/ModalDialog';
import {
  CalendarDays,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  UserCheck,
  X,
  Sparkles,
  Home,
  Bell,
  ChevronRight,
  Settings,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  User,
  BookOpen,
  Users,
  GraduationCap,
} from 'lucide-react';

const NAV_SECTIONS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'jadwal', label: 'Jadwal Kuliah' },
  { id: 'matakuliah', label: 'Mata Kuliah' },
  { id: 'jadwal-seminggu', label: 'Jadwal Seminggu' },
  { id: 'pengumuman', label: 'Pengumuman' },
  { id: 'mahasiswa-kelas', label: 'Mahasiswa' },
];

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [auth, setAuth] = useState<AuthSession | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [activeSemester, setActiveSemester] = useState<number>(3);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hasPjRole, setHasPjRole] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Active nav section state (Scroll-Spy)
  const [activeSection, setActiveSection] = useState<string>('beranda');

  // Lock Scroll-Spy sementara saat user mengklik menu agar garis tidak mampir ke menu tengah
  const isClickScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Settings & Nickname State
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'NICKNAME' | 'PIN'>('NICKNAME');
  const [nicknameInput, setNicknameInput] = useState('');
  const [oldPinInput, setOldPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [settingsNotice, setSettingsNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [displayedNickname, setDisplayedNickname] = useState('');
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Scroll-Spy & Transparent-to-Solid Elevation listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);

      // Abaikan perubahan activeSection jika scroll sedang dipicu oleh klik menu
      if (isClickScrollingRef.current) return;

      if (pathname !== '/') {
        setActiveSection('');
        return;
      }

      if (window.scrollY < 180) {
        setActiveSection('beranda');
        return;
      }

      const isAtBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (isAtBottom) {
        setActiveSection(NAV_SECTIONS[NAV_SECTIONS.length - 1].id);
        return;
      }

      const triggerLine = 160;
      let current = 'beranda';

      for (const sec of NAV_SECTIONS) {
        if (sec.id === 'beranda') continue;
        const el = document.getElementById(sec.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerLine) {
            current = sec.id;
          }
        }
      }

      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, [pathname]);

  useEffect(() => {
    const checkAuth = () => {
      const currentAuth = appStore.getAuth();
      setAuth(currentAuth);
      const allCourses: Course[] = appStore.getCourses();
      setStudents(appStore.getStudents());
      setActiveSemester(appStore.getActiveSemester());

      if (currentAuth?.nim) {
        const cleanUserNim = (currentAuth.nim || '').trim();
        const isPj = (allCourses || []).some((c) =>
          Array.isArray(c?.pjNims) && c.pjNims.some((pNim) => (pNim || '').trim() === cleanUserNim)
        );
        setHasPjRole(isPj);
        const nick = appStore.getStudentNickname(cleanUserNim);
        const defaultNick = (currentAuth.name || 'User').split(' ')[0];
        setDisplayedNickname(nick || defaultNick);
        if (!nicknameInput) setNicknameInput(nick || defaultNick);
      } else if (currentAuth) {
        setHasPjRole(false);
        setDisplayedNickname('Admin');
        if (!nicknameInput) setNicknameInput('Admin');
      } else {
        setHasPjRole(false);
        setDisplayedNickname('');
      }
    };

    checkAuth();
    const unsubscribe = appStore.subscribe(checkAuth);
    return () => unsubscribe();
  }, [pathname]);

  const scrollToSection = (sectionId: string) => {
    setIsMobileMenuOpen(false);
    if (pathname !== '/') {
      router.push(sectionId === 'beranda' ? '/' : `/#${sectionId}`);
      return;
    }

    // Kunci garis aktif langsung ke menu yang diklik selama animasi scroll berjalan
    isClickScrollingRef.current = true;
    setActiveSection(sectionId);
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      isClickScrollingRef.current = false;
    }, 900);

    if (sectionId === 'beranda') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSaveNickname = (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !auth.nim) return;
    const cleanNick = nicknameInput.trim();
    if (!cleanNick) {
      setSettingsNotice({ type: 'error', text: 'Nama panggilan tidak boleh kosong.' });
      return;
    }
    appStore.setStudentNickname(auth.nim, cleanNick);
    setDisplayedNickname(cleanNick);
    setSettingsNotice({ type: 'success', text: `Nama panggilan berhasil diubah menjadi "${cleanNick}"!` });
    setTimeout(() => {
      setSettingsNotice(null);
    }, 2000);
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !auth.nim) return;
    const student = students.find((s) => (s.nim || '').trim() === (auth.nim || '').trim());
    if (student?.pin && oldPinInput.trim() !== student.pin.trim()) {
      setSettingsNotice({ type: 'error', text: 'PIN lama yang Anda masukkan salah.' });
      return;
    }
    if (!/^\d{6}$/.test(newPinInput.trim())) {
      setSettingsNotice({ type: 'error', text: 'PIN baru harus tepat 6 digit angka.' });
      return;
    }
    if (newPinInput.trim() !== confirmPinInput.trim()) {
      setSettingsNotice({ type: 'error', text: 'Konfirmasi PIN baru tidak cocok.' });
      return;
    }

    appStore.setStudentPin(auth.nim, newPinInput.trim());
    setSettingsNotice({ type: 'success', text: 'PIN keamanan 6 digit berhasil diperbarui!' });
    setOldPinInput('');
    setNewPinInput('');
    setConfirmPinInput('');
    setTimeout(() => {
      setSettingsNotice(null);
    }, 2000);
  };

  const handleLogout = () => {
    appStore.setAuth(null);
    setAuth(null);
    router.replace('/');
  };

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  // Transparan menyatu di atas Hero saat di halaman beranda dan belum di-scroll
  const isTransparentTop = pathname === '/' && !isScrolled;

  return (
    <header className="sticky top-0 z-40 no-print">
      <nav
        className={`transition-all duration-300 ${
          isTransparentTop
            ? 'bg-transparent border-b border-transparent'
            : 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_2px_10px_rgba(15,41,66,0.05)]'
        }`}
        aria-label="Utama"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[72px] gap-4">
            {/* Kiri: Brand Logo & Title */}
            <button
              type="button"
              onClick={() => scrollToSection('beranda')}
              className="flex items-center space-x-3 group flex-shrink-0 text-left"
            >
              <img
                src="/logo.png"
                alt="Logo HK A 2025"
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain group-hover:scale-105 transition-transform flex-shrink-0 drop-shadow-sm"
              />
              <div>
                <span
                  className={`block font-extrabold text-base sm:text-[17px] tracking-tight leading-none transition-colors ${
                    isTransparentTop
                      ? 'text-white group-hover:text-sky-200'
                      : 'text-[#0F2942] group-hover:text-[#1D70B8]'
                  }`}
                >
                  HK A 2025
                </span>
                <p
                  className={`text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold mt-1 line-clamp-1 transition-colors ${
                    isTransparentTop ? 'text-sky-200/85' : 'text-slate-400'
                  }`}
                >
                  Fakultas Syariah • UIN SSC
                </p>
              </div>
            </button>

            {/* Tengah: Menu Navigasi Tanpa Kotak Putih */}
            <div className="hidden lg:flex items-center space-x-7">
              {NAV_SECTIONS.map((item) => {
                const isActive = pathname === '/' && activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`relative py-1.5 text-[13px] transition-colors ${
                      isTransparentTop
                        ? isActive
                          ? 'text-white font-bold'
                          : 'text-sky-100/85 hover:text-white font-medium'
                        : isActive
                        ? 'text-[#0F2942] font-bold'
                        : 'text-slate-500 hover:text-[#0F2942] font-medium'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full ${
                          isTransparentTop ? 'bg-[#7DD3FC]' : 'bg-[#1D70B8]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Kanan: Info Semester Aktif + Tombol Akun/Portal */}
            <div className="hidden md:flex items-center space-x-4 flex-shrink-0">
              <div
                className={`hidden xl:flex items-center space-x-2.5 pr-3 border-r ${
                  isTransparentTop ? 'border-white/20' : 'border-slate-200/80'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isTransparentTop
                      ? 'bg-white/15 text-sky-200'
                      : 'bg-[#EBF5FF] text-[#1D70B8]'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="leading-tight">
                  <span
                    className={`block text-[10px] font-medium ${
                      isTransparentTop ? 'text-sky-200/80' : 'text-slate-400'
                    }`}
                  >
                    Tahun Akademik
                  </span>
                  <span
                    className={`block text-xs font-bold ${
                      isTransparentTop ? 'text-white' : 'text-[#0F2942]'
                    }`}
                  >
                    Semester {activeSemester} ({activeSemester % 2 === 1 ? 'Ganjil' : 'Genap'})
                  </span>
                </div>
              </div>

              {auth ? (
                <div className="flex items-center space-x-2.5">
                  {auth.role === 'ADMIN' ? (
                    <Link
                      href="/admin"
                      className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-bold shadow-2xs transition-all ${
                        isTransparentTop
                          ? 'bg-white text-[#1D70B8] hover:bg-sky-50'
                          : 'btn-sscasn-primary'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Portal Admin</span>
                    </Link>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Link
                        href="/mahasiswa"
                        className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all ${
                          isTransparentTop
                            ? 'bg-white text-[#1D70B8] hover:bg-sky-50'
                            : 'btn-sscasn-secondary'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Presensi Saya</span>
                      </Link>
                      {hasPjRole && (
                        <Link
                          href="/pj"
                          className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all ${
                            isTransparentTop
                              ? 'bg-[#0B3B66]/80 text-white border border-sky-300/30 hover:bg-[#0B3B66]'
                              : 'btn-sscasn-primary'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Presensi PJ</span>
                        </Link>
                      )}
                    </div>
                  )}

                  {/* User Info & Clean Icon Actions */}
                  <div
                    className={`flex items-center pl-2.5 border-l space-x-1.5 ${
                      isTransparentTop ? 'border-white/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="text-right mr-1">
                      <div
                        className={`text-xs font-bold leading-tight max-w-[120px] truncate ${
                          isTransparentTop ? 'text-white' : 'text-[#0F2942]'
                        }`}
                        title={auth.name}
                      >
                        {displayedNickname || auth.name}
                      </div>
                      <div
                        className={`text-[10px] font-mono leading-none mt-0.5 ${
                          isTransparentTop ? 'text-sky-200/80' : 'text-slate-400'
                        }`}
                      >
                        {auth.nim ? auth.nim : 'SUPERADMIN'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowSettingsModal(true)}
                      title="Pengaturan Akun"
                      aria-label="Pengaturan Akun"
                      className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                        isTransparentTop
                          ? 'border-white/25 text-white hover:bg-white/15'
                          : 'border-slate-200 text-slate-600 hover:text-[#1D70B8] hover:border-[#1D70B8]/40'
                      }`}
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      title="Keluar / Logout"
                      aria-label="Keluar dari akun"
                      className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                        isTransparentTop
                          ? 'border-white/25 text-white hover:bg-rose-500/30 hover:border-rose-300'
                          : 'border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50'
                      }`}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-2.5">
                  <Link
                    href="/login"
                    className={`flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-bold shadow-2xs transition-all ${
                      isTransparentTop
                        ? 'bg-white text-[#1D70B8] hover:bg-sky-50'
                        : 'btn-sscasn-primary'
                    }`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Masuk Portal</span>
                  </Link>
                  <Link
                    href="/login"
                    title="Akun Mahasiswa / Admin"
                    aria-label="Akun Mahasiswa atau Admin"
                    className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                      isTransparentTop
                        ? 'border-white/25 text-white hover:bg-white/15'
                        : 'border-slate-200 text-slate-600 hover:text-[#1D70B8] hover:border-[#1D70B8]/40'
                    }`}
                  >
                    <User className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button & Nickname */}
            <div className="flex lg:hidden items-center space-x-2">
              {auth && (
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(true)}
                  title="Atur Nama Panggilan Navbar"
                  className={`md:hidden text-xs font-bold px-2.5 py-1.5 rounded-full min-h-[36px] transition-colors ${
                    isTransparentTop
                      ? 'text-white hover:bg-white/15'
                      : 'text-[#1D70B8] hover:bg-slate-100'
                  }`}
                >
                  {displayedNickname || (auth.name || 'User').split(' ')[0]}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className={`w-10 h-10 rounded-full border transition-colors flex items-center justify-center ${
                  isTransparentTop
                    ? 'border-white/25 text-white hover:bg-white/15'
                    : 'border-slate-200 text-[#0F2942] hover:bg-slate-50'
                }`}
                aria-label="Buka Menu Navigasi"
                title="Buka Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Floating Bottom Navigation Bar for Mobile */}
        {mounted && !pathname?.startsWith('/login') && createPortal(
          <nav
            aria-label="Navigasi Cepat Mobile"
            className="md:hidden fixed bottom-3 inset-x-3 z-40 no-print pointer-events-none flex justify-center"
          >
            <div className="pointer-events-auto w-full max-w-md bg-[#0B3B66] text-white rounded-2xl p-1.5 shadow-[0_10px_25px_rgba(11,59,102,0.3)] border border-[#1D70B8]/50 grid grid-cols-4 gap-1">
              <button
                type="button"
                onClick={() => scrollToSection('beranda')}
                className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-all ${
                  pathname === '/' && activeSection === 'beranda'
                    ? 'bg-white text-[#1D70B8] shadow-xs'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Beranda</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('jadwal-seminggu')}
                className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-all ${
                  pathname === '/' && (activeSection === 'jadwal-seminggu' || activeSection === 'jadwal')
                    ? 'bg-white text-[#1D70B8] shadow-xs'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <CalendarDays className="w-4 h-4" />
                <span>Jadwal</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('pengumuman')}
                className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-all ${
                  pathname === '/' && activeSection === 'pengumuman'
                    ? 'bg-white text-[#1D70B8] shadow-xs'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Bell className="w-4 h-4" />
                <span>Info Kelas</span>
              </button>

              <Link
                href={
                  auth
                    ? auth.role === 'ADMIN'
                      ? '/admin'
                      : hasPjRole && pathname === '/mahasiswa'
                      ? '/pj'
                      : '/mahasiswa'
                    : '/login'
                }
                className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-all ${
                  pathname.startsWith('/mahasiswa') || pathname.startsWith('/pj')
                    ? 'bg-white text-[#1D70B8] shadow-xs'
                    : 'text-[#7DD3FC] hover:text-white hover:bg-white/10'
                }`}
              >
                {auth ? (
                  auth.role === 'ADMIN' ? (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>Presensi</span>
                    </>
                  )
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Masuk</span>
                  </>
                )}
              </Link>
            </div>
          </nav>,
          document.body
        )}

        {/* Mobile / Tablet Side Drawer */}
        {mounted && isMobileMenuOpen && createPortal(
          <div className="fixed inset-0 z-[99999] lg:hidden flex justify-end">
            <div
              className="fixed inset-0 bg-[#0F2942]/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            <div className="relative z-10 w-72 sm:w-80 max-w-[84vw] h-full bg-[#F4F7FA] shadow-2xl rounded-l-3xl p-5 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200 border-l border-slate-200">
              <div>
                <div className="flex items-center justify-between pb-3.5 border-b border-slate-200">
                  <div className="flex items-center space-x-2.5">
                    <img src="/logo.png" alt="Logo HK A" className="w-9 h-9 object-contain flex-shrink-0" />
                    <div>
                      <h3 className="font-extrabold text-[#0F2942] text-xs">HK A 2025</h3>
                      <p className="text-[10px] text-slate-500 font-medium">
                        Semester {activeSemester} ({activeSemester % 2 === 1 ? 'Ganjil' : 'Genap'})
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-label="Tutup Menu Navigasi"
                    className="btn-sscasn-secondary min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {auth && (
                  <div className="my-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-[#0B3B66] to-[#1D70B8] text-white flex items-center justify-between shadow-sm">
                    <div className="flex items-center space-x-2.5 overflow-hidden">
                      <div className="w-9 h-9 rounded-xl bg-white text-[#1D70B8] font-extrabold text-xs flex items-center justify-center shadow-2xs shrink-0">
                        {auth.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-white truncate" title={auth.name}>
                          {auth.name}
                        </p>
                        <p className="text-[10px] text-sky-100 font-mono">
                          {auth.nim ? `NIM: ${auth.nim}` : 'SUPERADMIN'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#0B3B66] shrink-0">
                      {auth.role === 'ADMIN' ? 'Admin' : (hasPjRole ? 'PJ' : 'Mhs')}
                    </span>
                  </div>
                )}

                <div className="flex flex-col space-y-1.5 mt-2">
                  {NAV_SECTIONS.map((item) => {
                    const isActive = pathname === '/' && activeSection === item.id;
                    const IconComp =
                      item.id === 'beranda'
                        ? Home
                        : item.id === 'jadwal' || item.id === 'jadwal-seminggu'
                        ? CalendarDays
                        : item.id === 'matakuliah'
                        ? BookOpen
                        : item.id === 'pengumuman'
                        ? Bell
                        : Users;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => scrollToSection(item.id)}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all text-left ${
                          isActive
                            ? 'bg-white text-[#1D70B8] font-bold border border-[#D0E4F7] shadow-2xs'
                            : 'text-slate-700 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <IconComp className="w-4 h-4 text-[#1D70B8]" />
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                      </button>
                    );
                  })}

                  <div className="my-2 border-t border-slate-200" />

                  {auth && auth.role !== 'ADMIN' && (
                    <Link
                      href="/mahasiswa"
                      replace
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                        pathname === '/mahasiswa'
                          ? 'bg-white text-[#1D70B8] font-bold border border-[#D0E4F7] shadow-2xs'
                          : 'text-slate-700 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <UserCheck className="w-4 h-4 text-[#1D70B8]" />
                        <span>Presensi Mahasiswa</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>
                  )}

                  {hasPjRole && (
                    <Link
                      href="/pj"
                      replace
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                        pathname === '/pj'
                          ? 'bg-white text-[#1D70B8] font-bold border border-[#D0E4F7] shadow-2xs'
                          : 'text-slate-700 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Sparkles className="w-4 h-4 text-[#1D70B8]" />
                        <span>Portal PJ Presensi</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>
                  )}

                  {auth && auth.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      replace
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#0F2942] hover:bg-white"
                    >
                      <div className="flex items-center space-x-3">
                        <ShieldCheck className="w-4 h-4 text-[#1D70B8]" />
                        <span>Portal Admin</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Link>
                  )}

                  {auth && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setShowSettingsModal(true);
                      }}
                      className="flex items-center justify-between w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#0F2942] hover:bg-white text-left transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <Settings className="w-4 h-4 text-[#1D70B8]" />
                        <div>
                          <p className="font-bold text-[#0F2942]">Pengaturan Akun</p>
                          <p className="text-[10px] text-slate-500 font-normal">Ganti PIN & Nama Panggilan</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 pb-16">
                {auth ? (
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-2xl bg-[#FFF1F2] hover:bg-rose-100 text-[#E11D48] border border-rose-200 text-xs font-bold transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar dari Akun</span>
                  </button>
                ) : (
                  <Link
                    href="/login"
                    replace
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="btn-sscasn-primary flex items-center justify-center space-x-2 w-full py-3 rounded-2xl text-xs font-bold"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Masuk Portal</span>
                  </Link>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* POP-UP MODAL PENGATURAN AKUN (NICKNAME & PIN) */}
        <ModalDialog
          open={mounted && showSettingsModal && Boolean(auth)}
          onClose={() => {
            setShowSettingsModal(false);
            setSettingsNotice(null);
          }}
          labelledBy="account-settings-title"
          maxWidthClass="max-w-md"
        >
          {auth && (
            <div className="overflow-y-auto flex-1">
              <div className="p-4 sm:p-5 sscasn-hero-bg text-white flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#1D70B8] flex items-center justify-center shadow-xs">
                    <Settings className="w-4 h-4" />
                  </div>
                  <div>
                    <h1 id="account-settings-title" className="font-extrabold text-sm text-white">
                      Pengaturan Akun
                    </h1>
                    <p className="text-[10px] text-sky-100 font-medium">
                      Nama Panggilan & PIN Keamanan
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowSettingsModal(false);
                    setSettingsNotice(null);
                  }}
                  aria-label="Tutup Pengaturan Akun"
                  className="bg-white hover:bg-slate-100 text-[#0F2942] w-9 h-9 rounded-xl flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {settingsNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`mx-4 mt-3 p-3 rounded-xl text-xs flex items-center space-x-2 ${
                    settingsNotice.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {settingsNotice.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span className="font-semibold">{settingsNotice.text}</span>
                </div>
              )}

              <div className="p-3 bg-[#F4F7FA] border-b border-slate-200">
                <div className="grid grid-cols-2 gap-1.5 bg-slate-200/70 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsTab('NICKNAME');
                      setSettingsNotice(null);
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                      settingsTab === 'NICKNAME'
                        ? 'bg-white text-[#1D70B8] shadow-xs'
                        : 'text-slate-600 hover:text-[#0F2942]'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Nama Badge HP</span>
                  </button>
                  {auth.nim && (
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsTab('PIN');
                        setSettingsNotice(null);
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                        settingsTab === 'PIN'
                          ? 'bg-white text-[#1D70B8] shadow-xs'
                          : 'text-slate-600 hover:text-[#0F2942]'
                      }`}
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Ganti PIN</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="p-5 bg-white">
                {settingsTab === 'NICKNAME' ? (
                  <form onSubmit={handleSaveNickname} className="space-y-4">
                    <div>
                      <span className="block text-[11px] font-bold text-slate-600 mb-1">
                        Nama Lengkap (Tetap Digunakan di Profil & Sidebar):
                      </span>
                      <p className="text-xs font-bold text-[#0F2942] bg-[#F4F7FA] p-2.5 rounded-xl border border-slate-200">
                        {auth.name}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#EBF5FF] text-[#0B3B66] border border-[#D0E4F7] text-[11px] leading-relaxed">
                      <strong>Catatan:</strong> Pilihan nama di bawah hanya tampil pada <strong>badge Navbar HP</strong> agar hemat ruang. Di dalam <strong>sidebar menu</strong> dan <strong>desktop</strong> tetap nama lengkap resmi Anda.
                    </div>

                    <div>
                      <span className="block text-[11px] font-bold text-slate-600 mb-1.5">
                        Pilih Kata Nama untuk Badge Navbar HP:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {(auth.name || '')
                          .split(' ')
                          .filter(Boolean)
                          .map((word, idx) => {
                            const isSelected =
                              nicknameInput.trim().toLowerCase() === word.trim().toLowerCase();
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setNicknameInput(word)}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                                  isSelected
                                    ? 'bg-[#1D70B8] text-white shadow-xs'
                                    : 'bg-[#F4F7FA] text-slate-700 border border-slate-200 hover:border-[#1D70B8]'
                                }`}
                              >
                                {word}
                              </button>
                            );
                          })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="custom-nickname-input" className="block text-[11px] font-bold text-slate-600 mb-1">
                        Atau Ketik Nama Panggilan Kustom:
                      </label>
                      <input
                        id="custom-nickname-input"
                        type="text"
                        maxLength={15}
                        value={nicknameInput}
                        onChange={(e) => setNicknameInput(e.target.value.replace(/\s+/g, ' '))}
                        placeholder="Contoh: Rizky"
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-[#1D70B8] font-bold text-[#0F2942]"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">
                        Maksimal 15 karakter huruf/angka.
                      </p>
                    </div>

                    <div className="p-3 rounded-2xl bg-[#F4F7FA] border border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-600">
                        Pratinjau Badge Navbar:
                      </span>
                      <span className="bg-[#EBF5FF] text-[#1D70B8] border border-[#D0E4F7] text-xs font-bold px-3 py-1 rounded-full">
                        {nicknameInput.trim() || 'Nama'}
                      </span>
                    </div>

                    <div className="pt-2 flex items-center justify-end space-x-2.5">
                      <button
                        type="button"
                        onClick={() => setShowSettingsModal(false)}
                        className="btn-sscasn-secondary px-4 py-2 rounded-full text-xs font-bold"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="btn-sscasn-primary px-5 py-2 rounded-full text-xs font-bold"
                      >
                        Simpan Nama
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleSavePin} className="space-y-3.5">
                    <p className="text-xs text-slate-600">
                      Atur PIN keamanan 6 digit angka untuk akun mahasiswa Anda.
                    </p>

                    <div>
                      <label htmlFor="old-pin-input" className="block text-[11px] font-bold text-slate-600 mb-1">
                        PIN Lama (Jika Pernah Dibuat):
                      </label>
                      <input
                        id="old-pin-input"
                        type="password"
                        maxLength={6}
                        value={oldPinInput}
                        onChange={(e) => setOldPinInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="PIN 6 digit lama"
                        autoComplete="current-password"
                        className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300 focus:border-[#1D70B8]"
                      />
                    </div>

                    <div>
                      <label htmlFor="new-pin-input" className="block text-[11px] font-bold text-slate-600 mb-1">
                        PIN Baru (6 Digit Angka):
                      </label>
                      <input
                        id="new-pin-input"
                        type="password"
                        required
                        maxLength={6}
                        value={newPinInput}
                        onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="6 angka baru (contoh: 123456)"
                        autoComplete="new-password"
                        className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300 focus:border-[#1D70B8]"
                      />
                    </div>

                    <div>
                      <label htmlFor="confirm-pin-input" className="block text-[11px] font-bold text-slate-600 mb-1">
                        Konfirmasi PIN Baru:
                      </label>
                      <input
                        id="confirm-pin-input"
                        type="password"
                        required
                        maxLength={6}
                        value={confirmPinInput}
                        onChange={(e) => setConfirmPinInput(e.target.value.replace(/\D/g, ''))}
                        placeholder="Ketik ulang 6 angka baru"
                        autoComplete="new-password"
                        className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300 focus:border-[#1D70B8]"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-end space-x-2.5">
                      <button
                        type="button"
                        onClick={() => setShowSettingsModal(false)}
                        className="btn-sscasn-secondary px-4 py-2 rounded-full text-xs font-bold"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="btn-sscasn-primary px-5 py-2 rounded-full text-xs font-bold"
                      >
                        Simpan PIN
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </ModalDialog>
      </nav>
    </header>
  );
}
