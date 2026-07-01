import { useState, useCallback } from 'react';

// Supported cities and their coordinates for distance matching
const SUPPORTED_CITIES: { name: string; lat: number; lng: number }[] = [
  { name: '上海', lat: 31.2304, lng: 121.4737 },
  { name: '北京', lat: 39.9042, lng: 116.4074 },
  { name: '广州', lat: 23.1291, lng: 113.2644 },
  { name: '深圳', lat: 22.5431, lng: 114.0579 },
  { name: '成都', lat: 30.5728, lng: 104.0668 },
  { name: '杭州', lat: 30.2741, lng: 120.1551 },
  { name: '武汉', lat: 30.5928, lng: 114.3055 },
  { name: '南京', lat: 32.0603, lng: 118.7969 },
  { name: '西安', lat: 34.3416, lng: 108.9398 },
  { name: '重庆', lat: 29.563, lng: 106.5516 },
  { name: '沈阳', lat: 41.8057, lng: 123.4315 },
];

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestCity(lat: number, lng: number): string {
  let minDist = Infinity;
  let nearest = '上海';
  for (const city of SUPPORTED_CITIES) {
    const dist = haversineDistance(lat, lng, city.lat, city.lng);
    if (dist < minDist) {
      minDist = dist;
      nearest = city.name;
    }
  }
  return nearest;
}

async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=zh`
    );
    const data = await res.json();
    const addr = data.address;
    if (!addr) return null;
    // Try to extract city name
    const city =
      addr.city || addr.town || addr.county || addr.state || null;
    return city;
  } catch {
    return null;
  }
}

export interface GeolocationState {
  /** Detected latitude */
  lat: number | null;
  /** Detected longitude */
  lng: number | null;
  /** Matched supported city name */
  city: string | null;
  /** Whether location detection is in progress */
  loading: boolean;
  /** Error message if detection failed (null on success) */
  error: string | null;
  /** Whether location permission was denied */
  denied: boolean;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    lat: null,
    lng: null,
    city: null,
    loading: false,
    error: null,
    denied: false,
  });

  const clear = useCallback(() => {
    setState({
      lat: null,
      lng: null,
      city: null,
      loading: false,
      error: null,
      denied: false,
    });
  }, []);

  const detect = useCallback(async () => {
    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: '浏览器不支持定位',
        denied: false,
      }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null, denied: false }));

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 300000, // 5 min cache
        });
      });

      const { latitude, longitude } = position.coords;
      setState(prev => ({ ...prev, lat: latitude, lng: longitude }));

      // Try reverse geocoding first, fall back to distance matching
      const geoCodedCity = await reverseGeocode(latitude, longitude);
      const matchedCity = geoCodedCity
        ? SUPPORTED_CITIES.find(
            c => c.name === geoCodedCity || geoCodedCity.includes(c.name) || c.name.includes(geoCodedCity)
          )?.name ?? findNearestCity(latitude, longitude)
        : findNearestCity(latitude, longitude);

      setState({
        lat: latitude,
        lng: longitude,
        city: matchedCity,
        loading: false,
        error: null,
        denied: false,
      });
    } catch (err: any) {
      const denied = err?.code === 1; // PERMISSION_DENIED
      setState(prev => ({
        ...prev,
        loading: false,
        error: denied ? '定位权限被拒绝' : '无法获取位置',
        denied,
      }));
    }
  }, []);



  return { ...state, detect, clear };
}
