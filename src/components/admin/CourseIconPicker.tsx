'use client';

import React, { useRef, useState } from 'react';
import { Upload, Check, RotateCcw } from 'lucide-react';
import {
  COURSE_ICON_PRESETS,
  compressImageToDataUrl,
} from '@/lib/courseIcons';

interface CourseIconPickerProps {
  value: string;
  onChange: (nextIconUrl: string) => void;
}

export default function CourseIconPicker({
  value,
  onChange,
}: CourseIconPickerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const selectedSrc = value?.trim() || '/logo.png';
  const isCustomUpload = selectedSrc.startsWith('data:image/');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr(null);
    setUploading(true);
    try {
      const compressed = await compressImageToDataUrl(file, 256, 'image/webp', 0.84);
      onChange(compressed);
    } catch (err) {
      setUploadErr(
        err instanceof Error ? err.message : 'Gagal memproses gambar ikon.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-2xl border border-[#E8DDD1] bg-[#FAF7F3] p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-14 rounded-2xl bg-white border border-[#EAD6BE] p-2 flex items-center justify-center shrink-0 shadow-2xs">
            <img
              src={selectedSrc}
              alt="Pratinjau ikon mata kuliah"
              draggable={false}
              className="w-full h-full object-contain pointer-events-none select-none"
            />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-[#2C1A0E] text-xs">
              Ikon Mata Kuliah
            </p>
            <p className="text-[11px] text-stone-500 mt-0.5 leading-snug">
              {isCustomUpload
                ? 'Menggunakan ikon kustom (hasil unggahan)'
                : 'Pilih ikon dari galeri atau unggah gambar sendiri'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/webp,image/jpeg,image/svg+xml"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#FDF3E6] border border-[#DFCBB5] hover:border-[#9A5B13] text-[#9A5B13] font-bold text-[11px] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Memproses...' : 'Unggah'}</span>
          </button>
          {selectedSrc !== '/logo.png' && (
            <button
              type="button"
              onClick={() => onChange('/logo.png')}
              title="Kembalikan ke Logo Kelas"
              className="p-1.5 rounded-xl bg-white hover:bg-stone-100 border border-[#E8DDD1] text-stone-500 hover:text-[#2C1A0E] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {uploadErr && (
        <p className="text-[11px] text-[#E11D48] font-semibold">{uploadErr}</p>
      )}

      {/* Preset Icon Gallery */}
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-40 overflow-y-auto pr-0.5">
        {COURSE_ICON_PRESETS.map((preset) => {
          const isSelected = selectedSrc === preset.src;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange(preset.src)}
              title={preset.label}
              className={`relative flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                isSelected
                  ? 'bg-white border-[#9A5B13] ring-2 ring-[#9A5B13]/25 shadow-xs'
                  : 'bg-white/80 border-[#E8DDD1] hover:border-[#DFB883] hover:bg-white'
              }`}
            >
              {isSelected && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#9A5B13] text-white flex items-center justify-center shadow-xs">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
              <img
                src={preset.src}
                alt={preset.label}
                loading="lazy"
                draggable={false}
                className="w-9 h-9 object-contain pointer-events-none select-none"
              />
              <span className="mt-1 text-[9px] font-semibold text-stone-600 line-clamp-1 w-full text-center">
                {preset.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
