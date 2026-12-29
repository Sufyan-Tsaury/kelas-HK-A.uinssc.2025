import { createClient } from '@supabase/supabase-js';

export interface StoredPushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  nim?: string;
  name?: string;
  role?: string;
  userAgent?: string;
  updatedAt: string;
}

const PUSH_ROW_ID = 'SYS_PUSH_SUBSCRIPTIONS';
const PUSH_ROW_CATEGORY = 'SISTEM_PUSH_SUBSCRIPTIONS';

export function getServerSupabase() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mndlahushhtjnrmwlckn.supabase.co';
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1uZGxhaHVzaGh0am5ybXdsY2tuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MzY3NjgsImV4cCI6MjExMjAxMjc2OH0.oxHU6e9t0ZL1IGH8cZg8t8CIjhyBKJsouytOsO-3zmY';

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function loadPushSubscriptions(): Promise<StoredPushSubscription[]> {
  const sb = getServerSupabase();
  const { data, error } = await sb
    .from('announcements')
    .select('content')
    .eq('id', PUSH_ROW_ID)
    .maybeSingle();

  if (error || !data?.content) {
    return [];
  }

  try {
    const parsed = JSON.parse(data.content);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is StoredPushSubscription =>
        Boolean(item && typeof item.endpoint === 'string' && item.keys?.p256dh && item.keys?.auth)
    );
  } catch {
    return [];
  }
}

export async function savePushSubscriptions(
  subs: StoredPushSubscription[]
): Promise<{ ok: boolean; error?: string }> {
  const sb = getServerSupabase();
  const { error } = await sb.from('announcements').upsert({
    id: PUSH_ROW_ID,
    title: 'Sistem Push Subscriptions',
    content: JSON.stringify(subs),
    category: PUSH_ROW_CATEGORY,
    author: 'Sistem',
    date: new Date().toISOString().split('T')[0],
    pinned: false,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}
