'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Clock,
  LogIn,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { appStore } from '@/lib/store';
import { Student } from '@/lib/types';
import PinSetupModal from '@/components/auth/PinSetupModal';

const RATE_LIMIT_KEY = 'hka_login_rate_limit_v1';

interface LoginRateLimitState {
  failedAttempts: number;
  lockUntil: number; // epoch ms
}

function getLockDurationMinutes(attempts: number): number {
  if (attempts < 3) return 0;
  // Salah ke-3 = 2 menit, ke-4 = 4 menit, ke-5 = 8 menit, ..., maks 64 menit
  return Math.min(64, Math.pow(2, attempts - 2));
}

function readRateLimit(): LoginRateLimitState {
  if (typeof window === 'undefined') return { failedAttempts: 0, lockUntil: 0 };
  try {
    const raw = window.localStorage.getItem(RATE_LIMIT_KEY);
    if (!raw) return { failedAttempts: 0, lockUntil: 0 };
    const parsed = JSON.parse(raw);
    return {
      failedAttempts: Number(parsed?.failedAttempts) || 0,
      lockUntil: Number(parsed?.lockUntil) || 0,
    };
  } catch {
    return { failedAttempts: 0, lockUntil: 0 };
  }
}

function saveRateLimit(state: LoginRateLimitState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function clearRateLimit() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RATE_LIMIT_KEY);
  } catch {
    // ignore
  }
}

