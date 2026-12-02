'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PhoneCall, MapPin, ShieldCheck, KeyRound, Users, BookOpen, ArrowUpRight } from 'lucide-react';


export default function Footer() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-white border-t border-slate-200/80 text-slate-600 mt-auto pb-24 md:pb-0 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 pb-8">
        {/* Bagian Atas: Identitas Kelas & Kontak Langsung Tanpa Kapsul */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-slate-100">
          <div className="flex items-center space-x-3.5">
            <img
              src="/logo.png"
              alt="Logo HK A 2025"
              className="w-11 h-11 object-contain flex-shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-[#0F2942] text-base tracking-tight">
                  HK A 2025
                </h2>
                <span className="text-slate-300">•</span>
                <span className="text-[11px] font-bold text-[#1D70B8] uppercase tracking-wider">
                  Fakultas Syariah
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                UIN Siber Syekh Nurjati Cirebon • Cyber Islamic University
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <a
              href="https://wa.me/6283183894058"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#0F2942] hover:text-[#1D70B8] transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#1D70B8]" />
              <span>Helpdesk: +62 831-8389-4058</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
            </a>

            <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#1D70B8]" />
              <span>Cirebon, Jawa Barat</span>
            </span>
          </div>
        </div>

        {/* Bagian Tengah: 4 Kolom Informasi */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-8 text-xs">
          <div>
            <h3 className="font-bold text-[#0F2942] uppercase tracking-wider text-[11px] mb-3.5">
              Layanan Utama
            </h3>
            <ul className="space-y-2.5 text-slate-600 font-medium">
              <li>
                <Link href="/#beranda" className="hover:text-[#1D70B8] transition-colors">
                  Beranda Utama
                </Link>
              </li>
              <li>
                <Link href="/#jadwal" className="hover:text-[#1D70B8] transition-colors">
                  Jadwal Kuliah Hari Ini
                </Link>
              </li>
              <li>
                <Link href="/#matakuliah" className="hover:text-[#1D70B8] transition-colors">
                  Mata Kuliah & Tugas
                </Link>
              </li>
              <li>
                <Link href="/#jadwal-seminggu" className="hover:text-[#1D70B8] transition-colors">
                  Jadwal Kuliah Seminggu
                </Link>
              </li>
              <li>
                <Link href="/#pengumuman" className="hover:text-[#1D70B8] transition-colors">
                  Informasi Kelas
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-[#0F2942] uppercase tracking-wider text-[11px] mb-3.5">
              Portal Akses
            </h3>
            <ul className="space-y-2.5 text-slate-600 font-medium">
              <li>
                <Link href="/pj" className="hover:text-[#1D70B8] transition-colors">
                  Portal PJ Mata Kuliah
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#1D70B8] transition-colors">
                  Portal Administrator
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#1D70B8] transition-colors">
                  Masuk / Autentikasi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-[#0F2942] uppercase tracking-wider text-[11px] mb-3.5">
              Standar Sistem
            </h3>
            <ul className="space-y-2.5 text-slate-600">
              <li className="flex items-center space-x-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1D70B8] shrink-0" />
                <span>Whitelist NIM Mahasiswa</span>
              </li>
              <li className="flex items-center space-x-2">
                <KeyRound className="w-3.5 h-3.5 text-[#1D70B8] shrink-0" />
                <span>PIN Mandiri 6 Digit</span>
              </li>
              <li className="flex items-center space-x-2">
                <Users className="w-3.5 h-3.5 text-[#1D70B8] shrink-0" />
                <span>Otoritas Sesi PJ Kelas</span>
              </li>
              <li className="flex items-center space-x-2">
                <BookOpen className="w-3.5 h-3.5 text-[#1D70B8] shrink-0" />
                <span>Repositori Berkas Kuliah</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-[#0F2942] uppercase tracking-wider text-[11px] mb-3.5">
              Institusi
            </h3>
            <p className="text-slate-600 leading-relaxed">
              Program Studi Hukum Keluarga, Fakultas Syariah, UIN Siber Syekh Nurjati Cirebon.
            </p>
            <p className="text-[11px] font-semibold text-[#1D70B8] mt-2.5">
              Angkatan 2025 • Kelas A
            </p>
          </div>
        </div>

        {/* Bagian Bawah: Copyright */}
        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <p>© {currentYear} Hukum Keluarga A 2025 • Fakultas Syariah UIN SSC.</p>
          <p>Sistem Informasi Akademik & Repositori Kelas</p>
        </div>
      </div>
    </footer>
  );
}'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { appStore } from '@/lib/store';
import {
  MapPin,
  ShieldCheck,
  Phone,
  ArrowUpRight,
  BookOpen,
  Users,
  CheckCircle2,
} from 'lucide-react';

// Konfigurasi Nomor Helpdesk:
export const HELPDESK_PHONE_DISPLAY = '+62 831-8389-4058';
export const HELPDESK_PHONE_WA = '6283183894058';

export default function Footer() {
  const pathname = usePathname();
  const router = useRouter();
  const currentYear = new Date().getFullYear();

  const handleKuliahOnlineClick = (e: React.MouseEvent) => {
    const auth = appStore.getAuth();
    if (!auth) {
      e.preventDefault();
      router.push('/login?redirect=/kuliah-online');
    }
  };

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="w-full bg-white text-[#0F2942] border-t border-slate-200 no-print mt-auto relative pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Top Section: Brand & Helpdesk Pill ala SSCASN */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-slate-200/80">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#0B3B66] border border-[#1D70B8]/30 p-1.5 shadow-xs flex-shrink-0 flex items-center justify-center">
              <img
                src="/logo.png"
                alt="Logo HK A 2025"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-extrabold text-[#0F2942] tracking-tight">
                  HK A 2025
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EBF5FF] text-[#1D70B8] border border-[#D0E4F7]">
                  Fakultas Syariah
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                UIN Siber Syekh Nurjati Cirebon • Cyber Islamic University
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`https://wa.me/${HELPDESK_PHONE_WA}?text=Halo%20Admin%20HK%20A%202025,%20saya%20ingin%20bertanya:`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-[#EBF5FF] hover:bg-[#1D70B8] border border-[#D0E4F7] text-xs text-[#1D70B8] hover:text-white font-semibold transition-all group"
            >
              <Phone className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              <span>Helpdesk: <strong className="font-mono">{HELPDESK_PHONE_DISPLAY}</strong></span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
            </a>

            <div className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-full bg-[#F4F7FA] border border-slate-200 text-xs text-slate-600 font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#1D70B8]" />
              <span>Cirebon, Jawa Barat</span>
            </div>
          </div>
        </div>

        {/* Middle Section: Clean Grid with SSCASN Blue Line Section Headers */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8 py-10">
          {/* Col 1: Layanan Utama */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <span className="w-4 h-0.5 bg-[#1D70B8] rounded-full" />
              <h4 className="text-[11px] font-extrabold text-[#1D70B8] uppercase tracking-wider">
                Layanan Utama
              </h4>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
              <li>
                <Link href="/" className="hover:text-[#1D70B8] transition-colors inline-block">
                  Beranda Utama
                </Link>
              </li>
              <li>
                <Link href="/#jadwal" className="hover:text-[#1D70B8] transition-colors inline-block">
                  Jadwal Kuliah Hari Ini
                </Link>
              </li>
              <li>
                <Link href="/#matakuliah" className="hover:text-[#1D70B8] transition-colors inline-block">
                  Mata Kuliah & Tugas
                </Link>
              </li>
              <li>
                <Link
                  href="/kuliah-online"
                  onClick={handleKuliahOnlineClick}
                  className="hover:text-[#1D70B8] transition-colors inline-block"
                >
                  Kuliah Online (Meet Virtual)
                </Link>
              </li>
              <li>
                <Link href="/#pengumuman" className="hover:text-[#1D70B8] transition-colors inline-block">
                  Informasi Kelas
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Portal Akses */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <span className="w-4 h-0.5 bg-[#1D70B8] rounded-full" />
              <h4 className="text-[11px] font-extrabold text-[#1D70B8] uppercase tracking-wider">
                Portal Akses
              </h4>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
              <li>
                <Link href="/mahasiswa" className="hover:text-[#1D70B8] transition-colors inline-block">
                  Portal Presensi Mahasiswa
                </Link>
              </li>
              <li>
                <Link href="/pj" className="hover:text-[#1D70B8] transition-colors inline-block">
                  Portal PJ Mata Kuliah
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#1D70B8] transition-colors inline-block">
                  Portal Administrator
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#1D70B8] transition-colors inline-block">
                  Masuk / Autentikasi
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Standar Sistem */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <span className="w-4 h-0.5 bg-[#1D70B8] rounded-full" />
              <h4 className="text-[11px] font-extrabold text-[#1D70B8] uppercase tracking-wider">
                Standar Sistem
              </h4>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
              <li className="flex items-center space-x-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1D70B8] flex-shrink-0" />
                <span>Whitelist NIM Mahasiswa</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1D70B8] flex-shrink-0" />
                <span>PIN Mandiri 6 Digit</span>
              </li>
              <li className="flex items-center space-x-2">
                <Users className="w-3.5 h-3.5 text-[#1D70B8] flex-shrink-0" />
                <span>Otoritas Sesi PJ Kelas</span>
              </li>
              <li className="flex items-center space-x-2">
                <BookOpen className="w-3.5 h-3.5 text-[#1D70B8] flex-shrink-0" />
                <span>Repositori Berkas Kuliah</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Institusi */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <span className="w-4 h-0.5 bg-[#1D70B8] rounded-full" />
              <h4 className="text-[11px] font-extrabold text-[#1D70B8] uppercase tracking-wider">
                Institusi
              </h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Program Studi Hukum Keluarga, Fakultas Syariah, UIN Siber Syekh Nurjati Cirebon.
            </p>
            <div className="mt-3 inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#EBF5FF] border border-[#D0E4F7] text-[11px] font-bold text-[#1D70B8]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Cyber Islamic University</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {currentYear} Hukum Keluarga A 2025. All rights reserved.</p>
          <div className="flex items-center space-x-2 text-[11px] font-medium text-slate-500">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            <span>Sistem Presensi & Repositori Digital Aktif</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
