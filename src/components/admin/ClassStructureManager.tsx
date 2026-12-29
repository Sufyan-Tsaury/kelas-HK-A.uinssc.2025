'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  ExternalLink,
  Users,
  X,
  Save,
} from 'lucide-react';
import { appStore } from '@/lib/store';
import { ClassOfficer, OfficerTier, Student } from '@/lib/types';
import { compressImageToDataUrl } from '@/lib/courseIcons';

const TIER_LABELS: Record<OfficerTier, string> = {
  PIMPINAN: 'Pimpinan Kelas',
  INTI: 'Pengurus Inti',
  KOORDINATOR: 'Koordinator & Divisi',
};

const ROLE_SUGGESTIONS = [
  'Ketua Kelas (Kosma)',
  'Wakil Ketua Kelas',
  'Sekretaris',
  'Bendahara',
  'Koordinator Akademik',
  'Koordinator Media & Dokumentasi',
  'Koordinator Humas',
];

function getInitials(name: string): string {
  return (name || 'HK')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function ClassStructureManager({
  students,
}: {
  students: Student[];
}) {
  const [officers, setOfficers] = useState<ClassOfficer[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [tier, setTier] = useState<OfficerTier>('PIMPINAN');
  const [order, setOrder] = useState<number>(1);
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoLoading, setPhotoLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const sync = () => setOfficers(appStore.getClassOfficers());
    sync();
    const unsub = appStore.subscribe(sync);
    return () => unsub();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setRole('');
    setTier(officers.length < 2 ? 'PIMPINAN' : officers.length < 4 ? 'INTI' : 'KOORDINATOR');
    setOrder(officers.length + 1);
    setPhotoUrl('');
    setModalOpen(true);
  };

  const openEdit = (off: ClassOfficer) => {
    setEditingId(off.id);
    setName(off.name);
    setRole(off.role);
    setTier(off.tier);
    setOrder(off.order ?? 1);
    setPhotoUrl(off.photoUrl || '');
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoLoading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 360, 'image/jpeg', 0.82);
      setPhotoUrl(dataUrl);
    } catch {
      alert('Gagal memproses foto. Pastikan file berupa gambar JPG/PNG/WebP.');
    } finally {
      setPhotoLoading(false);
      e.target.value = '';
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;

    const payload = {
      name: name.trim(),
      role: role.trim(),
      tier,
      order: Number(order) || 1,
      photoUrl: photoUrl.trim() || undefined,
    };

    if (editingId) {
      appStore.updateClassOfficer(editingId, payload);
    } else {
      appStore.addClassOfficer(payload);
    }
    setModalOpen(false);
  };

  const handleDelete = (off: ClassOfficer) => {
    if (!confirm(`Hapus "${off.name}" (${off.role}) dari Struktur Kelas?`)) return;
    appStore.deleteClassOfficer(off.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#2C1A0E] tracking-tight">
            Struktur Pengurus Kelas
          </h1>
          <p className="text-xs text-stone-500 mt-0.5 font-medium">
            {officers.length} Pengurus Terdaftar • Tampil di halaman /struktur-kelas dan menu 3D
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/struktur-kelas"
            target="_blank"
            className="btn-sscasn-secondary px-4 py-2.5 text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Lihat Halaman</span>
          </Link>
          <button
            type="button"
            onClick={openAdd}
            className="btn-sscasn-primary px-4 py-2.5 text-xs font-bold rounded-xl inline-flex items-center gap-1.5 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pengurus</span>
          </button>
        </div>
      </div>

      {officers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E8DDD1] p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF3E6] text-[#9A5B13] border border-[#EAD6BE] flex items-center justify-center mx-auto mb-3">
            <Users className="w-5 h-5" />
          </div>
          <h2 className="font-bold text-sm text-[#2C1A0E]">Belum Ada Pengurus Kelas</h2>
          <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
            Tambahkan Ketua Kelas (Kosma), Wakil, Sekretaris, Bendahara, atau Koordinator beserta foto dan jabatannya.
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="mt-4 btn-sscasn-primary px-5 py-2.5 text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pengurus Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {officers.map((off) => (
            <div
              key={off.id}
              className="bg-white rounded-2xl p-5 border border-[#E8DDD1] shadow-2xs flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#EAD6BE] bg-gradient-to-br from-[#5C320E] to-[#9A5B13] flex items-center justify-center shrink-0">
                  {off.photoUrl ? (
                    <img
                      src={off.photoUrl}
                      alt={off.name}
                      draggable={false}
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                  ) : (
                    <span className="font-display font-bold text-sm text-amber-100">
                      {getInitials(off.name)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#FDF3E6] text-[#9A5B13] border border-[#EAD6BE] text-[10px] font-bold uppercase tracking-wide mb-1">
                    {off.role}
                  </span>
                  <h3 className="font-bold text-sm text-[#2C1A0E] truncate">{off.name}</h3>
                  <p className="text-[11px] text-stone-400 font-sans tabular-nums">
                    {TIER_LABELS[off.tier]} • Urutan #{off.order}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(off)}
                  title="Edit Pengurus"
                  className="p-2 rounded-xl text-stone-500 hover:text-[#9A5B13] hover:bg-[#FDF3E6] transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(off)}
                  title="Hapus Pengurus"
                  className="p-2 rounded-xl text-stone-400 hover:text-[#E11D48] hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah / Edit Pengurus */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#2C1A0E]/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-[#E8DDD1]">
            <div className="sscasn-hero-bg p-5 text-white flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-200">
                  Struktur Kelas HK A 2025
                </span>
                <h3 className="text-base font-extrabold mt-0.5">
                  {editingId ? 'Edit Data Pengurus' : 'Tambah Pengurus Baru'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="bg-white/95 hover:bg-white text-[#2C1A0E] w-8 h-8 rounded-xl flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              data-lenis-prevent
              onSubmit={handleSave}
              className="p-6 overflow-y-auto space-y-4 text-xs"
            >
              {/* Upload Foto Pengurus */}
              <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#FAF7F3] border border-[#E8DDD1]">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#DFB883] bg-gradient-to-br from-[#5C320E] to-[#9A5B13] flex items-center justify-center shrink-0">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt="Pratinjau foto"
                      draggable={false}
                      className="w-full h-full object-cover pointer-events-none select-none"
                    />
                  ) : (
                    <span className="font-display text-lg font-bold text-amber-100">
                      {getInitials(name || 'HK')}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#2C1A0E]">Foto Pengurus (Opsional)</p>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Otomatis dikompres ringan agar cepat dimuat.
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={photoLoading}
                      onClick={() => fileRef.current?.click()}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#DFCBB5] hover:border-[#9A5B13] text-[#9A5B13] font-bold text-[11px] inline-flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{photoLoading ? 'Memproses...' : photoUrl ? 'Ganti Foto' : 'Unggah Foto'}</span>
                    </button>
                    {photoUrl && (
                      <button
                        type="button"
                        onClick={() => setPhotoUrl('')}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-[#E11D48] font-bold text-[11px]"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Pilih dari Daftar Mahasiswa (Opsional) */}
              {students.length > 0 && (
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Pilih Cepat dari Daftar Mahasiswa (Opsional)
                  </label>
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) setName(e.target.value);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFCBB5] bg-[#FAF7F3] text-[#2C1A0E] font-medium"
                  >
                    <option value="">-- Pilih nama mahasiswa untuk mengisi otomatis --</option>
                    {students.map((st) => (
                      <option key={st.nim} value={st.name}>
                        {st.name} ({st.nim})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Nama Lengkap */}
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Ahmad Sufyan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFCBB5] focus:border-[#9A5B13] focus:outline-none text-[#2C1A0E]"
                  required
                />
              </div>

              {/* Jabatan */}
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Jabatan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Ketua Kelas (Kosma)"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFCBB5] focus:border-[#9A5B13] focus:outline-none text-[#2C1A0E]"
                  required
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {ROLE_SUGGESTIONS.map((sugg) => (
                    <button
                      key={sugg}
                      type="button"
                      onClick={() => setRole(sugg)}
                      className="px-2.5 py-1 rounded-full bg-[#FAF7F3] hover:bg-[#FDF3E6] border border-[#E8DDD1] text-[10px] font-semibold text-stone-600 hover:text-[#9A5B13] transition-colors"
                    >
                      {sugg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tingkatan Hierarki & Urutan */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold text-stone-700 mb-1">
                    Tingkatan Hierarki
                  </label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as OfficerTier)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DFCBB5] bg-white font-semibold text-[#2C1A0E]"
                  >
                    <option value="PIMPINAN">Pimpinan Kelas (Atas)</option>
                    <option value="INTI">Pengurus Inti (Tengah)</option>
                    <option value="KOORDINATOR">Koordinator &amp; Divisi (Bawah)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    Urutan
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={order}
                    onChange={(e) => setOrder(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DFCBB5] font-sans tabular-nums text-[#2C1A0E]"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center gap-2 border-t border-[#F0E6DA]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-1/3 py-2.5 btn-sscasn-secondary rounded-xl font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 btn-sscasn-primary rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingId ? 'Simpan Perubahan' : 'Tambahkan Pengurus'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
