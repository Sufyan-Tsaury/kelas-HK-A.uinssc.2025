'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { appStore } from '@/lib/store';
import { AuthSession, Course, Student } from '@/lib/types';
import ModalDialog from '@/components/common/ModalDialog';
import NotificationCenter from '@/components/common/NotificationCenter';
import {
  CalendarDays,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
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
  GraduationCap,
  Compass,
  Users,
} from 'lucide-react';

type NavItem =
  | { id: string; label: string; kind: 'section' }
  | { id: string; label: string; kind: 'route'; href: string };

const NAV_ITEMS: NavItem[] = [
  { id: 'beranda', label: 'Beranda', kind: 'section' },
  { id: 'jadwal', label: 'Jadwal', kind: 'section' },
  { id: 'bank-materi', label: 'Bank Materi', kind: 'route', href: '/bank-materi' },
  { id: 'pengumuman', label: 'Pengumuman', kind: 'route', href: '/pengumuman' },
  { id: 'struktur', label: 'Struktur', kind: 'route', href: '/struktur-kelas' },
  { id: 'ruang-3d', label: 'Ruang 3D', kind: 'route', href: '/' },
];

type NavVisualPhase = 'TOP_TRANSPARENT' | 'HERO_BLUR' | 'SOLID_WHITE';

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [auth, setAuth] = useState<AuthSession | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [activeSemester, setActiveSemester] = useState<number>(3);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hasPjRole, setHasPjRole] = useState(false);
  const [navPhase, setNavPhase] = useState<NavVisualPhase>('TOP_TRANSPARENT');

  const navRef = useRef<HTMLElement | null>(null);
  const lastPhaseRef = useRef<NavVisualPhase>('TOP_TRANSPARENT');

  const [activeSection, setActiveSection] = useState<string>('beranda');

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

  const isPortalHome = pathname === '/portal';

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isPortalHome) {
      setActiveSection('');
    } else if (!activeSection) {
      setActiveSection('beranda');
    }
  }, [isPortalHome, pathname]);

  // Transisi latar belakang Top Navbar saja (IntersectionObserver + scroll fallback)
  useEffect(() => {
    let ticking = false;

    const evaluateNavbarPhase = () => {
      ticking = false;

      if (!isPortalHome) {
        if (lastPhaseRef.current !== 'SOLID_WHITE') {
          lastPhaseRef.current = 'SOLID_WHITE';
          setNavPhase('SOLID_WHITE');
        }
        return;
      }

      const heroEl = document.getElementById('hero-section');
      const navHeight = navRef.current?.offsetHeight || 72;
      const scrollY =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;

      let nextPhase: NavVisualPhase = 'TOP_TRANSPARENT';
      if (heroEl) {
        const heroBottom = heroEl.getBoundingClientRect().bottom;
        if (heroBottom <= navHeight + 4) {
          nextPhase = 'SOLID_WHITE';
        } else if (scrollY > 20) {
          nextPhase = 'HERO_BLUR';
        }
      } else if (scrollY > 20) {
        nextPhase = 'SOLID_WHITE';
      }

      if (nextPhase !== lastPhaseRef.current) {
        lastPhaseRef.current = nextPhase;
        setNavPhase(nextPhase);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(evaluateNavbarPhase);
        ticking = true;
      }
    };

    evaluateNavbarPhase();
    const initTimer = setTimeout(evaluateNavbarPhase, 120);

    let observer: IntersectionObserver | null = null;
    if (isPortalHome && typeof IntersectionObserver !== 'undefined') {
      const heroEl = document.getElementById('hero-section');
      if (heroEl) {
        observer = new IntersectionObserver(
          () => evaluateNavbarPhase(),
          { rootMargin: '-76px 0px 0px 0px', threshold: [0, 0.05, 0.5, 1] }
        );
        observer.observe(heroEl);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      clearTimeout(initTimer);
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [isPortalHome, pathname]);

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
    setActiveSection(sectionId);

    if (!isPortalHome) {
      router.push(sectionId === 'beranda' ? '/portal' : `/portal#${sectionId}`);
      return;
    }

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
    router.replace('/portal');
  };

  // Sembunyikan Navbar pada Landing Page 3D (/), halaman Login, dan halaman Admin
  if (pathname === '/' || pathname?.startsWith('/admin') || pathname?.startsWith('/login')) {
    return null;
  }

  const isHeroTheme = isPortalHome && navPhase !== 'SOLID_WHITE';

  const navContainerClass =
    navPhase === 'TOP_TRANSPARENT' && isPortalHome
      ? 'bg-transparent border-b border-transparent'
      : navPhase === 'HERO_BLUR' && isPortalHome
      ? 'bg-[#2B1609]/85 backdrop-blur-md border-b border-white/15 shadow-[0_8px_24px_rgba(30,16,8,0.22)]'
      : 'bg-white/95 backdrop-blur-md border-b border-[#E8DDD1] shadow-[0_9px_27px_rgba(44,26,14,0.05)]';

  const portalButtonClass = `inline-flex items-center justify-center space-x-1.5 px-5 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 ${
    isHeroTheme
      ? 'bg-white text-[#9A5B13] hover:bg-amber-50 shadow-[0_4px_14px_rgba(0,0,0,0.14)]'
      : 'bg-[#9A5B13] text-white hover:bg-[#7A460C] shadow-[0_4px_14px_rgba(154,91,19,0.28)]'
  }`;

  const iconActionClass = `w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
    isHeroTheme
      ? 'border-white/25 text-white hover:bg-white/10'
      : 'border-[#E5D5C3] text-stone-600 hover:text-[#9A5B13] hover:border-[#9A5B13]/40 hover:bg-[#FDF3E6]'
  }`;

  const getActiveBottomIndex = () => {
    if (pathname?.startsWith('/pengumuman')) return 3;
    if (pathname?.startsWith('/bank-materi') || pathname?.startsWith('/mata-kuliah')) return 2;
    if (pathname?.startsWith('/pj') || pathname?.startsWith('/admin') || pathname?.startsWith('/mahasiswa')) {
      return 4;
    }
    if (isPortalHome) {
      if (activeSection === 'jadwal' || activeSection === 'jadwal-seminggu') return 1;
      if (activeSection === 'matakuliah') return 2;
      return 0;
    }
    return 0;
  };

  const activeBottomIndex = getActiveBottomIndex();

  const bottomNavItems = [
    {
      key: 'beranda',
      label: 'Beranda',
      icon: Home,
      onClick: () => scrollToSection('beranda'),
    },
    {
      key: 'jadwal',
      label: 'Jadwal',
      icon: CalendarDays,
      onClick: () => scrollToSection('jadwal-seminggu'),
    },
    {
      key: 'materi',
      label: 'Materi',
      icon: BookOpen,
      onClick: () => {
        setIsMobileMenuOpen(false);
        router.push('/bank-materi');
      },
    },
    {
      key: 'pengumuman',
      label: 'Info',
      icon: Bell,
      onClick: () => {
        setIsMobileMenuOpen(false);
        router.push('/pengumuman');
      },
    },
    {
      key: 'akun',
      label: auth
        ? auth.role === 'ADMIN'
          ? 'Admin'
          : hasPjRole
          ? 'Portal PJ'
          : 'Profil'
        : 'Masuk',
      icon: auth
        ? auth.role === 'ADMIN'
          ? ShieldCheck
          : hasPjRole
          ? Sparkles
          : User
        : LogIn,
      onClick: () => {
        if (!auth) {
          router.push('/login');
        } else if (auth.role === 'ADMIN') {
          router.push('/admin');
        } else if (hasPjRole) {
          router.push('/pj');
        } else {
          setShowSettingsModal(true);
        }
      },
    },
  ];

  return (
    <header ref={navRef} className="sticky top-0 z-40 no-print">
      <nav
        className={`transition-colors duration-200 ${navContainerClass}`}
        aria-label="Utama"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[76px] gap-4">
            {/* Kiri: Brand Logo & Title */}
            <button
              type="button"
              onClick={() => scrollToSection('beranda')}
              className="flex items-center space-x-3 group flex-shrink-0 text-left whitespace-nowrap"
            >
              <img
                src="/logo.png"
                alt="Logo HK A 2025"
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain group-hover:scale-105 transition-transform flex-shrink-0"
              />
              <div>
                <span
                  className={`font-display block font-bold text-base sm:text-[18px] tracking-tight leading-none transition-colors ${
                    isHeroTheme
                      ? 'text-white group-hover:text-amber-200'
                      : 'text-[#2C1A0E] group-hover:text-[#9A5B13]'
                  }`}
                >
                  HK A 2025
                </span>
                <p
                  className={`text-[10px] sm:text-[11px] uppercase tracking-[0.08em] font-semibold mt-1 line-clamp-1 transition-colors ${
                    isHeroTheme ? 'text-amber-200/85' : 'text-stone-400'
                  }`}
                >
                  Fakultas Syariah • UIN SSC
                </p>
              </div>
            </button>

            {/* Tengah: Menu Navigasi Desktop */}
            <div className="hidden lg:flex items-center space-x-5 xl:space-x-7">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.kind === 'section'
                    ? isPortalHome && activeSection === item.id
                    : item.href === '/'
                    ? pathname === '/'
                    : Boolean(pathname?.startsWith(item.href));

                const itemClass = `relative py-1.5 text-[13.5px] whitespace-nowrap transition-colors ${
                  isHeroTheme
                    ? isActive
                      ? 'text-white font-bold'
                      : 'text-amber-100/85 hover:text-white font-medium'
                    : isActive
                    ? 'text-[#2C1A0E] font-bold'
                    : 'text-stone-500 hover:text-[#2C1A0E] font-medium'
                }`;

                if (item.kind === 'route') {
                  return (
                    <Link key={item.id} href={item.href} className={itemClass}>
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          className={`absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full ${
                            isHeroTheme ? 'bg-[#F3CE84]' : 'bg-[#9A5B13]'
                          }`}
                        />
                      )}
                    </Link>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={itemClass}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className={`absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full ${
                          isHeroTheme ? 'bg-[#F3CE84]' : 'bg-[#9A5B13]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Kanan: Semester + Tombol Portal Sinkron + Akun */}
            <div className="hidden md:flex items-center space-x-3.5 flex-shrink-0">
              <div
                className={`hidden 2xl:flex items-center space-x-2.5 pr-3.5 border-r whitespace-nowrap ${
                  isHeroTheme ? 'border-white/20' : 'border-[#E8DDD1]'
                }`}
              >
                <GraduationCap
                  className={`w-4 h-4 shrink-0 ${
                    isHeroTheme ? 'text-amber-200' : 'text-[#9A5B13]'
                  }`}
                />
                <div className="leading-tight">
                  <span
                    className={`block text-[10px] uppercase tracking-[0.06em] font-semibold ${
                      isHeroTheme ? 'text-amber-200/80' : 'text-stone-400'
                    }`}
                  >
                    Tahun Akademik
                  </span>
                  <span
                    className={`block text-xs font-bold ${
                      isHeroTheme ? 'text-white' : 'text-[#2C1A0E]'
                    }`}
                  >
                    Semester {activeSemester} ({activeSemester % 2 === 1 ? 'Ganjil' : 'Genap'})
                  </span>
                </div>
              </div>

              <NotificationCenter isHeroTheme={isHeroTheme} />

              {auth ? (
                <div className="flex items-center space-x-2.5 whitespace-nowrap">
                  {auth.role === 'ADMIN' && (
                    <Link href="/admin" className={portalButtonClass}>
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>Portal Admin</span>
                    </Link>
                  )}

                  {auth.role !== 'ADMIN' && hasPjRole && (
                    <Link href="/pj" className={portalButtonClass}>
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span>Portal PJ</span>
                    </Link>
                  )}

                  <div
                    className={`flex items-center space-x-2 ${
                      auth.role === 'ADMIN' || hasPjRole
                        ? `pl-2.5 border-l ${isHeroTheme ? 'border-white/20' : 'border-[#E8DDD1]'}`
                        : ''
                    }`}
                  >
                    <div className="text-right mr-1">
                      <div
                        className={`text-xs font-bold leading-tight max-w-[130px] truncate ${
                          isHeroTheme ? 'text-white' : 'text-[#2C1A0E]'
                        }`}
                        title={auth.name}
                      >
                        {displayedNickname || auth.name}
                      </div>
                      <div
                        className={`text-[10px] font-sans tabular-nums leading-none mt-0.5 ${
                          isHeroTheme ? 'text-amber-200/80' : 'text-stone-400'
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
                      className={iconActionClass}
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      title="Keluar / Logout"
                      aria-label="Keluar dari akun"
                      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                        isHeroTheme
                          ? 'border-white/25 text-white hover:bg-rose-500/25 hover:border-rose-300'
                          : 'border-[#E5D5C3] text-stone-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50'
                      }`}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <Link href="/login" className={portalButtonClass}>
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span>Masuk Portal</span>
                </Link>
              )}
            </div>

            {/* Mobile Topbar Right */}
            <div className="flex lg:hidden items-center space-x-2">
              <div className="md:hidden">
                <NotificationCenter isHeroTheme={isHeroTheme} />
              </div>
              {auth && (
                <button
                  type="button"
                  onClick={() => setShowSettingsModal(true)}
                  title="Atur Nama Panggilan"
                  className={`md:hidden text-xs font-bold px-2.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                    isHeroTheme
                      ? 'text-white hover:bg-white/10'
                      : 'text-[#9A5B13] hover:bg-[#FDF3E6]'
                  }`}
                >
                  {displayedNickname || (auth.name || 'User').split(' ')[0]}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className={iconActionClass}
                aria-label="Buka Menu Navigasi"
                title="Buka Menu"
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* DOCKED CURVED BOTTOM NAVIGATION BAR */}
        {mounted && !pathname?.startsWith('/login') && createPortal(
          <nav
            aria-label="Navigasi Bawah Mobile"
            className="md:hidden fixed bottom-0 inset-x-0 z-40 w-full no-print transform-gpu bg-white/95 backdrop-blur-md border-t border-[#E8DDD1] rounded-t-[24px] rounded-b-none shadow-[0_-6px_24px_rgba(44,26,14,0.08)] pb-[env(safe-area-inset-bottom)]"
          >
            <div className="relative w-full max-w-lg mx-auto h-[66px]">
              {/* Indikator Lingkaran Coklat Aktif */}
              <div
                className="absolute top-0 bottom-0 w-1/5 transition-transform duration-300 ease-out pointer-events-none flex justify-center"
                style={{ transform: `translateX(${activeBottomIndex * 100}%)` }}
              >
                <div className="relative -top-5 w-16 h-16 rounded-full bg-white shadow-[0_-6px_14px_rgba(44,26,14,0.06)] flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#B87324] to-[#7A460C] shadow-[0_6px_14px_rgba(154,91,19,0.38)] flex items-center justify-center text-white">
                    {React.createElement(bottomNavItems[activeBottomIndex].icon, {
                      className: 'w-5 h-5 stroke-[2.2]',
                    })}
                  </div>
                </div>
              </div>

              {/* 5 Tombol Menu Bawah */}
              <div className="relative z-10 grid grid-cols-5 h-full">
                {bottomNavItems.map((item, idx) => {
                  const IconComp = item.icon;
                  const isActive = idx === activeBottomIndex;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={item.onClick}
                      className="flex flex-col items-center justify-end pb-2.5 focus:outline-none select-none"
                    >
                      <div
                        className={`mb-1 transition-all duration-200 ${
                          isActive
                            ? 'opacity-0 -translate-y-3 scale-75'
                            : 'opacity-100 translate-y-0 scale-100 text-stone-400'
                        }`}
                      >
                        <IconComp className="w-5 h-5 stroke-[1.9]" />
                      </div>

                      <span
                        className={`text-[10px] tracking-tight transition-colors ${
                          isActive
                            ? 'font-extrabold text-[#2C1A0E]'
                            : 'font-medium text-stone-400'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>,
          document.body
        )}

        {/* Mobile / Tablet Side Drawer */}
        {mounted && isMobileMenuOpen && createPortal(
          <div className="fixed inset-0 z-[99999] lg:hidden flex justify-end">
            <div
              className="fixed inset-0 bg-[#2C1A0E]/50 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            <div
              data-lenis-prevent
              className="relative z-10 w-72 sm:w-80 max-w-[84vw] h-full bg-[#FAF7F3] shadow-2xl rounded-l-[24px] p-5 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200 border-l border-[#E8DDD1]"
            >
              <div>
                <div className="flex items-center justify-between pb-3.5 border-b border-[#E8DDD1]">
                  <div className="flex items-center space-x-2.5">
                    <img src="/logo.png" alt="Logo HK A" className="w-9 h-9 object-contain flex-shrink-0" />
                    <div>
                      <h3 className="font-display font-bold text-[#2C1A0E] text-sm">HK A 2025</h3>
                      <p className="text-[10px] text-stone-500 font-medium">
                        Semester {activeSemester} ({activeSemester % 2 === 1 ? 'Ganjil' : 'Genap'})
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    aria-label="Tutup Menu Navigasi"
                    className="w-9 h-9 flex items-center justify-center rounded-full border border-[#E5D5C3] bg-white text-stone-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {auth && (
                  <div className="my-3.5 p-3.5 rounded-[20px] bg-gradient-to-r from-[#2B1609] to-[#9A5B13] text-white flex items-center justify-between shadow-sm">
                    <div className="flex items-center space-x-2.5 overflow-hidden">
                      <div className="w-9 h-9 rounded-full bg-white text-[#9A5B13] font-extrabold text-xs flex items-center justify-center shrink-0">
                        {auth.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-white truncate" title={auth.name}>
                          {auth.name}
                        </p>
                        <p className="text-[10px] text-amber-100 font-sans tabular-nums">
                          {auth.nim ? `NIM: ${auth.nim}` : 'SUPERADMIN'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-amber-100 shrink-0">
                      {auth.role === 'ADMIN' ? 'Admin' : hasPjRole ? 'PJ' : 'Mhs'}
                    </span>
                  </div>
                )}

                <div className="flex flex-col space-y-1.5 mt-2">
                  {NAV_ITEMS.map((item) => {
                    const isActive =
                      item.kind === 'section'
                        ? isPortalHome && activeSection === item.id
                        : item.href === '/'
                        ? pathname === '/'
                        : Boolean(pathname?.startsWith(item.href));

                    const IconComp =
                      item.id === 'beranda'
                        ? Home
                        : item.id === 'jadwal' || item.id === 'jadwal-seminggu'
                        ? CalendarDays
                        : item.id === 'matakuliah' || item.id === 'bank-materi'
                        ? BookOpen
                        : item.id === 'pengumuman'
                        ? Bell
                        : item.id === 'struktur'
                        ? Users
                        : Compass;

                    const rowClass = `flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs font-semibold transition-all text-left ${
                      isActive
                        ? 'bg-white text-[#9A5B13] font-bold shadow-[0_4px_12px_rgba(44,26,14,0.05)] border border-[#E8DDD1]'
                        : 'text-stone-700 hover:bg-white'
                    }`;

                    if (item.kind === 'route') {
                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={rowClass}
                        >
                          <div className="flex items-center space-x-3">
                            <IconComp className="w-4 h-4 text-[#9A5B13]" />
                            <span>{item.label}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-stone-400" />
                        </Link>
                      );
                    }

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => scrollToSection(item.id)}
                        className={rowClass}
                      >
                        <div className="flex items-center space-x-3">
                          <IconComp className="w-4 h-4 text-[#9A5B13]" />
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-stone-400" />
                      </button>
                    );
                  })}

                  <div className="my-2 border-t border-[#E8DDD1]" />

                  {hasPjRole && (
                    <Link
                      href="/pj"
                      replace
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                        pathname === '/pj'
                          ? 'bg-white text-[#9A5B13] font-bold border border-[#E8DDD1]'
                          : 'text-stone-700 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Sparkles className="w-4 h-4 text-[#9A5B13]" />
                        <span>Portal PJ Presensi</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    </Link>
                  )}

                  {auth && auth.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      replace
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs font-semibold text-[#2C1A0E] hover:bg-white"
                    >
                      <div className="flex items-center space-x-3">
                        <ShieldCheck className="w-4 h-4 text-[#9A5B13]" />
                        <span>Portal Admin</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    </Link>
                  )}

                  {auth && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setShowSettingsModal(true);
                      }}
                      className="flex items-center justify-between w-full px-4 py-2.5 rounded-2xl text-xs font-semibold text-[#2C1A0E] hover:bg-white text-left transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <Settings className="w-4 h-4 text-[#9A5B13]" />
                        <div>
                          <p className="font-bold text-[#2C1A0E]">Pengaturan Akun</p>
                          <p className="text-[10px] text-stone-500 font-normal">Ganti PIN & Nama Panggilan</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    </button>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E8DDD1] pb-20">
                {auth ? (
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-full bg-rose-50 hover:bg-rose-100 text-[#E11D48] text-xs font-bold transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar dari Akun</span>
                  </button>
                ) : (
                  <Link
                    href="/login"
                    replace
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center space-x-2 w-full py-3 rounded-full bg-[#9A5B13] hover:bg-[#7A460C] text-white text-xs font-bold transition-colors"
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

        {/* POP-UP MODAL PENGATURAN AKUN */}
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
            <div data-lenis-prevent className="overflow-y-auto flex-1 rounded-[20px]">
              <div className="p-4 sm:p-5 sscasn-hero-bg text-white flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-full bg-white text-[#9A5B13] flex items-center justify-center">
                    <Settings className="w-4 h-4" />
                  </div>
                  <div>
                    <h1 id="account-settings-title" className="font-display font-bold text-base text-white">
                      Pengaturan Akun
                    </h1>
                    <p className="text-[10px] text-amber-100 font-medium">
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
                  className="bg-white hover:bg-[#FAF5EE] text-[#2C1A0E] w-9 h-9 rounded-full flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {settingsNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`mx-4 mt-3 p-3 rounded-2xl text-xs flex items-center space-x-2 ${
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

              <div className="p-3 bg-[#FAF7F3] border-b border-[#E8DDD1]">
                <div className="grid grid-cols-2 gap-1.5 bg-[#EDE3D6] p-1 rounded-full">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsTab('NICKNAME');
                      setSettingsNotice(null);
                    }}
                    className={`py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                      settingsTab === 'NICKNAME'
                        ? 'bg-white text-[#9A5B13] shadow-xs'
                        : 'text-stone-600 hover:text-[#2C1A0E]'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Nama Panggilan</span>
                  </button>
                  {auth.nim && (
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsTab('PIN');
                        setSettingsNotice(null);
                      }}
                      className={`py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                        settingsTab === 'PIN'
                          ? 'bg-white text-[#9A5B13] shadow-xs'
                          : 'text-stone-600 hover:text-[#2C1A0E]'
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
                      <span className="block text-[11px] font-bold text-stone-600 mb-1">
                        Nama Lengkap:
                      </span>
                      <p className="text-xs font-bold text-[#2C1A0E] bg-[#FAF7F3] p-3 rounded-2xl border border-[#E8DDD1]">
                        {auth.name}
                      </p>
                    </div>

                    <div>
                      <span className="block text-[11px] font-bold text-stone-600 mb-1.5">
                        Pilih Kata Nama:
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
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                                  isSelected
                                    ? 'bg-[#9A5B13] text-white'
                                    : 'bg-[#FAF7F3] text-stone-700 border border-[#E8DDD1] hover:border-[#9A5B13]'
                                }`}
                              >
                                {word}
                              </button>
                            );
                          })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="custom-nickname-input" className="block text-[11px] font-bold text-stone-600 mb-1">
                        Atau Ketik Nama Panggilan Kustom:
                      </label>
                      <input
                        id="custom-nickname-input"
                        type="text"
                        maxLength={15}
                        value={nicknameInput}
                        onChange={(e) => setNicknameInput(e.target.value.replace(/\s+/g, ' '))}
                        placeholder="Contoh: Rizky"
                        className="w-full px-3.5 py-2.5 text-xs rounded-2xl border border-[#DFCBB5] focus:border-[#9A5B13] font-bold text-[#2C1A0E]"
                      />
                      <p className="text-[10px] text-stone-400 mt-1">
                        Maksimal 15 karakter huruf/angka.
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-end space-x-2.5">
                      <button
                        type="button"
                        onClick={() => setShowSettingsModal(false)}
                        className="px-4 py-2 rounded-full border border-[#E5D5C3] text-xs font-bold text-[#2C1A0E]"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-full bg-[#9A5B13] hover:bg-[#7A460C] text-white text-xs font-bold"
                      >
                        Simpan Nama
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleSavePin} className="space-y-3.5">
                    <p className="text-xs text-stone-600">
                      Atur PIN keamanan 6 digit angka untuk akun mahasiswa Anda.
                    </p>

                    <div>
                      <label htmlFor="old-pin-input" className="block text-[11px] font-bold text-stone-600 mb-1">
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
                        className="w-full px-3.5 py-2.5 text-xs font-sans tabular-nums rounded-2xl border border-[#DFCBB5] focus:border-[#9A5B13]"
                      />
                    </div>

                    <div>
                      <label htmlFor="new-pin-input" className="block text-[11px] font-bold text-stone-600 mb-1">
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
                        className="w-full px-3.5 py-2.5 text-xs font-sans tabular-nums rounded-2xl border border-[#DFCBB5] focus:border-[#9A5B13]"
                      />
                    </div>

                    <div>
                      <label htmlFor="confirm-pin-input" className="block text-[11px] font-bold text-stone-600 mb-1">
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
                        className="w-full px-3.5 py-2.5 text-xs font-sans tabular-nums rounded-2xl border border-[#DFCBB5] focus:border-[#9A5B13]"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-end space-x-2.5">
                      <button
                        type="button"
                        onClick={() => setShowSettingsModal(false)}
                        className="px-4 py-2 rounded-full border border-[#E5D5C3] text-xs font-bold text-[#2C1A0E]"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-full bg-[#9A5B13] hover:bg-[#7A460C] text-white text-xs font-bold"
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
