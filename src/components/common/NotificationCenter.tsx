'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  BellOff,
  BellRing,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  Share,
  Smartphone,
  Users,
  X,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { appStore } from '@/lib/store';
import { AuthSession, Course, PresentationGroup } from '@/lib/types';
import {
  buildDailyNotifications,
  getNotificationsForUser,
  ScheduledNotification,
} from '@/lib/notifications';
import ModalDialog from '@/components/common/ModalDialog';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface NotificationCenterProps {
  isHeroTheme?: boolean;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function NotificationCenter({ isHeroTheme = false }: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const [auth, setAuth] = useState<AuthSession | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [groups, setGroups] = useState<PresentationGroup[]>([]);

  // Push & PWA states
  const [isIosDevice, setIsIosDevice] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushFeedback, setPushFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Sync data from appStore
  useEffect(() => {
    const sync = () => {
      setAuth(appStore.getAuth());
      setCourses(appStore.getCourses());
      setGroups(appStore.getPresentationGroups());
    };
    sync();
    const unsub = appStore.subscribe(sync);
    return () => unsub();
  }, []);

  // Detect iOS, standalone PWA mode, beforeinstallprompt, and Service Worker push status
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ua = window.navigator.userAgent || '';
    const ios =
      /iPad|iPhone|iPod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    setIsIosDevice(ios);

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
    setIsStandalone(standalone);

    const supported =
      'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    setPushSupported(supported);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(async (reg) => {
          if ('pushManager' in reg) {
            const sub = await reg.pushManager.getSubscription();
            setPushSubscribed(Boolean(sub));
          }
        })
        .catch(() => {
          // Abaikan diam-diam pada lingkungan non-HTTPS / browser terbatas
        });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  // Re-bind existing push subscription whenever logged-in user (NIM) changes
  useEffect(() => {
    if (!pushSubscribed || !auth?.nim || !('serviceWorker' in navigator)) return;

    navigator.serviceWorker.ready
      .then(async (reg) => {
        const sub = await reg.pushManager.getSubscription();
        if (!sub) return;
        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscription: sub.toJSON(),
            nim: auth.nim,
            name: auth.name,
            role: auth.role,
          }),
        });
      })
      .catch(() => {});
  }, [pushSubscribed, auth?.nim, auth?.name, auth?.role]);

  const allDailyNotifications = useMemo(
    () => buildDailyNotifications(courses, groups),
    [courses, groups]
  );

  const userNotifications = useMemo(
    () => getNotificationsForUser(allDailyNotifications, auth?.nim),
    [allDailyNotifications, auth?.nim]
  );

  const adminGroupPreview = useMemo(() => {
    if (auth?.role !== 'ADMIN') return [];
    return allDailyNotifications.filter((n) => n.audience.type === 'NIMS');
  }, [allDailyNotifications, auth?.role]);

  const badgeCount =
    auth?.role === 'ADMIN'
      ? allDailyNotifications.length
      : userNotifications.length;

  const handleEnablePush = async () => {
    setPushFeedback(null);

    if (!pushSupported) {
      if (isIosDevice && !isStandalone) {
        setPushFeedback({
          type: 'info',
          text: 'Di iPhone, tambahkan web ini ke Layar Utama lewat Safari terlebih dahulu agar notifikasi iOS aktif.',
        });
      } else {
        setPushFeedback({
          type: 'error',
          text: 'Browser ini belum mendukung Web Push Notification.',
        });
      }
      return;
    }

    const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidPublicKey) {
      setPushFeedback({
        type: 'info',
        text: 'VAPID public key server belum dipasang. Notifikasi dalam aplikasi tetap aktif.',
      });
      return;
    }

    setPushBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setPushFeedback({
          type: 'error',
          text: 'Izin notifikasi ditolak. Aktifkan izin notifikasi di pengaturan browser/HP Anda.',
        });
        setPushBusy(false);
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
      }

      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: sub.toJSON(),
          nim: auth?.nim,
          name: auth?.name,
          role: auth?.role,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Gagal menyimpan langganan notifikasi.');
      }

      setPushSubscribed(true);
      setPushFeedback({
        type: 'success',
        text: auth?.nim
          ? `Notifikasi aktif untuk NIM ${auth.nim}. Pengingat otomatis akan dikirim pukul 19.00 WIB.`
          : 'Notifikasi jadwal umum aktif pukul 19.00 WIB. Login NIM agar menerima pengingat kelompok Anda.',
      });
    } catch (err) {
      setPushFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Gagal mengaktifkan notifikasi push. Coba lagi.',
      });
    } finally {
      setPushBusy(false);
    }
  };

  const handleDisablePush = async () => {
    setPushBusy(true);
    setPushFeedback(null);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setPushSubscribed(false);
      setPushFeedback({
        type: 'info',
        text: 'Notifikasi push pada perangkat ini telah dinonaktifkan.',
      });
    } catch {
      setPushFeedback({
        type: 'error',
        text: 'Gagal menonaktifkan notifikasi perangkat.',
      });
    } finally {
      setPushBusy(false);
    }
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const renderNotifCard = (item: ScheduledNotification, extraTag?: string) => {
    const isUrgent = item.priority === 'urgent';
    const isGroup = item.audience.type === 'NIMS';

    return (
      <Link
        key={item.id}
        href={item.url}
        onClick={() => setOpen(false)}
        className={`block p-4 rounded-2xl border transition-all hover:-translate-y-0.5 ${
          isUrgent
            ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
            : isGroup
            ? 'bg-[#FFFBF5] border-[#E7CFAF] hover:border-[#9A5B13]'
            : 'bg-white border-[#EAE0D5] hover:border-[#9A5B13]/60'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                isUrgent
                  ? 'bg-rose-600 text-white'
                  : isGroup
                  ? 'bg-[#9A5B13] text-white'
                  : 'bg-[#2B1609] text-amber-100'
              }`}
            >
              {isGroup ? <Users className="w-3 h-3" /> : <CalendarDays className="w-3 h-3" />}
              <span>{item.badge}</span>
            </span>
            {extraTag && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-600 tabular-nums">
                {extraTag}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-stone-400 tabular-nums shrink-0">
            <Clock className="w-3 h-3" />
            <span>{item.scheduledTimeLabel}</span>
          </span>
        </div>

        <h4 className="font-display font-bold text-xs sm:text-sm text-[#2C1A0E] mt-2 leading-snug">
          {item.title}
        </h4>
        <p className="text-xs text-stone-600 mt-1 leading-relaxed">{item.body}</p>

        <div className="mt-2.5 flex items-center text-[11px] font-bold text-[#9A5B13]">
          <span>Buka detail</span>
          <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
        </div>
      </Link>
    );
  };

  const buttonClass = `relative w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
    isHeroTheme
      ? 'border-white/25 text-white hover:bg-white/10'
      : 'border-[#E5D5C3] text-stone-600 hover:text-[#9A5B13] hover:border-[#9A5B13]/40 hover:bg-[#FDF3E6]'
  }`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buka Pusat Notifikasi"
        title="Notifikasi & Pengingat 19.00 WIB"
        className={buttonClass}
      >
        {pushSubscribed ? (
          <BellRing className="w-4 h-4" />
        ) : (
          <Bell className="w-4 h-4" />
        )}
        {badgeCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold tabular-nums flex items-center justify-center shadow-xs">
            {badgeCount > 9 ? '9+' : badgeCount}
          </span>
        )}
      </button>

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        labelledBy="notif-center-title"
        maxWidthClass="max-w-lg"
      >
        <div className="flex flex-col max-h-[88dvh]">
          {/* Header */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#EFE6DA] bg-[#FAF7F3]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#2B1609] text-amber-200 flex items-center justify-center shrink-0">
                <BellRing className="w-4 h-4" />
              </div>
              <div>
                <h3
                  id="notif-center-title"
                  className="font-display font-bold text-sm sm:text-base text-[#2C1A0E]"
                >
                  Pusat Notifikasi Kelas
                </h3>
                <p className="text-[11px] text-stone-500">
                  Pengingat otomatis setiap pukul <span className="font-bold tabular-nums">19.00 WIB</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup Pusat Notifikasi"
              className="w-8 h-8 rounded-full border border-[#E5D5C3] bg-white flex items-center justify-center text-stone-500 hover:bg-stone-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
            {/* Kartu Aktivasi Web Push & Install Aplikasi */}
            <div className="rounded-2xl border border-[#E6D3BC] bg-[#FDF7EF] p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Smartphone className="w-4 h-4 text-[#9A5B13] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[#2C1A0E]">
                      Notifikasi HP (Android &amp; iPhone)
                    </p>
                    <p className="text-[11px] text-stone-600 mt-0.5 leading-relaxed">
                      {auth?.nim
                        ? `Terhubung ke NIM ${auth.nim} — Anda hanya menerima pengingat kelompok Anda & jadwal kuliah besok.`
                        : 'Masuk dengan NIM agar pengingat presentasi H-3, H-2, dan H-1 (Makalah & PPT) terkirim tepat ke kelompok Anda.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Panduan khusus iPhone Safari (sebelum Add to Home Screen) */}
              {isIosDevice && !isStandalone && (
                <div className="p-3 rounded-xl bg-white border border-[#E8DDD1] text-[11px] text-stone-700 space-y-1">
                  <p className="font-bold text-[#2C1A0E] flex items-center gap-1.5">
                    <Share className="w-3.5 h-3.5 text-[#9A5B13]" />
                    <span>Cara Pasang &amp; Aktifkan Notifikasi di iPhone:</span>
                  </p>
                  <ol className="list-decimal list-inside space-y-0.5 text-stone-600">
                    <li>
                      Ketuk ikon <strong>Bagikan (Share)</strong> di bagian bawah Safari.
                    </li>
                    <li>
                      Pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                    </li>
                    <li>
                      Buka ikon <strong>HK A 2025</strong> dari Layar Utama, lalu aktifkan notifikasi di sini.
                    </li>
                  </ol>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {pushSubscribed ? (
                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={handleDisablePush}
                    className="px-3.5 py-2 rounded-full border border-[#DFC9B1] bg-white text-stone-600 hover:text-rose-600 hover:border-rose-200 font-bold text-xs inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
                  >
                    <BellOff className="w-3.5 h-3.5" />
                    <span>{pushBusy ? 'Memproses...' : 'Nonaktifkan Push HP'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={handleEnablePush}
                    className="px-4 py-2 rounded-full bg-[#9A5B13] hover:bg-[#7A460C] text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-[0_2px_8px_rgba(154,91,19,0.22)] transition-colors disabled:opacity-60"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>{pushBusy ? 'Mengaktifkan...' : 'Aktifkan Notifikasi 19.00 WIB'}</span>
                  </button>
                )}

                {installPrompt && !isStandalone && (
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    className="px-3.5 py-2 rounded-full bg-[#2B1609] hover:bg-[#462511] text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-amber-300" />
                    <span>Pasang Aplikasi</span>
                  </button>
                )}
              </div>

              {pushFeedback && (
                <div
                  className={`p-2.5 rounded-xl text-[11px] font-semibold flex items-start gap-2 ${
                    pushFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : pushFeedback.type === 'error'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-amber-50 text-[#7A460C] border border-amber-200'
                  }`}
                >
                  {pushFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  )}
                  <span>{pushFeedback.text}</span>
                </div>
              )}
            </div>

            {/* Daftar Notifikasi Hari Ini untuk Pengguna */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  Pengingat Aktif Hari Ini
                </h4>
                <span className="text-[11px] font-bold text-[#9A5B13] tabular-nums">
                  {userNotifications.length} item
                </span>
              </div>

              {userNotifications.length === 0 ? (
                <div className="text-center py-8 px-4 rounded-2xl border border-dashed border-[#E5D5C3] bg-[#FAF7F3]">
                  <Bell className="w-7 h-7 mx-auto text-stone-300 mb-2" />
                  <p className="text-xs font-bold text-[#2C1A0E]">
                    Belum ada pengingat khusus hari ini.
                  </p>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Pengingat presentasi (H-3, H-2, H-1) dan jadwal kuliah besok akan muncul
                    otomatis di sini dan melalui notifikasi HP pukul 19.00 WIB.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {userNotifications.map((item) => renderNotifCard(item))}
                </div>
              )}
            </div>

            {/* Pratinjau Admin: Pengingat Kelompok yang dijadwalkan hari ini */}
            {auth?.role === 'ADMIN' && adminGroupPreview.length > 0 && (
              <div className="pt-3 border-t border-[#EFE6DA]">
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#9A5B13]">
                    Pratinjau Admin • Antrean Notif Kelompok (19.00 WIB)
                  </h4>
                  <span className="text-[11px] font-bold text-stone-500 tabular-nums">
                    {adminGroupPreview.length} kelompok
                  </span>
                </div>
                <div className="space-y-2.5">
                  {adminGroupPreview.map((item) =>
                    renderNotifCard(
                      item,
                      item.audience.type === 'NIMS'
                        ? `${item.audience.nims.length} NIM tujuan`
                        : undefined
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </ModalDialog>
    </>
  );
}
