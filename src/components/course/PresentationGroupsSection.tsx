'use client';

import React, { useMemo, useState } from 'react';
import {
  Users,
  Calendar,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  Bell,
  Search,
  Check,
  X,
  CalendarRange,
  Sparkles,
} from 'lucide-react';
import { appStore } from '@/lib/store';
import { AuthSession, Course, PresentationGroup, Student } from '@/lib/types';
import { formatIndoDate, getGroupCountdownInfo } from '@/lib/notifications';
import ModalDialog from '@/components/common/ModalDialog';

interface PresentationGroupsSectionProps {
  course: Course;
  students: Student[];
  groups: PresentationGroup[];
  auth: AuthSession | null;
  onNotify?: (msg: string) => void;
}

function addDaysYmd(ymd: string, days: number): string {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function PresentationGroupsSection({
  course,
  students,
  groups,
  auth,
  onNotify,
}: PresentationGroupsSectionProps) {
  const isCoursePj = Boolean(
    auth?.nim &&
      Array.isArray(course.pjNims) &&
      course.pjNims.some((p) => (p || '').trim() === auth.nim?.trim())
  );
  const canManage = auth?.role === 'ADMIN' || isCoursePj;

  const studentByNim = useMemo(() => {
    const map = new Map<string, Student>();
    for (const s of students) {
      if (s?.nim) map.set(s.nim.trim(), s);
    }
    return map;
  }, [students]);

  // Enrolled students for this course (fallback to all official class students)
  const selectableStudents = useMemo(() => {
    if (Array.isArray(course.enrolledStudentNims) && course.enrolledStudentNims.length > 0) {
      const enrolledSet = new Set(course.enrolledStudentNims.map((n) => n.trim()));
      const filtered = students.filter((s) => enrolledSet.has((s.nim || '').trim()));
      if (filtered.length > 0) return filtered;
    }
    return students;
  }, [course.enrolledStudentNims, students]);

  // Modal state for Add / Edit group
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<PresentationGroup | null>(null);
  const [groupNumber, setGroupNumber] = useState<number>(1);
  const [presentationDate, setPresentationDate] = useState<string>('');
  const [topic, setTopic] = useState<string>('');
  const [selectedNims, setSelectedNims] = useState<string[]>([]);
  const [memberSearch, setMemberSearch] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // Auto-schedule weekly (+7 days) bar
  const [showAutoSchedule, setShowAutoSchedule] = useState(false);
  const [autoStartDate, setAutoStartDate] = useState<string>('');

  const openAddModal = () => {
    const maxNum = groups.reduce((acc, g) => Math.max(acc, g.groupNumber), 0);
    const lastGroup = groups[groups.length - 1];
    const suggestedDate = lastGroup?.presentationDate
      ? addDaysYmd(lastGroup.presentationDate, 7)
      : '';

    setEditingGroup(null);
    setGroupNumber(maxNum + 1);
    setPresentationDate(suggestedDate);
    setTopic('');
    setSelectedNims([]);
    setMemberSearch('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (grp: PresentationGroup) => {
    setEditingGroup(grp);
    setGroupNumber(grp.groupNumber);
    setPresentationDate(grp.presentationDate || '');
    setTopic(grp.topic || '');
    setSelectedNims([...(grp.memberNims || [])]);
    setMemberSearch('');
    setFormError(null);
    setModalOpen(true);
  };

  const toggleMember = (nim: string) => {
    const clean = nim.trim();
    setSelectedNims((prev) =>
      prev.includes(clean) ? prev.filter((n) => n !== clean) : [...prev, clean]
    );
  };

  // Map NIM -> groupNumber of OTHER groups in this course (to help PJ avoid duplicates)
  const otherGroupByNim = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of groups) {
      if (editingGroup && g.id === editingGroup.id) continue;
      for (const nim of g.memberNims || []) {
        map.set(nim.trim(), g.groupNumber);
      }
    }
    return map;
  }, [groups, editingGroup]);

  const filteredStudents = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    const list = selectableStudents.filter((s) => {
      if (!q) return true;
      return (
        (s.name || '').toLowerCase().includes(q) ||
        (s.nim || '').toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [selectableStudents, memberSearch]);

  const handleSaveGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupNumber || groupNumber < 1) {
      setFormError('Nomor kelompok minimal 1.');
      return;
    }
    if (!presentationDate) {
      setFormError('Tanggal presentasi wajib diisi agar notifikasi H-3, H-2, dan H-1 berjalan otomatis.');
      return;
    }
    if (selectedNims.length === 0) {
      setFormError('Pilih minimal 1 mahasiswa berdasarkan Nama & NIM.');
      return;
    }

    if (editingGroup) {
      appStore.updatePresentationGroup(editingGroup.id, {
        groupNumber: Number(groupNumber),
        presentationDate,
        topic: topic.trim() || undefined,
        memberNims: selectedNims,
      });
      onNotify?.(`Kelompok ${groupNumber} berhasil diperbarui.`);
    } else {
      appStore.addPresentationGroup({
        courseId: course.id,
        groupNumber: Number(groupNumber),
        presentationDate,
        topic: topic.trim() || undefined,
        memberNims: selectedNims,
        isDone: false,
      });
      onNotify?.(`Kelompok ${groupNumber} berhasil ditambahkan!`);
    }
    setModalOpen(false);
  };

  const handleDeleteGroup = (grp: PresentationGroup) => {
    if (confirm(`Hapus Kelompok ${grp.groupNumber} dari mata kuliah ${course.name}?`)) {
      appStore.deletePresentationGroup(grp.id);
      onNotify?.(`Kelompok ${grp.groupNumber} telah dihapus.`);
    }
  };

  const handleToggleDone = (grp: PresentationGroup) => {
    appStore.updatePresentationGroup(grp.id, { isDone: !grp.isDone });
    onNotify?.(
      grp.isDone
        ? `Kelompok ${grp.groupNumber} dibuka kembali.`
        : `Kelompok ${grp.groupNumber} ditandai sudah presentasi.`
    );
  };

  const handleApplyAutoSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!autoStartDate || groups.length === 0) return;
    appStore.autoScheduleCourseGroups(course.id, autoStartDate);
    setShowAutoSchedule(false);
    onNotify?.(
      `Jadwal mingguan (+7 hari) diterapkan untuk ${groups.length} kelompok mulai ${formatIndoDate(autoStartDate)}.`
    );
  };

  const getCountdownBadgeStyle = (
    tone: ReturnType<typeof getGroupCountdownInfo>['tone']
  ) => {
    switch (tone) {
      case 'done':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'today':
        return 'bg-[#9A5B13] text-white border-[#9A5B13]';
      case 'urgent':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'soon':
        return 'bg-amber-50 text-[#9A5B13] border-amber-200';
      case 'past':
        return 'bg-stone-100 text-stone-500 border-stone-200';
      default:
        return 'bg-[#FAF7F3] text-stone-600 border-[#E8DDD1]';
    }
  };

  return (
    <section className="sscasn-card p-6 sm:p-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#EFE6DA]">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#9A5B13] shrink-0" />
            <h2 className="font-display font-bold text-[#2C1A0E] text-base sm:text-lg">
              Kelompok Presentasi &amp; Jadwal Pengingat
            </h2>
          </div>
          <p className="text-xs text-stone-500 mt-1 leading-relaxed">
            Pembagian kelompok berdasarkan Nama &amp; NIM resmi kelas. Anggota kelompok otomatis
            menerima notifikasi <span className="font-semibold text-[#7A460C]">H-3 &amp; H-2</span>{' '}
            (pengingat) dan <span className="font-semibold text-[#7A460C]">H-1</span> (kumpulkan
            Makalah &amp; PPT) pukul <span className="font-semibold tabular-nums">19.00 WIB</span>.
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {groups.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setAutoStartDate(groups[0]?.presentationDate || '');
                  setShowAutoSchedule((v) => !v);
                }}
                className="px-3.5 py-2 rounded-full border border-[#DFC9B1] hover:border-[#9A5B13] bg-white text-[#5C320E] hover:text-[#9A5B13] font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <CalendarRange className="w-3.5 h-3.5" />
                <span>Auto-Jadwal (+7 Hari)</span>
              </button>
            )}
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-full bg-[#9A5B13] hover:bg-[#7A460C] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(154,91,19,0.24)] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Kelompok</span>
            </button>
          </div>
        )}
      </div>

      {/* Auto-Jadwal Mingguan Bar */}
      {canManage && showAutoSchedule && groups.length > 0 && (
        <form
          onSubmit={handleApplyAutoSchedule}
          className="mt-4 p-4 rounded-2xl bg-[#FDF7EF] border border-[#E5D2BA] flex flex-col sm:flex-row sm:items-end justify-between gap-3"
        >
          <div className="flex-1 min-w-0">
            <label
              htmlFor="auto-schedule-start"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#7A460C] mb-1"
            >
              Tanggal Presentasi Kelompok 1 (Otomatis +7 Hari per Kelompok)
            </label>
            <input
              id="auto-schedule-start"
              type="date"
              required
              value={autoStartDate}
              onChange={(e) => setAutoStartDate(e.target.value)}
              className="w-full sm:w-56 px-3.5 py-2 rounded-xl border border-[#DFC9B1] bg-white text-xs font-semibold text-[#2C1A0E] focus:outline-none focus:ring-2 focus:ring-[#9A5B13]/30 focus:border-[#9A5B13]"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAutoSchedule(false)}
              className="px-3.5 py-2 rounded-full border border-[#E5D5C3] bg-white text-stone-600 font-bold text-xs hover:bg-stone-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-[#2B1609] hover:bg-[#462511] text-white font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Terapkan ke {groups.length} Kelompok</span>
            </button>
          </div>
        </form>
      )}

      {/* Daftar Kelompok */}
      {groups.length === 0 ? (
        <div className="text-center py-10 text-stone-500 space-y-2">
          <Users className="w-9 h-9 mx-auto text-stone-300" />
          <p className="font-semibold text-sm text-[#2C1A0E]">
            Belum ada kelompok presentasi untuk mata kuliah ini.
          </p>
          <p className="text-xs text-stone-400 max-w-md mx-auto">
            {canManage
              ? 'Klik "Tambah Kelompok" di atas untuk membagi anggota berdasarkan Nama & NIM serta menjadwalkan pengingat otomatis H-3, H-2, dan H-1.'
              : 'PJ Mata Kuliah atau Admin belum menambahkan pembagian kelompok presentasi.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          {groups.map((grp) => {
            const countdown = getGroupCountdownInfo(grp.presentationDate, grp.isDone);
            const isMyGroup = Boolean(
              auth?.nim && grp.memberNims.some((n) => n.trim() === auth.nim?.trim())
            );

            return (
              <div
                key={grp.id}
                className={`rounded-2xl border p-4 sm:p-5 transition-colors flex flex-col justify-between ${
                  isMyGroup
                    ? 'border-[#9A5B13] bg-[#FFFBF5] shadow-[0_4px_16px_rgba(154,91,19,0.1)]'
                    : grp.isDone
                    ? 'border-stone-200 bg-stone-50/70'
                    : 'border-[#EAE0D5] bg-white'
                }`}
              >
                <div>
                  {/* Baris Atas: Nomor Kelompok & Badge */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#2B1609] text-amber-100 font-bold text-xs tabular-nums">
                        Kelompok {grp.groupNumber}
                      </span>
                      {isMyGroup && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#9A5B13] text-white font-bold text-[11px]">
                          <Bell className="w-3 h-3" />
                          <span>Kelompok Anda</span>
                        </span>
                      )}
                    </div>

                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-bold ${getCountdownBadgeStyle(
                        countdown.tone
                      )}`}
                    >
                      {countdown.label}
                    </span>
                  </div>

                  {/* Topik & Tanggal */}
                  {grp.topic && (
                    <h3 className="font-display font-bold text-sm text-[#2C1A0E] mt-3 leading-snug">
                      {grp.topic}
                    </h3>
                  )}

                  <div className="flex items-center gap-1.5 text-xs text-stone-600 mt-2">
                    <Calendar className="w-3.5 h-3.5 text-[#9A5B13] shrink-0" />
                    <span className="font-semibold">
                      {grp.presentationDate
                        ? formatIndoDate(grp.presentationDate)
                        : 'Tanggal belum diatur'}
                    </span>
                  </div>

                  {/* Daftar Anggota (Nama & NIM) */}
                  <div className="mt-3.5 pt-3 border-t border-[#F0E8DE]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">
                      Anggota ({grp.memberNims.length} Mahasiswa)
                    </p>
                    <div className="space-y-1.5">
                      {grp.memberNims.map((nim) => {
                        const student = studentByNim.get(nim.trim());
                        const isMe = auth?.nim?.trim() === nim.trim();
                        return (
                          <div
                            key={nim}
                            className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs ${
                              isMe
                                ? 'bg-[#FDF3E6] text-[#5C320E] font-bold border border-[#E7CFAF]'
                                : 'bg-[#FAF7F3] text-[#2C1A0E]'
                            }`}
                          >
                            <span className="truncate font-semibold">
                              {student?.name || 'Mahasiswa Terdaftar'}
                              {isMe ? ' (Anda)' : ''}
                            </span>
                            <span className="text-[11px] font-sans tabular-nums text-stone-500 shrink-0">
                              {nim}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Tombol Aksi Admin / PJ */}
                {canManage && (
                  <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-[#F0E8DE]">
                    <button
                      type="button"
                      onClick={() => handleToggleDone(grp)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                        grp.isDone
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-[#FAF7F3] text-stone-600 hover:bg-[#FDF3E6] hover:text-[#9A5B13]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{grp.isDone ? 'Selesai' : 'Tandai Selesai'}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(grp)}
                        title={`Edit Kelompok ${grp.groupNumber}`}
                        aria-label={`Edit Kelompok ${grp.groupNumber}`}
                        className="p-2 rounded-full text-stone-500 hover:text-[#9A5B13] hover:bg-[#FDF3E6] transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGroup(grp)}
                        title={`Hapus Kelompok ${grp.groupNumber}`}
                        aria-label={`Hapus Kelompok ${grp.groupNumber}`}
                        className="p-2 rounded-full text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Kelompok Presentasi */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        labelledBy="group-modal-title"
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSaveGroup} className="flex flex-col max-h-[88dvh]">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFE6DA]">
            <div>
              <h3 id="group-modal-title" className="font-display font-bold text-base text-[#2C1A0E]">
                {editingGroup
                  ? `Edit Kelompok ${editingGroup.groupNumber}`
                  : 'Tambah Kelompok Presentasi'}
              </h3>
              <p className="text-[11px] text-stone-500 mt-0.5">
                {course.name} • Notifikasi otomatis terkirim ke anggota kelompok ini saja
              </p>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Tutup modal kelompok"
              className="w-8 h-8 rounded-full border border-[#E5D5C3] flex items-center justify-center text-stone-500 hover:bg-stone-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-4 overflow-y-auto">
            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="grp-number"
                  className="block text-xs font-bold text-[#2C1A0E] mb-1.5"
                >
                  Nomor Kelompok
                </label>
                <input
                  id="grp-number"
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={groupNumber}
                  onChange={(e) => setGroupNumber(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC9B1] bg-white text-sm font-bold text-[#2C1A0E] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#9A5B13]/25 focus:border-[#9A5B13]"
                />
              </div>

              <div>
                <label
                  htmlFor="grp-date"
                  className="block text-xs font-bold text-[#2C1A0E] mb-1.5"
                >
                  Tanggal Presentasi
                </label>
                <input
                  id="grp-date"
                  type="date"
                  required
                  value={presentationDate}
                  onChange={(e) => setPresentationDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC9B1] bg-white text-sm font-semibold text-[#2C1A0E] focus:outline-none focus:ring-2 focus:ring-[#9A5B13]/25 focus:border-[#9A5B13]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="grp-topic"
                className="block text-xs font-bold text-[#2C1A0E] mb-1.5"
              >
                Topik / Judul Makalah <span className="text-stone-400 font-normal">(Opsional)</span>
              </label>
              <input
                id="grp-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Contoh: Syarat dan Rukun Perkawinan dalam KHI"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFC9B1] bg-white text-xs sm:text-sm text-[#2C1A0E] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#9A5B13]/25 focus:border-[#9A5B13]"
              />
            </div>

            {/* Pemilih Anggota (Nama & NIM) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="grp-member-search"
                  className="text-xs font-bold text-[#2C1A0E]"
                >
                  Pilih Anggota Kelompok (Nama &amp; NIM)
                </label>
                <span className="text-[11px] font-bold text-[#9A5B13] tabular-nums">
                  {selectedNims.length} dipilih
                </span>
              </div>

              <div className="relative mb-2.5">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="grp-member-search"
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Cari nama mahasiswa atau NIM..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[#DFC9B1] bg-[#FAF7F3] text-xs text-[#2C1A0E] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#9A5B13]/25 focus:border-[#9A5B13]"
                />
              </div>

              <div className="max-h-56 overflow-y-auto rounded-2xl border border-[#E8DDD1] divide-y divide-[#F3ECE3] bg-white">
                {filteredStudents.length === 0 ? (
                  <p className="text-center py-6 text-xs text-stone-400">
                    Mahasiswa tidak ditemukan.
                  </p>
                ) : (
                  filteredStudents.map((s) => {
                    const cleanNim = s.nim.trim();
                    const checked = selectedNims.includes(cleanNim);
                    const assignedOther = otherGroupByNim.get(cleanNim);

                    return (
                      <button
                        key={cleanNim}
                        type="button"
                        onClick={() => toggleMember(cleanNim)}
                        className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                          checked ? 'bg-[#FDF5EA]' : 'hover:bg-[#FAF7F3]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#9A5B13] border-[#9A5B13] text-white'
                                : 'border-[#D5C3AE] bg-white'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#2C1A0E] truncate">
                              {s.name}
                            </p>
                            <p className="text-[11px] font-sans tabular-nums text-stone-500">
                              {cleanNim}
                            </p>
                          </div>
                        </div>

                        {assignedOther !== undefined && !checked && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 shrink-0">
                            Kel. {assignedOther}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-[#EFE6DA] bg-[#FAF7F3] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-full border border-[#DFC9B1] bg-white text-stone-600 font-bold text-xs hover:bg-stone-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#9A5B13] hover:bg-[#7A460C] text-white font-bold text-xs shadow-[0_2px_8px_rgba(154,91,19,0.24)]"
            >
              {editingGroup ? 'Simpan Perubahan' : 'Simpan Kelompok'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </section>
  );
}
