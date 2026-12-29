import { NextRequest, NextResponse } from 'next/server';
import * as webpush from 'web-push';
import { INITIAL_COURSES } from '@/lib/initialData';
import { Course, PresentationGroup } from '@/lib/types';
import { buildDailyNotifications, getWibDateParts } from '@/lib/notifications';
import {
  getServerSupabase,
  loadPushSubscriptions,
  savePushSubscriptions,
  StoredPushSubscription,
} from '@/lib/pushStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function mapCourseRow(row: Record<string, unknown>): Course {
  return {
    id: String(row.id || ''),
    code: String(row.code || ''),
    name: String(row.name || ''),
    dosen: String(row.dosen || ''),
    room: String(row.room || ''),
    day: String(row.day || ''),
    time: String(row.time || ''),
    sks: Number(row.sks || 2),
    semester: Number(row.semester || 3),
    pjNims: Array.isArray(row.pj_nims) ? row.pj_nims.map(String) : [],
    description: typeof row.description === 'string' ? row.description : '',
    driveLink: typeof row.drive_link === 'string' ? row.drive_link : undefined,
    rpsLink: typeof row.rps_link === 'string' ? row.rps_link : undefined,
  };
}

export async function GET(req: NextRequest) {
  try {
    // Validasi opsional CRON_SECRET (otomatis dikirim Vercel Cron lewat header Authorization)
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret) {
      const authHeader = req.headers.get('authorization');
      if (authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const dryRun = req.nextUrl.searchParams.get('dryRun') === '1';
    const sb = getServerSupabase();

    // 1. Muat mata kuliah aktif dari Supabase (fallback ke INITIAL_COURSES)
    const { data: courseRows } = await sb.from('courses').select('*');
    const courses: Course[] =
      Array.isArray(courseRows) && courseRows.length > 0
        ? courseRows.map((r) => mapCourseRow(r as Record<string, unknown>))
        : INITIAL_COURSES;

    // 2. Muat kelompok presentasi dari baris metadata Supabase
    const { data: grpRow } = await sb
      .from('announcements')
      .select('content')
      .eq('id', 'SYS_PRESENTATION_GROUPS')
      .maybeSingle();

    let presentationGroups: PresentationGroup[] = [];
    if (grpRow?.content) {
      try {
        const parsed = JSON.parse(grpRow.content);
        if (Array.isArray(parsed)) presentationGroups = parsed;
      } catch {
        presentationGroups = [];
      }
    }

    // 3. Hitung daftar notifikasi hari ini (berdasarkan tanggal WIB Asia/Jakarta)
    const wib = getWibDateParts(new Date());
    const notifications = buildDailyNotifications(courses, presentationGroups, new Date());

    // 4. Muat seluruh perangkat yang berlangganan Web Push
    const subscriptions = await loadPushSubscriptions();

    if (dryRun) {
      return NextResponse.json({
        ok: true,
        dryRun: true,
        wib,
        totalNotifications: notifications.length,
        totalSubscribers: subscriptions.length,
        notifications,
      });
    }

    const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
    const vapidSubject =
      process.env.VAPID_SUBJECT || 'mailto:admin@kelas-hk-a-uinssc-2025.vercel.app';

    if (!vapidPublic || !vapidPrivate) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'NEXT_PUBLIC_VAPID_PUBLIC_KEY dan VAPID_PRIVATE_KEY belum dikonfigurasi di environment variables.',
          wib,
          totalNotifications: notifications.length,
          totalSubscribers: subscriptions.length,
        },
        { status: 500 }
      );
    }

    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    let sent = 0;
    let failed = 0;
    const expiredEndpoints = new Set<string>();

    for (const notif of notifications) {
      let targetSubs: StoredPushSubscription[] = [];

      if (notif.audience.type === 'ALL') {
        targetSubs = subscriptions;
      } else {
        const targetNimSet = new Set(notif.audience.nims.map((n) => n.trim()));
        targetSubs = subscriptions.filter(
          (sub) => sub.nim && targetNimSet.has(sub.nim.trim())
        );
      }

      const payload = JSON.stringify({
        title: notif.title,
        body: notif.body,
        url: notif.url,
        tag: notif.id,
      });

      await Promise.all(
        targetSubs.map(async (sub) => {
          if (expiredEndpoints.has(sub.endpoint)) return;
          try {
            await webpush.sendNotification(
              {
                endpoint: sub.endpoint,
                keys: sub.keys,
              },
              payload
            );
            sent += 1;
          } catch (err: unknown) {
            failed += 1;
            const statusCode =
              typeof err === 'object' && err !== null && 'statusCode' in err
                ? Number((err as { statusCode?: number }).statusCode)
                : 0;
            if (statusCode === 404 || statusCode === 410) {
              expiredEndpoints.add(sub.endpoint);
            }
          }
        })
      );
    }

    if (expiredEndpoints.size > 0) {
      const cleaned = subscriptions.filter((s) => !expiredEndpoints.has(s.endpoint));
      await savePushSubscriptions(cleaned);
    }

    return NextResponse.json({
      ok: true,
      wib,
      totalNotifications: notifications.length,
      totalSubscribers: subscriptions.length,
      sent,
      failed,
      pruned: expiredEndpoints.size,
    });
  } catch (err) {
    console.error('GET /api/cron/notifications error:', err);
    return NextResponse.json(
      { ok: false, error: 'Gagal memproses cron notifikasi.' },
      { status: 500 }
    );
  }
}