function formatCountdown(remainingSeconds: number): string {
  const safe = Math.max(0, Math.ceil(remainingSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const redirectUrl =
    redirectParam && redirectParam.startsWith('/') ? redirectParam : '/portal';
  const isFromKuliahOnline = Boolean(
    redirectParam && redirectParam.includes('kuliah-online')
  );

  // 1 Form Cerdas: NIM (Mahasiswa/PJ) atau Username (Admin) + Password/PIN
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // First-time student PIN setup modal
  const [pendingStudent, setPendingStudent] = useState<Student | null>(null);

  // Rate limit state
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [lockUntil, setLockUntil] = useState<number>(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  // Load persisted rate limit on mount
  useEffect(() => {
    const stored = readRateLimit();
    setFailedAttempts(stored.failedAttempts);
    setLockUntil(stored.lockUntil);
    if (stored.lockUntil > Date.now()) {
      setRemainingSeconds(Math.ceil((stored.lockUntil - Date.now()) / 1000));
    }
  }, []);

  // Live 1-second countdown ticker while locked
  useEffect(() => {
    if (lockUntil <= Date.now()) {
      setRemainingSeconds(0);
      return;
    }

    const updateTick = () => {
      const diffMs = lockUntil - Date.now();
      if (diffMs <= 0) {
        setRemainingSeconds(0);
        setLockUntil(0);
      } else {
        setRemainingSeconds(Math.ceil(diffMs / 1000));
      }
    };

    updateTick();
    const interval = setInterval(updateTick, 1000);
    return () => clearInterval(interval);
  }, [lockUntil]);

  const isLocked = remainingSeconds > 0;

  const recordFailedAttempt = (baseMessage: string) => {
    const nextAttempts = failedAttempts + 1;
    const lockMinutes = getLockDurationMinutes(nextAttempts);
    const nextLockUntil =
      lockMinutes > 0 ? Date.now() + lockMinutes * 60 * 1000 : 0;

    setFailedAttempts(nextAttempts);
    setLockUntil(nextLockUntil);
    saveRateLimit({
      failedAttempts: nextAttempts,
      lockUntil: nextLockUntil,
    });

    if (lockMinutes > 0) {
      setRemainingSeconds(lockMinutes * 60);
      setErrorMsg(
        `${baseMessage} Percobaan gagal ke-${nextAttempts}: login dikunci selama ${lockMinutes} menit.`
      );
    } else {
      const remainingBeforeLock = 3 - nextAttempts;
      setErrorMsg(
        `${baseMessage} (Sisa ${remainingBeforeLock} percobaan sebelum dikunci 2 menit.)`
      );
    }
  };

  const resetRateLimitState = () => {
    setFailedAttempts(0);
    setLockUntil(0);
    setRemainingSeconds(0);
    clearRateLimit();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (lockUntil > Date.now()) {
      setRemainingSeconds(Math.ceil((lockUntil - Date.now()) / 1000));
      return;
    }

    const cleanId = identifier.trim();
    const cleanPass = password.trim();

    if (!cleanId) {
      setErrorMsg('Silakan masukkan NIM atau username Anda.');
      return;
    }

    // 1. Jalur Administrator (Username: admin / administrator)
    const lowerId = cleanId.toLowerCase();
    if (lowerId === 'admin' || lowerId === 'administrator') {
      const validAdminPin = (appStore.getAdminPin() || '').trim();
      if (validAdminPin.length > 0 && cleanPass === validAdminPin) {
        resetRateLimitState();
        appStore.setAuth({
          role: 'ADMIN',
          name: 'Administrator Kelas HK A',
          isLoggedIn: true,
        });
        router.replace(redirectUrl);
      } else {
        recordFailedAttempt('Username atau password tidak sesuai.');
      }
      return;
    }

    // 2. Jalur Mahasiswa & PJ (Whitelist NIM)
    const student = appStore.findStudentByNim(cleanId);
    if (!student) {
      recordFailedAttempt('NIM tidak terdaftar dalam daftar resmi Kelas HK A 2025.');
      return;
    }

    // Cek login perdana mahasiswa (belum pernah membuat PIN)
    if (!student.isPinSet || !student.pin) {
      setPendingStudent(student);
      return;
    }

    // Verifikasi PIN Mahasiswa
    if (student.pin !== cleanPass) {
      recordFailedAttempt('PIN keamanan yang Anda masukkan salah.');
      return;
    }

    // Berhasil login Mahasiswa / PJ
    resetRateLimitState();
    const courses = appStore.getCourses();
    const cleanStudentNim = (student.nim || '').trim();
    const assignedCourses = (courses || [])
      .filter(
        (c) =>
          Array.isArray(c?.pjNims) &&
          c.pjNims.some((pNim) => (pNim || '').trim() === cleanStudentNim)
      )
      .map((c) => c.id);

    appStore.setAuth({
      role: assignedCourses.length > 0 ? 'PJ' : 'MAHASISWA',
      nim: student.nim,
      name: student.name || 'Mahasiswa HK A',
      assignedCourseIds: assignedCourses,
      isLoggedIn: true,
    });

    router.replace(redirectUrl);
  };

  const handlePinCreated = (newPin: string) => {
    if (!pendingStudent) return;
    resetRateLimitState();
    appStore.setStudentPin(pendingStudent.nim, newPin);

    const courses = appStore.getCourses();
    const cleanPendingNim = (pendingStudent.nim || '').trim();
    const assignedCourses = (courses || [])
      .filter(
        (c) =>
          Array.isArray(c?.pjNims) &&
          c.pjNims.some((pNim) => (pNim || '').trim() === cleanPendingNim)
      )
      .map((c) => c.id);

    appStore.setAuth({
      role: assignedCourses.length > 0 ? 'PJ' : 'MAHASISWA',
      nim: pendingStudent.nim,
      name: pendingStudent.name || 'Mahasiswa HK A',
      assignedCourseIds: assignedCourses,
      isLoggedIn: true,
    });

    setPendingStudent(null);
    router.replace(redirectUrl);
  };

  return (
    <div className="relative min-h-[100dvh] w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-[#160B05]">
      {/* Latar Ruang Hukum Gelap + Overlay Coklat Mahoni */}
      <div className="fixed inset-0 pointer-events-none" aria-hidden="true">
        <img
          src="/3d/textures/scene.jpg"
          alt=""
          className="w-full h-full object-cover opacity-55 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(155deg, rgba(24, 12, 6, 0.86) 0%, rgba(56, 30, 12, 0.78) 52%, rgba(18, 9, 5, 0.92) 100%)',
          }}
        />
      </div>

      {/* Modal Aktivasi PIN Perdana */}
      {pendingStudent && (
        <PinSetupModal
          nim={pendingStudent.nim}
          studentName={pendingStudent.name}
          onSuccess={handlePinCreated}
          onCancel={() => setPendingStudent(null)}
        />
      )}

      {/* Kartu Login Simpel Vertikal di Tengah */}
      <div className="relative z-10 w-full max-w-[420px] bg-white rounded-[22px] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.52)] border border-white/15 animate-fade-up">
        {/* Header Coklat Hangat dengan Logo & Judul */}
        <div className="sscasn-hero-bg px-6 pt-8 pb-7 text-center text-white relative overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 0%, rgba(243, 206, 132, 0.22), transparent 65%)',
            }}
          />
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-black/25 border border-white/20 p-1.5 flex items-center justify-center shadow-lg mb-3.5">
              <img
                src="/logo.png"
                alt="Logo Resmi HK A 2025"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-white">
              Masuk Portal
            </h1>
            <p className="text-xs text-amber-100/90 mt-1.5 max-w-[280px] leading-relaxed">
              Masuk untuk presensi digital, materi perkuliahan &amp; layanan kelas HK A 2025
            </p>
          </div>
        </div>

        {/* Form Body Putih Bersih */}
        <div className="px-6 py-7 sm:px-8 sm:py-8 bg-white">
          {isFromKuliahOnline && (
            <div className="mb-4 p-3 rounded-xl bg-[#FDF3E6] border border-[#EAD6BE] text-xs text-[#2C1A0E] flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#9A5B13] shrink-0 mt-0.5" />
              <span className="leading-relaxed">
                <strong>Kuliah Online:</strong> Masuk menggunakan NIM dan PIN Anda untuk membuka ruang tatap muka virtual.
              </span>
            </div>
          )}

          {isLocked ? (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-[#FFF1F2] border border-rose-200 text-[#E11D48] text-xs flex items-start gap-2.5"
            >
              <Clock className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <p className="font-bold">Login Dikunci Sementara</p>
                <p className="mt-0.5 text-rose-700">
                  Terlalu banyak percobaan salah (ke-{failedAttempts}). Silakan coba lagi dalam{' '}
                  <strong className="font-sans tabular-nums text-[#E11D48]">
                    {formatCountdown(remainingSeconds)}
                  </strong>
                  .
                </p>
              </div>
            </div>
          ) : (
            errorMsg && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-xl bg-[#FFF1F2] border border-rose-200 text-[#E11D48] text-xs font-medium flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input 1: NIM / Username */}
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-[11px] font-bold uppercase tracking-[0.07em] text-[#5C320E] mb-1.5"
              >
                NIM / Username
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="Contoh: 2530311086"
                  value={identifier}
                  disabled={isLocked}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="w-full pl-10 pr-4 py-3 text-sm font-sans tabular-nums rounded-xl border border-[#DFCBB5] bg-[#FAF7F3] focus:bg-white text-[#2C1A0E] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#9A5B13]/25 focus:border-[#9A5B13] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                  required
                />
              </div>
            </div>

            {/* Input 2: Password / PIN */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-[11px] font-bold uppercase tracking-[0.07em] text-[#5C320E]"
                >
                  Password / PIN
                </label>
                <span className="text-[11px] font-semibold text-[#9A5B13]">
                  Baru pertama? Kosongkan
                </span>
              </div>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  disabled={isLocked}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="w-full pl-10 pr-11 py-3 text-sm font-sans tabular-nums rounded-xl border border-[#DFCBB5] bg-[#FAF7F3] focus:bg-white text-[#2C1A0E] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#9A5B13]/25 focus:border-[#9A5B13] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                />
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLocked}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-stone-400 hover:text-[#9A5B13] rounded-lg transition-colors disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLocked}
              className="w-full mt-2 py-3.5 px-5 rounded-xl bg-[#9A5B13] hover:bg-[#7A460C] active:scale-[0.99] text-white font-bold text-xs sm:text-sm uppercase tracking-[0.08em] shadow-[0_6px_18px_rgba(154,91,19,0.3)] hover:shadow-[0_10px_24px_rgba(122,70,12,0.36)] flex items-center justify-center gap-2 transition-all disabled:bg-stone-300 disabled:text-stone-500 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {isLocked ? (
                <>
                  <Clock className="w-4 h-4" />
                  <span className="tabular-nums">
                    Terkunci ({formatCountdown(remainingSeconds)})
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Masuk Sekarang</span>
                </>
              )}
            </button>
          </form>

          {/* Kembali ke Portal */}
          <div className="mt-6 pt-4 border-t border-[#F0E6DA] text-center">
            <Link
              href="/portal"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-[#9A5B13] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Portal Kelas</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[100dvh] bg-[#160B05] flex items-center justify-center p-4">
          <div className="w-9 h-9 border-4 border-[#D49A3A] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
