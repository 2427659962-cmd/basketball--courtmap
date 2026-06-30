import { CITY_COURTS } from '@/data/courts';
import type { Court } from '@/data/courts';
import { getHeatFromCount } from '@/data/courts';
import { CHECKIN_DURATION_HOURS, isSupabaseConfigured } from '@/lib/config';
import { ensureAuth, getUserId } from '@/lib/auth';
import { getSupabase } from '@/lib/supabase';
import type { CourtRow, CreateCourtInput } from '@/types/database';
import { rowToCourt } from '@/types/database';

export { isSupabaseConfigured };

async function fetchLiveCounts(): Promise<Record<string, number>> {
  const supabase = getSupabase();
  if (!supabase) return {};

  const { data, error } = await supabase
    .from('check_ins')
    .select('court_id')
    .gt('expires_at', new Date().toISOString());

  if (error || !data) return {};

  const counts: Record<string, number> = {};
  for (const row of data) {
    counts[row.court_id] = (counts[row.court_id] ?? 0) + 1;
  }
  return counts;
}

export async function fetchCourtsByCity(city: string): Promise<Court[]> {
  if (!isSupabaseConfigured) {
    return (CITY_COURTS[city] ?? CITY_COURTS['上海']).map(c => ({
      ...c,
      heatLevel: getHeatFromCount(c.onlineCount),
    }));
  }

  await ensureAuth();
  const supabase = getSupabase()!;

  const [{ data: rows, error }, counts] = await Promise.all([
    supabase
      .from('courts')
      .select('*')
      .eq('city', city)
      .eq('status', 'approved')
      .order('created_at', { ascending: true }),
    fetchLiveCounts(),
  ]);

  if (error) {
    console.error('[courts] fetch failed:', error.message);
    return CITY_COURTS[city] ?? CITY_COURTS['上海'];
  }

  return (rows as CourtRow[]).map(row => rowToCourt(row, counts[row.id] ?? 0));
}

export async function createCourt(input: CreateCourtInput): Promise<Court | null> {
  if (!isSupabaseConfigured) return null;

  const userId = await ensureAuth();
  if (!userId) return null;

  const supabase = getSupabase()!;
  const { data, error } = await supabase
    .from('courts')
    .insert({
      city: input.city,
      name: input.name,
      address: input.address,
      lat: input.lat,
      lng: input.lng,
      is_free: input.isFree,
      courts_count: 1,
      surface: input.surface,
      lighting: input.lighting,
      open_hours: input.openHours,
      tags: input.tags,
      photos: input.photos ?? [],
      user_submitted: true,
      status: 'approved',
      submitted_by: userId,
    })
    .select('*')
    .single();

  if (error || !data) {
    console.error('[courts] create failed:', error?.message);
    return null;
  }

  return rowToCourt(data as CourtRow, 0);
}

// ─── Photo Upload ──────────────────────────────────────────────

export async function uploadCourtPhoto(file: File): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  const supabase = getSupabase()!;
  const userId = await getUserId();
  const fileName = `${userId ?? 'anon'}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

  const { data, error } = await supabase.storage
    .from('court-photos')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error || !data) {
    console.error('[photos] upload failed:', error?.message);
    return null;
  }

  const { data: urlData } = supabase.storage
    .from('court-photos')
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}

export async function updateCourtPhotos(courtId: string, photos: string[]): Promise<boolean> {
  if (!isSupabaseConfigured) return false;

  const supabase = getSupabase()!;
  const { error } = await supabase
    .from('courts')
    .update({ photos })
    .eq('id', courtId);

  if (error) {
    console.error('[photos] update db failed:', error.message);
    return false;
  }
  return true;
}


export async function checkInToCourt(courtId: string): Promise<boolean> {
  if (!isSupabaseConfigured) return true;

  const userId = await ensureAuth();
  if (!userId) return false;

  const supabase = getSupabase()!;
  const expiresAt = new Date(Date.now() + CHECKIN_DURATION_HOURS * 60 * 60 * 1000).toISOString();

  // One active check-in per user — leave previous court first
  await supabase.from('check_ins').delete().eq('user_id', userId);

  const { error } = await supabase.from('check_ins').insert({
    court_id: courtId,
    user_id: userId,
    expires_at: expiresAt,
  });

  if (error) {
    console.error('[checkin] failed:', error.message);
    return false;
  }
  return true;
}

export async function getMyActiveCheckInCourtId(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  const userId = await getUserId();
  if (!userId) return null;

  const supabase = getSupabase()!;
  const { data } = await supabase
    .from('check_ins')
    .select('court_id')
    .eq('user_id', userId)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  return data?.court_id ?? null;
}

export function subscribeToCheckIns(onChange: () => void): (() => void) | null {
  const supabase = getSupabase();
  if (!supabase) return null;

  const channel = supabase
    .channel('check_ins_live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'check_ins' }, () => {
      onChange();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function refreshLiveCounts(courtIds: string[]): Promise<Record<string, number>> {
  if (!isSupabaseConfigured || courtIds.length === 0) return {};

  const supabase = getSupabase()!;
  const { data } = await supabase
    .from('check_ins')
    .select('court_id')
    .in('court_id', courtIds)
    .gt('expires_at', new Date().toISOString());

  const counts: Record<string, number> = {};
  for (const id of courtIds) counts[id] = 0;
  for (const row of data ?? []) {
    counts[row.court_id] = (counts[row.court_id] ?? 0) + 1;
  }
  return counts;
}
