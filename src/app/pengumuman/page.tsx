'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bell,
  Search,
  ChevronRight,
  X,
  AlertTriangle,
  ClipboardList,
  GraduationCap,
  Calendar,
  User,
  ArrowLeft,
} from 'lucide-react';
import { appStore } from '@/lib/store';
import { Announcement } from '@/lib/types';
import ModalDialog from '@/components/common/ModalDialog';

type CategoryFilter = 'SEMUA' | 'PENTING' | 'TUGAS' | 'AKADEMIK';

const CATEGORY_TABS: { key: CategoryFilter; label: string }[] = [
  { key: 'SEMUA', label: 'Semua' },
  { key: 'PENTING', label: 'Penting' },
  { key: 'TUGAS', label: 'Tugas' },
  { key: 'AKADEMIK', label: 'Akademik' },
];

function CategoryMeta({ category }: { category: Announcement['category'] }) {
  if (category === 'PENTING') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.08em] bg-[#FFF1F2] text-[#E11D48] border border-rose-200">
        <AlertTriangle className="w-3 h-3" aria-hidden="true" />
        <span>Penting</span>
      </span>
    );
  }
  if (category === 'TUGAS') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.08em] bg-[#FDF3E6] text-[#9A5B13] border border-[#EAD6BE]">
        <ClipboardList className="w-3 h-3" aria-hidden="true" />
        <span>Tugas</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.08em] bg-[#F5EFE7] text-[#5C320E] border border-[#E5D5C3]">
      <GraduationCap className="w-3 h-3" aria-hidden="true" />
      <span>Akademik</span>
    </span>
  );
}

export default function PengumumanPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('SEMUA');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    const updateData = () => {
      setAnnouncements(appStore.getAnnouncements());
    };
    updateData();
    const unsub = appStore.subscribe(updateData);
    return () => unsub();
  }, []);

  const filteredAnnouncements = announcements.filter((ann) => {
    const matchesCategory = activeCategory === 'SEMUA' || ann.category === activeCategory;
    if (!matchesCategory) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      ann.title.toLowerCase().includes(q) ||
      ann.content.toLowerCase().includes(q) ||
      ann.author.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#FAF7F3] pb-28 md:pb-16">
      {/* Header Banner */}
      <section className="sscasn-hero-bg text-white py-10 sm:py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 20%, rgba(243, 206, 132, 0.2), transparent 55%)',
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
                Informasi Resmi • {announcements.length} Pengumuman
              </p>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                Papan Pengumuman Kelas
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 mt-2 max-w-xl leading-relaxed">
                Agenda akademik, perubahan jadwal, tenggat tugas, dan pemberitahuan resmi Hukum Keluarga A 2025.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari pengumuman..."
                aria-label="Cari pengumuman"
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-white text-[#2C1A0E] placeholder:text-stone-400 rounded-full border border-[#EAD6BE] focus:border-[#F3CE84] focus:ring-2 focus:ring-[#F3CE84]/40 focus:outline-none shadow-sm transition-colors"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter & List */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-9">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter kategori pengumuman">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.key;
              const count =
                tab.key === 'SEMUA'
                  ? announcements.length
                  : announcements.filter((a) => a.category === tab.key).length;

              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.key)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#9A5B13] text-white shadow-[0_4px_12px_rgba(154,91,19,0.28)]'
                      : 'bg-white text-stone-600 border border-[#E8DDD1] hover:border-[#DFB883] hover:text-[#9A5B13]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-sans tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#FAF5EE] text-stone-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-stone-500">
            Menampilkan <strong className="text-[#2C1A0E]">{filteredAnnouncements.length}</strong> pengumuman
          </p>
        </div>

        {/* Announcement Cards */}
        {filteredAnnouncements.length === 0 ? (
          <div className="sscasn-card p-10 sm:p-14 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF3E6] text-[#9A5B13] border border-[#EAD6BE] flex items-center justify-center mx-auto mb-3.5">
              <Bell className="w-5 h-5" />
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#2C1A0E]">
              Belum Ada Pengumuman
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-1.5 max-w-md mx-auto leading-relaxed">
              {searchQuery.trim()
                ? `Tidak ditemukan pengumuman dengan kata kunci "${searchQuery}".`
                : 'Belum ada pemberitahuan pada kategori ini. Pantau secara berkala untuk info kelas terbaru.'}
            </p>
            {(activeCategory !== 'SEMUA' || searchQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('SEMUA');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2 rounded-full bg-[#9A5B13] hover:bg-[#7A460C] text-white text-xs font-bold transition-colors"
              >
                Tampilkan Semua Pengumuman
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAnnouncements.map((ann) => (
              <button
                key={ann.id}
                type="button"
                onClick={() => setSelectedAnnouncement(ann)}
                className="w-full text-left tile-3d-cream p-6 flex flex-col justify-between group"
              >
                <div className="w-full">
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <CategoryMeta category={ann.category} />
                    <span className="text-[11px] text-stone-400 font-sans tabular-nums flex items-center gap-1">
                      <Calendar className="w-3 h-3" aria-hidden="true" />
                      <span>{ann.date}</span>
                    </span>
                  </div>

                  <h2 className="font-display font-bold text-base text-[#2C1A0E] group-hover:text-[#9A5B13] transition-colors line-clamp-2 mb-2.5 leading-snug">
                    {ann.title}
                  </h2>

                  <p className="text-xs text-stone-500 line-clamp-3 leading-relaxed">
                    {ann.content}
                  </p>
                </div>

                <div className="w-full mt-5 pt-3.5 border-t border-[#F0E6DA] flex items-center justify-between text-[11px] text-stone-400">
                  <span className="truncate max-w-[155px] inline-flex items-center gap-1.5">
                    <User className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{ann.author}</span>
                  </span>
                  <span className="text-[#9A5B13] font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform shrink-0">
                    <span>Selengkapnya</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Detail Pengumuman */}
      <ModalDialog
        open={Boolean(selectedAnnouncement)}
        onClose={() => setSelectedAnnouncement(null)}
        labelledBy="announcement-modal-title"
        maxWidthClass="max-w-lg"
      >
        {selectedAnnouncement && (
          <div className="rounded-[20px] overflow-hidden flex flex-col max-h-[88dvh]">
            <div className="sscasn-hero-bg p-5 sm:p-6 text-white flex items-start justify-between shrink-0">
              <div className="pr-4">
                <span className="text-[10px] font-bold text-amber-200 uppercase tracking-[0.12em]">
                  {selectedAnnouncement.category}
                </span>
                <h2
                  id="announcement-modal-title"
                  className="font-display text-base sm:text-lg font-bold mt-1 text-white leading-snug"
                >
                  {selectedAnnouncement.title}
                </h2>
                <p className="text-xs text-amber-100 mt-1">
                  {selectedAnnouncement.date} • Diposting oleh: {selectedAnnouncement.author}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                aria-label="Tutup Detail Pengumuman"
                className="bg-white hover:bg-[#FAF5EE] text-[#2C1A0E] w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div
              data-lenis-prevent
              className="p-6 overflow-y-auto space-y-4 flex-1 bg-[#FAF7F3] text-[#2C1A0E] text-xs sm:text-sm leading-relaxed whitespace-pre-line"
            >
              {selectedAnnouncement.content}
            </div>
            <div className="p-4 bg-white border-t border-[#E8DDD1] flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                className="px-5 py-2 rounded-full bg-[#9A5B13] hover:bg-[#7A460C] text-white text-xs font-bold transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
