import { Course, PresentationGroup } from '@/lib/types';

export const INDONESIAN_DAYS = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export interface WibDateParts {
  ymd: string;
  tomorrowYmd: string;
  hour: number;
  minute: number;
  dayIndex: number;
  dayName: string;
  tomorrowDayName: string;
}

export type NotificationKind =
  | 'GROUP_H3'
  | 'GROUP_H2'
  | 'GROUP_H1'
  | 'CLASS_SCHEDULE_H1';

export type NotificationAudience =
  | { type: 'ALL' }
  | { type: 'NIMS'; nims: string[] };

export interface ScheduledNotification {
  id: string;
  kind: NotificationKind;
  badge: string;
  title: string;
  body: string;
  url: string;
  courseId?: string;
  courseName?: string;
  groupId?: string;
  groupNumber?: number;
  audience: NotificationAudience;
  scheduledTimeLabel: string;
  priority: 'urgent' | 'normal';
}

export function getWibDateParts(date: Date = new Date()): WibDateParts {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const getPart = (type: string) => parts.find((p) => p.type === type)?.value || '00';

  const year = Number(getPart('year'));
  const month = Number(getPart('month'));
  const day = Number(getPart('day'));
  const hour = Number(getPart('hour')) % 24;
  const minute = Number(getPart('minute'));

  const ymd = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const todayUtc = new Date(Date.UTC(year, month - 1, day));
  const dayIndex = todayUtc.getUTCDay();

  const tomorrowUtc = new Date(todayUtc.getTime() + 86400000);
  const tomorrowYmd = `${tomorrowUtc.getUTCFullYear()}-${String(
    tomorrowUtc.getUTCMonth() + 1
  ).padStart(2, '0')}-${String(tomorrowUtc.getUTCDate()).padStart(2, '0')}`;
  const tomorrowDayIndex = tomorrowUtc.getUTCDay();

  return {
    ymd,
    tomorrowYmd,
    hour,
    minute,
    dayIndex,
    dayName: INDONESIAN_DAYS[dayIndex],
    tomorrowDayName: INDONESIAN_DAYS[tomorrowDayIndex],
  };
}

export function diffDaysYmd(fromYmd: string, toYmd: string): number | null {
  const fromParts = fromYmd.split('-').map(Number);
  const toParts = toYmd.split('-').map(Number);
  if (
    fromParts.length !== 3 ||
    toParts.length !== 3 ||
    fromParts.some(Number.isNaN) ||
    toParts.some(Number.isNaN)
  ) {
    return null;
  }
  const fromMs = Date.UTC(fromParts[0], fromParts[1] - 1, fromParts[2]);
  const toMs = Date.UTC(toParts[0], toParts[1] - 1, toParts[2]);
  return Math.round((toMs - fromMs) / 86400000);
}

export function formatIndoDate(ymd: string): string {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return ymd;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const dayName = INDONESIAN_DAYS[dt.getUTCDay()];
  const monthName = INDONESIAN_MONTHS[dt.getUTCMonth()];
  return `${dayName}, ${dt.getUTCDate()} ${monthName} ${dt.getUTCFullYear()}`;
}

export function parseStartMinutes(timeStr?: string): number {
  if (!timeStr) return 9999;
  const match = timeStr.match(/(\d{1,2})[:.](\d{2})/);
  if (!match) return 9999;
  return Number(match[1]) * 60 + Number(match[2]);
}

/**
 * Menghasilkan daftar notifikasi otomatis untuk jam 19:00 WIB:
 * 1. Pengingat H-3, H-2, dan H-1 (Makalah & PPT) khusus untuk anggota kelompok (by NIM).
 * 2. Pengingat umum H-1 jadwal perkuliahan besok (mata kuliah, jam, ruang) untuk semua mahasiswa.
 */
