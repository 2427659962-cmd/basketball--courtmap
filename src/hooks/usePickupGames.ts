import { useCallback, useEffect, useState } from 'react';
import type { PickupGame } from '@/types/database';
import {
  createPickupGame,
  fetchPickupGames,
  joinPickupGame,
  subscribeToPickupGames,
} from '@/services/pickupService';
import { isSupabaseConfigured } from '@/lib/config';

export function usePickupGames(courtId: string) {
  const [games, setGames] = useState<PickupGame[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setGames(await fetchPickupGames(courtId));
    setLoading(false);
  }, [courtId]);

  useEffect(() => {
    load();
    const unsub = subscribeToPickupGames(courtId, load);
    return () => unsub?.();
  }, [courtId, load]);

  const join = async (gameId: string) => {
    const ok = await joinPickupGame(gameId);
    if (ok) await load();
    return ok;
  };

  const create = async (gameType: string, targetPlayers: number) => {
    const ok = await createPickupGame(courtId, gameType, targetPlayers);
    if (ok) await load();
    return ok;
  };

  return {
    games,
    loading,
    liveMode: isSupabaseConfigured,
    join,
    create,
    reload: load,
  };
}
