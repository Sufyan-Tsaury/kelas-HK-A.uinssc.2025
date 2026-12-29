'use client';

import React, { useState } from 'react';
import { Lock, Eye, EyeOff, AlertCircle, Check } from 'lucide-react';

interface PinSetupModalProps {
  nim: string;
  studentName: string;
  onSuccess: (newPin: string) => void;
  onCancel: () => void;
}

export default function PinSetupModal({
  nim,
  studentName,
  onSuccess,
  onCancel,
}: PinSetupModalProps) {
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showNewPin, setShowNewPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPin.length !== 6) {
      setErrorMsg('PIN keamanan harus terdiri dari tepat 6 digit angka.');
      return;
    }

    if (newPin !== confirmPin) {
      setErrorMsg('Konfirmasi PIN tidak cocok. Pastikan kedua kolom berisi 6 digit yang sama.');
      return;
    }

    onSuccess(newPin);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2C1A0E]/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        data-lenis-prevent
        className="bg-white rounded-[24px] max-w-md w-full overflow-hidden shadow-[0_20px_50px_rgba(44,26,14,0.24)] border border-[#E8DDD1] animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header Coklat Selaras Tema Utama */}
        <div className="sscasn-hero-bg px-6 py-7 text-white text-center relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center mx-auto mb-3 shadow-2xs">
            <Lock className="w-5 h-5 text-amber-100" />
          </div>
          <h3 className="font-display text-lg font-extrabold tracking-tight text-white">
            Aktivasi PIN Keamanan
          </h3>
          <p className="text-xs text-amber-100/90 mt-1">
            Selamat datang, <strong className="text-white font-bold">{studentName}</strong>
          </p>
          <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-white/10 border border-white/20 font-sans tabular-nums text-[11px] font-bold text-amber-100">
            NIM: {nim}
          </span>
        </div>

        {/* Form Pembuatan PIN */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4 bg-white">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-[#FFF1F2] border border-rose-200 text-[#E11D48] text-xs font-medium flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#2C1A0E] mb-1.5">
              Buat 6-Digit PIN Baru
            </label>
            <div className="relative">
              <input
                type={showNewPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={6}
                placeholder="Contoh: 123456"
                value={newPin}
                onChange={(e) => {
                  setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (errorMsg) setErrorMsg(null);
                }}
                className="w-full px-4 py-2.5 pr-11 text-sm font-sans tabular-nums font-bold tracking-[0.25em] text-center rounded-2xl border border-[#E8DDD1] focus:outline-none focus:ring-2 focus:ring-[#9A5B13]/25 focus:border-[#9A5B13] bg-[#FAF7F3] focus:bg-white text-[#2C1A0E] placeholder:tracking-normal placeholder:font-sans placeholder:font-normal placeholder:text-stone-400 transition-colors"
                autoFocus
                required
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowNewPin(!showNewPin)}
                aria-label={showNewPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#9A5B13] p-1.5 rounded-full transition-colors"
              >
                {showNewPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2C1A0E] mb-1.5">
              Konfirmasi 6-Digit PIN
            </label>
            <div className="relative">
              <input
                type={showConfirmPin ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={6}
                placeholder="Ulangi PIN di atas"
                value={confirmPin}
                onChange={(e) => {
                  setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (errorMsg) setErrorMsg(null);
                }}
                className="w-full px-4 py-2.5 pr-11 text-sm font-sans tabular-nums font-bold tracking-[0.25em] text-center rounded-2xl border border-[#E8DDD1] focus:outline-none focus:ring-2 focus:ring-[#9A5B13]/25 focus:border-[#9A5B13] bg-[#FAF7F3] focus:bg-white text-[#2C1A0E] placeholder:tracking-normal placeholder:font-sans placeholder:font-normal placeholder:text-stone-400 transition-colors"
                required
              />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowConfirmPin(!showConfirmPin)}
                aria-label={showConfirmPin ? 'Sembunyikan Konfirmasi PIN' : 'Tampilkan Konfirmasi PIN'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#9A5B13] p-1.5 rounded-full transition-colors"
              >
                {showConfirmPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="w-1/3 py-2.5 rounded-full bg-white hover:bg-[#FAF7F3] text-stone-700 border border-[#E8DDD1] text-xs font-bold transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={newPin.length !== 6 || confirmPin.length !== 6}
              className="btn-sscasn-primary w-2/3 py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:pointer-events-none"
            >
              <Check className="w-4 h-4" />
              <span>Simpan & Aktifkan PIN</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
