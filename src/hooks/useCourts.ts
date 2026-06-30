import { useCallback, useEffect, useState } from 'react';
import type { Court } from '@/data/courts';
import { getHeatFromCount } from '@/data/courts';
import {
  fetchCourtsByCity,
  getMyActiveCheckInCourtId,
  refreshLiveCounts,
  subscribeToCheckIns,
  isSupabaseConfigured,
} from '@/services/courtService';

export function useCourts(initialCity = '上海') {
  const [city, setCity] = useState(initialCity);
  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [liveMode, setLiveMode] = useState(isSupabaseConfigured);
  const [myCheckInCourtId, setMyCheckInCourtId] = useState<string | null>(null);
  const [liveCounts, setLiveCounts] = useState<Record<string, number>>({});

  const loadCourts = useCallback(async (targetCity: string) => {
    setLoading(true);
    const data = await fetchCourtsByCity(targetCity);
    setCourts(data);
    setLiveMode(isSupabaseConfigured);

    if (isSupabaseConfigured) {
      const ids = data.map(c => c.id);
      const [counts, activeId] = await Promise.all([
        refreshLiveCounts(ids),
        getMyActiveCheckInCourtId(),
      ]);
      setLiveCounts(counts);
      setMyCheckInCourtId(activeId);
    }

    setLoading(false);
  }, []);

  const changeCity = useCallback(
    (nextCity: string) => {
      if (nextCity === city) return;
      setCity(nextCity);
      loadCourts(nextCity);
    },
    [city, loadCourts]
  );

  const refreshCounts = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const ids = courts.map(c => c.id);
    const [counts, activeId] = await Promise.all([
      refreshLiveCounts(ids),
      getMyActiveCheckInCourtId(),
    ]);
    setLiveCounts(counts);
    setMyCheckInCourtId(activeId);
  }, [courts]);

  useEffect(() => {
    loadCourts(city);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const unsub = subscribeToCheckIns(() => {
      refreshCounts();
    });
    return () => unsub?.();
  }, [refreshCounts]);

  const courtsWithLiveCounts = courts.map(c => {
    const count = liveCounts[c.id] ?? c.onlineCount;
    return { ...c, onlineCount: count, heatLevel: getHeatFromCount(count) };
  });

  return {
    city,
    courts: courtsWithLiveCounts,
    loading,
    liveMode,
    myCheckInCourtId,
    changeCity,
    reload: () => loadCourts(city),
    refreshCounts,
    setMyCheckInCourtId,
  };
}
