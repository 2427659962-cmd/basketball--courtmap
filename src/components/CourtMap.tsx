import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import L from 'leaflet';
import { Court } from '@/data/courts';
import { CourtDetailCard } from './CourtDetailCard';
import { TopBar } from './TopBar';
import { CheckinToast } from './CheckinToast';
import { AddCourtModal } from './AddCourtModal';
import { MapPin, Plus, X, Locate } from 'lucide-react';
import { useCourts } from '@/hooks/useCourts';
import { useGeolocation } from '@/hooks/useGeolocation';
import { checkInToCourt, createCourt } from '@/services/courtService';

const CITY_COORDS: Record<string, [number, number]> = {
  '上海': [31.2304, 121.4737],
  '北京': [39.9042, 116.4074],
  '广州': [23.1291, 113.2644],
  '深圳': [22.5431, 114.0579],
  '成都': [30.5728, 104.0668],
  '杭州': [30.2741, 120.1551],
  '武汉': [30.5928, 114.3055],
  '南京': [32.0603, 118.7969],
  '西安': [34.3416, 108.9398],
  '重庆': [29.5630, 106.5516],
  '香港': [22.3193, 114.1694],
  '沈阳': [41.8057, 123.4315],
};

function createCourtIcon(court: Court, isSelected: boolean) {
  const heatClass = court.heatLevel;
  const countBadge =
    court.onlineCount > 0
      ? `<div class="court-marker-count">${court.onlineCount}</div>`
      : '';

  const pulses = `
    <div class="court-pulse court-pulse-1"></div>
    <div class="court-pulse court-pulse-2"></div>
  `;

  const userBadge = court.userSubmitted
    ? `<div class="court-marker-new-badge">NEW</div>`
    : '';

  const html = `
    <div class="court-marker-wrapper ${heatClass}${isSelected ? ' selected-wrapper' : ''}${court.userSubmitted ? ' user-submitted' : ''}">
      ${pulses}
      <div class="court-marker ${heatClass}${isSelected ? ' selected' : ''}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/>
          <path d="M12 3v18M3 12h18M6.34 6.34l11.32 11.32M17.66 6.34L6.34 17.66" stroke="currentColor" stroke-width="1.8"/>
        </svg>
      </div>
      ${countBadge}
      ${userBadge}
    </div>
  `;

  return L.divIcon({
    html,
    className: '',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

function attachMarker(
  map: L.Map,
  court: Court,
  markersRef: React.MutableRefObject<Record<string, L.Marker>>,
  setSelectedCourt: (c: Court) => void
) {
  if (markersRef.current[court.id]) return;
  const marker = L.marker([court.lat, court.lng], {
    icon: createCourtIcon(court, false),
  });

  marker.on('click', (e: L.LeafletMouseEvent) => {
    e.originalEvent?.stopPropagation();
    setSelectedCourt(court);
    try {
      map.flyTo([court.lat, court.lng], 15, { animate: true, duration: 0.65 });
      map.once('moveend', () => {
        const sz = map.getSize();
        map.panBy([0, sz.y * 0.15], { animate: true, duration: 0.35 });
      });
    } catch (err) {
      console.warn(err);
    }
  });

  marker.addTo(map);
  markersRef.current[court.id] = marker;
}

export function CourtMap() {
  const mapDivRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  const geo = useGeolocation();

  const {
    city,
    courts: activeCityCourts,
    liveMode,
    myCheckInCourtId,
    changeCity,
    reload,
    refreshCounts,
    setMyCheckInCourtId,
  } = useCourts(geo.city ?? '上海');

  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null);
  const [checkinCourts, setCheckinCourts] = useState<Record<string, boolean>>({});
  const [showCheckin, setShowCheckin] = useState<string | null>(null);
  const [recenterTarget, setRecenterTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const [extraCourts, setExtraCourts] = useState<Court[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [pickingLocation, setPickingLocation] = useState(false);
  const [pickedLocation, setPickedLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);

  const pickingRef = useRef(false);
  const onMapClickRef = useRef<(e: L.LeafletMouseEvent) => void>(() => {});

  const allCourts = useMemo(
    () => [...activeCityCourts, ...extraCourts],
    [activeCityCourts, extraCourts]
  );

  useEffect(() => {
    pickingRef.current = pickingLocation;
  }, [pickingLocation]);

  const [locateActive, setLocateActive] = useState(false);
  const [locationDismissed, setLocationDismissed] = useState(false);

  // When detection succeeds, switch city
  useEffect(() => {
    if (locateActive && geo.city && geo.city !== city) {
      handleCityChange(geo.city);
    }
  }, [geo.city, locateActive]);

  const handleLocate = useCallback(() => {
    if (locateActive) {
      setLocateActive(false);
      geo.clear();
      handleCityChange('上海');
    } else {
      setLocateActive(true);
      geo.detect();
    }
  }, [locateActive, geo]);  const handleLocationPicked = useCallback(async (lat: number, lng: number) => {
    let address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=zh`
      );
      const data = await res.json();
      if (data.address) {
        const parts = [
          data.address.road,
          data.address.suburb,
          data.address.neighbourhood,
          data.address.city || data.address.town || data.address.county,
        ].filter(Boolean);
        address = parts.length > 0 ? parts.join('，') : (data.display_name as string);
      }
    } catch {
      /* fallback */
    }
    setPickedLocation({ lat, lng, address });
    setPickingLocation(false);
    setAddModalOpen(true);
  }, []);

  onMapClickRef.current = (e: L.LeafletMouseEvent) => {
    if (pickingRef.current) {
      handleLocationPicked(e.latlng.lat, e.latlng.lng);
      return;
    }
    setSelectedCourt(null);
  };

  useEffect(() => {
    const container = mapDivRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [31.22, 121.46],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => onMapClickRef.current(e));
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    Object.values(markersRef.current).forEach(m => m.remove());
    markersRef.current = {};

    activeCityCourts.forEach(court =>
      attachMarker(map, court, markersRef, setSelectedCourt)
    );
  }, [activeCityCourts]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    extraCourts.forEach(court => {
      attachMarker(map, court, markersRef, setSelectedCourt);
    });
  }, [extraCourts]);

  useEffect(() => {
    allCourts.forEach(court => {
      const marker = markersRef.current[court.id];
      if (!marker) return;
      marker.setIcon(
        createCourtIcon(court, selectedCourt?.id === court.id)
      );
      marker.setZIndexOffset(selectedCourt?.id === court.id ? 1000 : 0);
    });
  }, [selectedCourt, allCourts]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !recenterTarget) return;
    map.flyTo([recenterTarget.lat, recenterTarget.lng], 15, { duration: 0.9 });
    map.once('moveend', () => {
      const sz = map.getSize();
      map.panBy([0, sz.y * 0.15], { animate: true, duration: 0.35 });
    });
  }, [recenterTarget]);

  const handleCheckin = useCallback(
    async (courtId: string) => {
      if (liveMode) {
        const ok = await checkInToCourt(courtId);
        if (!ok) return;
        setMyCheckInCourtId(courtId);
        await refreshCounts();
      } else {
        setCheckinCourts(prev => ({ ...prev, [courtId]: true }));
      }
      setShowCheckin(courtId);
      setTimeout(() => setShowCheckin(null), 3000);
    },
    [liveMode, refreshCounts, setMyCheckInCourtId]
  );

  const handleSearch = useCallback((court: Court) => {
    setSelectedCourt(court);
    setRecenterTarget({ lat: court.lat, lng: court.lng });
  }, []);

  const handleCityChange = useCallback((city: string) => {
    const map = mapRef.current;
    if (!map) return;

    setSelectedCourt(null);

    setExtraCourts(prev => {
      prev.forEach(c => {
        const m = markersRef.current[c.id];
        if (m) {
          m.remove();
          delete markersRef.current[c.id];
        }
      });
      return [];
    });

    changeCity(city);

    const centre = CITY_COORDS[city] ?? CITY_COORDS['上海'];
    map.flyTo(centre, 11, { animate: true, duration: 1.5 });
  }, [changeCity]);

  const handleAddCourt = useCallback(
    async (newCourt: Court) => {
      if (liveMode && pickedLocation) {
        const created = await createCourt({
          city,
          name: newCourt.name,
          address: newCourt.address,
          lat: pickedLocation.lat,
          lng: pickedLocation.lng,
          isFree: newCourt.isFree,
          surface: newCourt.surface,
          lighting: newCourt.lighting,
          openHours: newCourt.openHours,
          tags: newCourt.tags,
        });
        if (created) {
          await reload();
          setSelectedCourt(created);
          setRecenterTarget({ lat: created.lat, lng: created.lng });
          return;
        }
      }
      setExtraCourts(prev => [...prev, newCourt]);
      setTimeout(() => {
        setSelectedCourt(newCourt);
        setRecenterTarget({ lat: newCourt.lat, lng: newCourt.lng });
      }, 120);
    },
    [city, liveMode, pickedLocation, reload]
  );

  const handleRequestPick = useCallback(() => {
    setAddModalOpen(false);
    setTimeout(() => setPickingLocation(true), 280);
  }, []);

  const cancelPicking = useCallback(() => {
    setPickingLocation(false);
    setAddModalOpen(true);
  }, []);

  const currentCourt = selectedCourt
    ? allCourts.find(c => c.id === selectedCourt.id) ?? selectedCourt
    : null;

  const isDimmed = isSearchFocused || !!currentCourt;

  return (
    <div className="w-full h-full flex items-center justify-center bg-background p-5">
        {/* Location permission prompt */}
        {!locateActive && !locationDismissed && !geo.denied && (
          <div className="absolute top-[4.5rem] left-4 right-4 z-[950] pointer-events-auto">
            <div
              className="flex items-center justify-between gap-3 rounded-2xl px-4 py-3"
              style={{
                background: 'rgba(16,18,32,0.96)',
                border: '1px solid rgba(99,179,237,0.35)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <Locate className="h-4 w-4 text-[#63B3ED] flex-shrink-0" />
                <span className="text-sm text-white/80">开启定位，发现身边的球场？</span>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => {
                    setLocateActive(true);
                    geo.detect();
                  }}
                  className="rounded-full px-4 py-1.5 text-xs font-bold text-white transition-all"
                  style={{ background: 'linear-gradient(135deg, #63B3ED, #3B82C4)' }}
                >
                  开启
                </button>
                <button
                  onClick={() => setLocationDismissed(true)}
                  className="rounded-full px-4 py-1.5 text-xs font-medium text-white/40 transition-all"
                  style={{ background: 'rgba(255,255,255,0.08)' }}
                >
                  暂不
                </button>
              </div>
            </div>
          </div>
        )}
      <div
        className={`relative w-full h-full overflow-hidden court-map-inner${isDimmed ? ' is-dimmed' : ''}${pickingLocation ? ' picking-location' : ''}`}
        style={{
          maxWidth: 640,
          borderRadius: 20,
          boxShadow: '0 2px 40px rgba(0,0,0,0.8)',
          isolation: 'isolate',
        }}
      >
        <div
          ref={mapDivRef}
          style={{ width: '100%', height: '100%', background: '#080A0E', zIndex: 0, position: 'relative' }}
        />

        <div className="map-vignette" />
        <div className="map-fog" />
        <div className="map-grid" />

        <TopBar
          courts={allCourts}
          city={city}
          onSelectCourt={handleSearch}
          onFocusChange={setIsSearchFocused}
          onCityChange={handleCityChange}
          onLocate={handleLocate}
          locating={geo.loading}
          located={locateActive && !!geo.city}
        />

        

        <div
          className="absolute bottom-6 right-4 z-[900] glass-card rounded-2xl px-3 py-2.5 flex flex-col gap-1.5"
          style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.4)' }}
        >
          <LegendItem color="#FF3D00" label="爆满" />
          <LegendItem color="#FFD600" label="适中" />
          <LegendItem color="#00E676" label="空闲" />
        </div>

        {!currentCourt && !isSearchFocused && (
          <button
            onClick={() => {
              setPickedLocation(null);
              setAddModalOpen(true);
            }}
            className="absolute bottom-6 left-4 z-[900] flex items-center gap-2 rounded-full font-display font-bold text-sm text-white transition-all active:scale-95 add-court-fab"
            style={{
              padding: '10px 18px 10px 14px',
              background: 'linear-gradient(135deg, #63B3ED, #3B82C4)',
              boxShadow: '0 4px 24px rgba(99,179,237,0.45)',
            }}
          >
            <Plus className="h-4 w-4" />
            发现球场
          </button>
        )}

        {currentCourt && (
          <>
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '60%',
                background: 'rgb(20, 24, 44)',
                zIndex: 13,
                pointerEvents: 'none',
              }}
            />
            <div className="map-court-scrim" />
            <CourtDetailCard
              court={currentCourt}
              onClose={() => setSelectedCourt(null)}
              onCheckin={handleCheckin}
              isCheckedIn={liveMode ? myCheckInCourtId === currentCourt.id : !!checkinCourts[currentCourt.id]}
            />
          </>
        )}

        {showCheckin && (
          <CheckinToast
            courtName={allCourts.find(c => c.id === showCheckin)?.name ?? ''}
            isCheckedIn={
              liveMode
                ? myCheckInCourtId === showCheckin
                : !!checkinCourts[showCheckin]
            }
          />
        )}
      </div>

      {pickingLocation && (
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9996,
              background: 'rgba(0,0,0,0.35)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9996,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <div className="pick-crosshair">
              <div className="pick-crosshair-h" />
              <div className="pick-crosshair-v" />
              <div className="pick-crosshair-dot" />
            </div>
          </div>
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 9997,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: 'max(56px, env(safe-area-inset-top, 56px)) 16px 14px',
            }}
          >
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                borderRadius: 16,
                padding: '12px 16px',
                background: 'rgba(20,24,44,0.94)',
                border: '1px solid rgba(99,179,237,0.35)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <MapPin
                className="animate-bounce flex-shrink-0"
                style={{ color: '#63B3ED', width: 16, height: 16 }}
              />
              <span style={{ color: 'white', fontSize: 14, fontWeight: 500 }}>
                轻触地图，为球场标记位置
              </span>
            </div>
            <button
              onClick={cancelPicking}
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(20,24,44,0.9)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: 'white',
                cursor: 'pointer',
              }}
            >
              <X style={{ width: 16, height: 16 }} />
            </button>
          </div>
        </>
      )}

      <AddCourtModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={handleAddCourt}
        onPickLocation={handleRequestPick}
        pickedLocation={pickedLocation}
        city={city}
      />
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
        style={{ background: color, boxShadow: `0 0 6px ${color}88` }}
      />
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
