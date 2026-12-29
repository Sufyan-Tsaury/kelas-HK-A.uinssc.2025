'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Users,
  Crown,
  Briefcase,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { appStore } from '@/lib/store';
import { AuthSession, ClassOfficer, OfficerTier } from '@/lib/types';

const TIER_META: Record<
  OfficerTier,
  { title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  PIMPINAN: {
    title: 'Pimpinan Kelas',
    subtitle: 'Ketua Kelas (Kosma) & Wakil Ketua',
    icon: Crown,
  },
  INTI: {
    title: 'Pengurus Inti',
    subtitle: 'Sekretaris & Bendahara Kelas',
    icon: Briefcase,
  },
  KOORDINATOR: {
    title: 'Koordinator & Divisi',
    subtitle: 'Bidang Akademik, Media & Kegiatan',
    icon: Sparkles,
  },
};

const TIER_ORDER: OfficerTier[] = ['PIMPINAN', 'INTI', 'KOORDINATOR'];

function getInitials(name: string): string {
  return (name || 'HK')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function OfficerCard({
  officer,
  featured = false,
}: {
  officer: ClassOfficer;
  featured?: boolean;
}) {
  return (
    <article
      className={`sscasn-card overflow-hidden flex flex-col items-center text-center p-6 sm:p-7 transition-transform duration-200 hover:-translate-y-1 ${
        featured ? 'border-[#DFB883] ring-1 ring-[#DFB883]/40' : ''
      }`}
    >
      {/* Foto Pengurus */}
      <div
        className={`relative rounded-full overflow-hidden border-[3px] shadow-md mb-4 shrink-0 flex items-center justify-center ${
          featured
            ? 'w-28 h-28 sm:w-32 sm:h-32 border-[#B87324] bg-gradient-to-br from-[#2B1609] to-[#7A460C]'
            : 'w-24 h-24 sm:w-28 sm:h-28 border-[#EAD6BE] bg-gradient-to-br from-[#5C320E] to-[#9A5B13]'
        }`}
      >
        {officer.photoUrl ? (
          <img
            src={officer.photoUrl}
            alt={officer.name}
            draggable={false}
            className="w-full h-full object-cover pointer-events-none select-none"
          />
        ) : (
          <span className="font-display text-2xl sm:text-3xl font-extrabold text-amber-100 select-none">
            {getInitials(officer.name)}
          </span>
        )}
      </div>

      {/* Jabatan */}
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] mb-2 ${
          featured
            ? 'bg-[#9A5B13] text-white shadow-2xs'
            : 'bg-[#FDF3E6] text-[#9A5B13] border border-[#EAD6BE]'
        }`}
      >
        {officer.role}
      </span>

      {/* Nama Lengkap */}
      <h3 className="font-display font-bold text-base sm:text-lg text-[#2C1A0E] leading-snug">
        {officer.name}
      </h3>
    </article>
  );
}

export default function StrukturKelasPage() {
  const [officers, setOfficers] = useState<ClassOfficer[]>([]);
  const [auth, setAuth] = useState<AuthSession | null>(null);

  useEffect(() => {
    const sync = () => {
      setOfficers(appStore.getClassOfficers());
      setAuth(appStore.getAuth());
    };
    sync();
    const unsub = appStore.subscribe(sync);
    return () => unsub();
  }, []);

  const groupedByTier = TIER_ORDER.map((tier) => ({
    tier,
    meta: TIER_META[tier],
    items: officers
      .filter((o) => o.tier === tier)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-[#FAF7F3] pb-28 md:pb-16">
      {/* Header Banner */}
      <section className="sscasn-hero-bg text-white py-10 sm:py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 20%, rgba(243, 206, 132, 0.22), transparent 55%)',
          }}
        />
        <div className="max-w-6xl mx-auto relative z-10">
          <Link
            href="/portal"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Portal Kelas</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-200 mb-1.5">
                Organisasi Kelas • HK A 2025
              </p>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                Struktur Pengurus Kelas
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 mt-2 max-w-xl leading-relaxed">
                Jajaran kepengurusan resmi Kelas Hukum Keluarga A 2025, Fakultas Syariah UIN Siber Syekh Nurjati Cirebon.
              </p>
            </div>

            {auth?.role === 'ADMIN' && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#9A5B13] hover:bg-amber-50 font-bold text-xs shadow-sm transition-all w-fit"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Kelola di Portal Admin</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        {officers.length === 0 ? (
          <div className="sscasn-card p-10 sm:p-14 text-center max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#FDF3E6] text-[#9A5B13] border border-[#EAD6BE] flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#2C1A0E]">
              Struktur Kelas Belum Diisi
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-2 leading-relaxed">
              Data pengurus kelas (foto, nama, dan jabatan) belum ditambahkan. Pengurus atau Administrator kelas dapat mengisinya melalui Portal Admin.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/portal"
                className="btn-sscasn-secondary px-5 py-2.5 text-xs font-bold"
              >
                Kembali ke Portal
              </Link>
              {auth?.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="btn-sscasn-primary px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Isi Struktur di Admin</span>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {groupedByTier.map((group, groupIdx) => {
              const IconComp = group.meta.icon;
              const isLeader = group.tier === 'PIMPINAN';

              return (
                <section key={group.tier} className="relative">
                  {/* Connector line between hierarchy tiers */}
                  {groupIdx > 0 && (
                    <div className="flex justify-center -mt-8 mb-6" aria-hidden="true">
                      <div className="w-0.5 h-8 bg-gradient-to-b from-[#DFB883] to-[#EAD6BE] rounded-full" />
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#EAD6BE] text-[#9A5B13] text-[11px] font-bold uppercase tracking-[0.1em] shadow-2xs mb-2">
                      <IconComp className="w-3.5 h-3.5" />
                      <span>{group.meta.title}</span>
                    </div>
                    <p className="text-xs text-stone-500">{group.meta.subtitle}</p>
                  </div>

                  <div
                    className={
                      isLeader && group.items.length <= 2
                        ? 'grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto'
                        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                    }
                  >
                    {group.items.map((officer) => (
                      <OfficerCard
                        key={officer.id}
                        officer={officer}
                        featured={isLeader}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
