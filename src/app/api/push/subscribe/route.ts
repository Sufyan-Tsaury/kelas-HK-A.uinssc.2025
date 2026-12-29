import { NextRequest, NextResponse } from 'next/server';
import {
  loadPushSubscriptions,
  savePushSubscriptions,
  StoredPushSubscription,
} from '@/lib/pushStore';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sub = body?.subscription;

    if (
      !sub ||
      typeof sub.endpoint !== 'string' ||
      !sub.keys ||
      typeof sub.keys.p256dh !== 'string' ||
      typeof sub.keys.auth !== 'string'
    ) {
      return NextResponse.json(
        { error: 'Payload langganan push tidak valid.' },
        { status: 400 }
      );
    }

    const nim = typeof body.nim === 'string' ? body.nim.trim() || undefined : undefined;
    const name = typeof body.name === 'string' ? body.name.trim() || undefined : undefined;
    const role = typeof body.role === 'string' ? body.role.trim() || undefined : undefined;
    const userAgent = req.headers.get('user-agent')?.slice(0, 180) || undefined;

    const existing = await loadPushSubscriptions();
    const record: StoredPushSubscription = {
      endpoint: sub.endpoint,
      keys: {
        p256dh: sub.keys.p256dh,
        auth: sub.keys.auth,
      },
      nim,
      name,
      role,
      userAgent,
      updatedAt: new Date().toISOString(),
    };

    const next = [...existing.filter((item) => item.endpoint !== sub.endpoint), record];
    const saved = await savePushSubscriptions(next);

    if (!saved.ok) {
      return NextResponse.json(
        { error: saved.error || 'Gagal menyimpan langganan notifikasi.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      subscribed: true,
      nim: nim || null,
      totalSubscribers: next.length,
    });
  } catch (err) {
    console.error('POST /api/push/subscribe error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengaktifkan notifikasi.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const endpoint = typeof body?.endpoint === 'string' ? body.endpoint.trim() : '';

    if (!endpoint) {
      return NextResponse.json({ error: 'Endpoint wajib diisi.' }, { status: 400 });
    }

    const existing = await loadPushSubscriptions();
    const next = existing.filter((item) => item.endpoint !== endpoint);
    const saved = await savePushSubscriptions(next);

    if (!saved.ok) {
      return NextResponse.json(
        { error: saved.error || 'Gagal menghapus langganan notifikasi.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      unsubscribed: true,
      totalSubscribers: next.length,
    });
  } catch (err) {
    console.error('DELETE /api/push/subscribe error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menonaktifkan notifikasi.' },
      { status: 500 }
    );
  }
}