export function buildDailyNotifications(
  courses: Course[],
  presentationGroups: PresentationGroup[],
  now: Date = new Date()
): ScheduledNotification[] {
  const wib = getWibDateParts(now);
  const courseById = new Map(courses.map((c) => [c.id, c]));
  const results: ScheduledNotification[] = [];

  // 1. Notifikasi Khusus Kelompok Presentasi (H-3, H-2, H-1)
  for (const grp of presentationGroups || []) {
    if (grp.isDone || !grp.presentationDate) continue;
    const cleanNims = (grp.memberNims || []).map((n) => n.trim()).filter(Boolean);
    if (cleanNims.length === 0) continue;

    const course = courseById.get(grp.courseId);
    if (!course) continue;

    const diff = diffDaysYmd(wib.ymd, grp.presentationDate);
    if (diff !== 3 && diff !== 2 && diff !== 1) continue;

    const dateLabel = formatIndoDate(grp.presentationDate);
    const topicPart = grp.topic?.trim() ? ` — "${grp.topic.trim()}"` : '';

    if (diff === 1) {
      results.push({
        id: `notif-grp-h1-${grp.id}-${wib.ymd}`,
        kind: 'GROUP_H1',
        badge: 'H-1 • Makalah & PPT',
        title: `Kumpulkan Makalah & PPT • ${course.name}`,
        body: `Besok (${dateLabel}, ${course.time}) giliran Kelompok ${grp.groupNumber}${topicPart} presentasi. Segera kumpulkan tugas Makalah & PPT Anda!`,
        url: `/mata-kuliah/${course.id}`,
        courseId: course.id,
        courseName: course.name,
        groupId: grp.id,
        groupNumber: grp.groupNumber,
        audience: { type: 'NIMS', nims: cleanNims },
        scheduledTimeLabel: '19:00 WIB',
        priority: 'urgent',
      });
    } else if (diff === 2) {
      results.push({
        id: `notif-grp-h2-${grp.id}-${wib.ymd}`,
        kind: 'GROUP_H2',
        badge: 'H-2 Presentasi',
        title: `Pengingat H-2 Presentasi • ${course.name}`,
        body: `2 hari lagi (${dateLabel}) giliran Kelompok ${grp.groupNumber}${topicPart} tampil. Pastikan draf makalah dan slide PPT sudah siap.`,
        url: `/mata-kuliah/${course.id}`,
        courseId: course.id,
        courseName: course.name,
        groupId: grp.id,
        groupNumber: grp.groupNumber,
        audience: { type: 'NIMS', nims: cleanNims },
        scheduledTimeLabel: '19:00 WIB',
        priority: 'normal',
      });
    } else if (diff === 3) {
      results.push({
        id: `notif-grp-h3-${grp.id}-${wib.ymd}`,
        kind: 'GROUP_H3',
        badge: 'H-3 Presentasi',
        title: `Pengingat H-3 Presentasi • ${course.name}`,
        body: `3 hari lagi (${dateLabel}) giliran Kelompok ${grp.groupNumber}${topicPart} presentasi. Mulai koordinasi anggota kelompok Anda.`,
        url: `/mata-kuliah/${course.id}`,
        courseId: course.id,
        courseName: course.name,
        groupId: grp.id,
        groupNumber: grp.groupNumber,
        audience: { type: 'NIMS', nims: cleanNims },
        scheduledTimeLabel: '19:00 WIB',
        priority: 'normal',
      });
    }
  }

  // 2. Notifikasi Umum H-1 Perkuliahan Besok (19:00 WIB)
  const tomorrowCourses = (courses || [])
    .filter((c) => (c.day || '').trim().toLowerCase() === wib.tomorrowDayName.toLowerCase())
    .sort((a, b) => parseStartMinutes(a.time) - parseStartMinutes(b.time));

  if (tomorrowCourses.length > 0) {
    const courseSummary = tomorrowCourses
      .map((c) => `${c.name} (${c.time}${c.room ? `, ${c.room}` : ''})`)
      .join(' • ');

    results.push({
      id: `notif-class-h1-${wib.tomorrowYmd}`,
      kind: 'CLASS_SCHEDULE_H1',
      badge: `Jadwal Besok (${wib.tomorrowDayName})`,
      title: `Pengingat Kuliah Besok • ${wib.tomorrowDayName}`,
      body: `Besok ada ${tomorrowCourses.length} mata kuliah: ${courseSummary}.`,
      url: '/portal#jadwal-seminggu',
      audience: { type: 'ALL' },
      scheduledTimeLabel: '19:00 WIB',
      priority: 'normal',
    });
  }

  return results;
}

/**
 * Filter notifikasi yang relevan untuk pengguna aktif (berdasarkan NIM).
 * Pengingat kelompok hanya muncul untuk NIM anggota kelompok tersebut.
 */
export function getNotificationsForUser(
  notifications: ScheduledNotification[],
  userNim?: string
): ScheduledNotification[] {
  const cleanNim = (userNim || '').trim();
  return notifications.filter((n) => {
    if (n.audience.type === 'ALL') return true;
    if (!cleanNim) return false;
    return n.audience.nims.includes(cleanNim);
  });
}

/**
 * Mendapatkan status countdown label untuk badge pada kartu kelompok presentasi.
 */
export function getGroupCountdownInfo(
  presentationDate?: string,
  isDone?: boolean,
  now: Date = new Date()
): {
  label: string;
  tone: 'done' | 'today' | 'urgent' | 'soon' | 'upcoming' | 'past' | 'unset';
  diffDays: number | null;
} {
  if (isDone) {
    return { label: 'Sudah Presentasi', tone: 'done', diffDays: null };
  }
  if (!presentationDate) {
    return { label: 'Jadwal Belum Diatur', tone: 'unset', diffDays: null };
  }
  const wib = getWibDateParts(now);
  const diff = diffDaysYmd(wib.ymd, presentationDate);
  if (diff === null) {
    return { label: 'Jadwal Belum Diatur', tone: 'unset', diffDays: null };
  }
  if (diff === 0) return { label: 'Presentasi Hari Ini', tone: 'today', diffDays: 0 };
  if (diff === 1) return { label: 'H-1 • Kumpulkan Makalah & PPT', tone: 'urgent', diffDays: 1 };
  if (diff === 2) return { label: 'H-2 • Notif Pengingat Aktif', tone: 'soon', diffDays: 2 };
  if (diff === 3) return { label: 'H-3 • Notif Pengingat Aktif', tone: 'soon', diffDays: 3 };
  if (diff > 3) return { label: `H-${diff}`, tone: 'upcoming', diffDays: diff };
  return { label: 'Terlewat', tone: 'past', diffDays: diff };
}
