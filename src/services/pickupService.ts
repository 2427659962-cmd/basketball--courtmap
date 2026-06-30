import { ensureAuth, getUserId } from '@/lib/auth';
import { getSupabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/config';
import type { PickupGame, PickupGameRow } from '@/types/database';

const MOCK_GAMES: PickupGame[] = [
  { id: 'mock-1', type: '3v3 全场', playerCount: 4, targetPlayers: 6, missing: 2, createdByMe: false, joinedByMe: false },
  { id: 'mock-2', type: '半场斗牛', playerCount: 3, targetPlayers: 4, missing: 1, createdByMe: false, joinedByMe: false },
];

async function enrichGames(rows: PickupGameRow[]): Promise<PickupGame[]> {
  const supabase = getSupabase()!;
  const userId = await getUserId();
  const games: PickupGame[] = [];

  for (const row of rows) {
    const { count } = await supabase
      .from('pickup_participants')
      .select('*', { count: 'exact', head: true })
      .eq('game_id', row.id);

    const playerCount = count ?? 0;
    const { data: myJoin } = userId
      ? await supabase
          .from('pickup_participants')
          .select('user_id')
          .eq('game_id', row.id)
          .eq('user_id', userId)
          .maybeSingle()
      : { data: null };

    games.push({
      id: row.id,
      type: row.game_type,
      playerCount,
      targetPlayers: row.target_players,
      missing: Math.max(0, row.target_players - playerCount),
      createdByMe: userId === row.created_by,
      joinedByMe: !!myJoin,
    });
  }
  return games;
}

export async function fetchPickupGames(courtId: string): Promise<PickupGame[]> {
  if (!isSupabaseConfigured) return MOCK_GAMES;

  await ensureAuth();
  const supabase = getSupabase()!;

  const { data, error } = await supabase
    .from('pickup_games')
    .select('*')
    .eq('court_id', courtId)
    .in('status', ['open', 'full'])
    .order('created_at', { ascending: false });

  if (error || !data?.length) return [];

  return enrichGames(data as PickupGameRow[]);
}

export async function joinPickupGame(gameId: string): Promise<boolean> {
  if (!isSupabaseConfigured) return true;

  const userId = await ensureAuth();
  if (!userId) return false;

  const supabase = getSupabase()!;
  const { error } = await supabase.from('pickup_participants').insert({
    game_id: gameId,
    user_id: userId,
  });

  return !error;
}

export async function createPickupGame(
  courtId: string,
  gameType: string,
  targetPlayers: number
): Promise<boolean> {
  if (!isSupabaseConfigured) return false;

  const userId = await ensureAuth();
  if (!userId) return false;

  const supabase = getSupabase()!;
  const { data, error } = await supabase
    .from('pickup_games')
    .insert({
      court_id: courtId,
      game_type: gameType,
      target_players: targetPlayers,
      created_by: userId,
    })
    .select('id')
    .single();

  if (error || !data) return false;

  await supabase.from('pickup_participants').insert({
    game_id: data.id,
    user_id: userId,
  });

  return true;
}

export function subscribeToPickupGames(courtId: string, onChange: () => void): (() => void) | null {
  const supabase = getSupabase();
  if (!supabase) return null;

  const channel = supabase
    .channel(`pickup_${courtId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'pickup_games', filter: `court_id=eq.${courtId}` },
      onChange
    )
    .on('postgres_changes', { event: '*', schema: 'public', table: 'pickup_participants' }, onChange)
    .subscribe();

  return () => supabase.removeChannel(channel);
}
