import type { Court } from '@/data/courts';
import { getHeatFromCount } from '@/data/courts';

export interface CourtRow {
  id: string;
  legacy_id: string | null;
  city: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  is_free: boolean;
  courts_count: number;
  surface: Court['surface'];
  lighting: boolean;
  open_hours: string;
  tags: string[];
  photos: string[];
  user_submitted: boolean;
  status: string;
}

export interface PickupGameRow {
  id: string;
  court_id: string;
  game_type: string;
  target_players: number;
  created_by: string;
  status: string;
  created_at: string;
}

export function rowToCourt(row: CourtRow, onlineCount = 0): Court {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    isFree: row.is_free,
    onlineCount,
    courts: row.courts_count,
    surface: row.surface,
    lighting: row.lighting,
    heatLevel: getHeatFromCount(onlineCount),
    openHours: row.open_hours,
    tags: row.tags ?? [],
    photos: row.photos ?? [],
    userSubmitted: row.user_submitted,
  };
}

export interface CreateCourtInput {
  photos?: string[];
  city: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  isFree: boolean;
  surface: Court['surface'];
  lighting: boolean;
  openHours: string;
  tags: string[];
}

export interface PickupGame {
  id: string;
  type: string;
  playerCount: number;
  targetPlayers: number;
  missing: number;
  createdByMe: boolean;
  joinedByMe: boolean;
}
