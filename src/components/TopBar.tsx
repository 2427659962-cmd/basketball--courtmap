import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, MapPin, ChevronDown, Check, Locate } from 'lucide-react';
import { Court, getHeatFromCount, getHeatLabel, HeatLevel } from '@/data/courts';

const CITIES = ['上海', '北京', '广州', '深圳', '成都', '杭州', '武汉', '南京', '西安', '重庆', '香港', '沈阳'] as const;

const HEAT_DOT: Record<HeatLevel, string> = {
  hot: '#FF3D00',
  warm: '#FFD600',
  cool: '#00E676',
  empty: '#00E676',
};

interface TopBarProps {
  courts: Court[];
  city: string;
  onSelectCourt: (court: Court) => void;
  onFocusChange: (focused: boolean) => void;
  onCityChange: (city: string) => void;
  onLocate?: () => void;
  locating?: boolean;
  located?: boolean;
}

export function TopBar({ courts, city: currentCity, onSelectCourt, onFocusChange, onCityChange, onLocate, locating, located }: TopBarProps) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const cityRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courts.slice(0, 8);
    return courts.filter(
      c => c.name.toLowerCase().includes(q) || c.address.toLowerCase().includes(q)
    );
  }, [courts, query]);

  useEffect(() => {
    onFocusChange(focused);
  }, [focused, onFocusChange]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        setCityOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const selectCity = (c: string) => {
    setCityOpen(false);
    onCityChange(c);
  };

  const showList = focused && filtered.length > 0;

  return (
    <div className="absolute top-0 left-0 right-0 z-[900] px-4 pt-4 pb-2 pointer-events-none">
      <div className="pointer-events-auto flex flex-col gap-3">
        {/* Header row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #FF6B00, #FF3D00)', boxShadow: '0 2px 12px rgba(255,107,0,0.45)' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.8" />
                <path d="M12 3v18M3 12h18M6.34 6.34l11.32 11.32M17.66 6.34L6.34 17.66" stroke="white" strokeWidth="1.8" />
              </svg>
            </div>
            <span className="font-display font-bold text-lg tracking-wider text-white truncate">
              COURTFINDER
            </span>
          </div>

          <div ref={cityRef} className="relative flex-shrink-0">
            <div className="flex items-center gap-0.5">
              {onLocate && (
                <button
                  type="button"
                  onClick={onLocate}
                  disabled={locating}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-all"
                  style={{
                    background: 'rgba(20,24,44,0.88)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    backdropFilter: 'blur(12px)',
                  }}
                  title="定位到当前位置"
                >
                  <Locate
                    className="h-4 w-4 transition-colors"
                    style={{ color: located ? '#00E676' : 'rgba(255,255,255,0.2)' }}
                  />
                </button>
              )}
              <button
                type="button"
                onClick={() => setCityOpen(o => !o)}
                className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-white transition-colors"
                style={{
                  background: 'rgba(20,24,44,0.88)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <MapPin className="h-3.5 w-3.5 text-[#FF6B00]" />
                {currentCity}
                <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${cityOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {cityOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-36 rounded-2xl py-2 overflow-hidden animate-fade-in"
                style={{
                  background: 'rgba(16,18,32,0.98)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                }}
              >
                {CITIES.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => selectCity(c)}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-foreground hover:bg-white/5 transition-colors"
                  >
                    {c}
                    {c === currentCity && <Check className="h-4 w-4 text-[#FF6B00]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
{/* Search */}
        <div ref={searchRef} className="relative">
          <div
            className="flex items-center gap-3 rounded-2xl px-4 py-3 transition-all"
            style={{
              background: 'rgba(20,24,44,0.9)',
              border: focused ? '1px solid rgba(255,107,0,0.45)' : '1px solid rgba(255,255,255,0.08)',
              backdropFilter: 'blur(12px)',
              boxShadow: focused ? '0 0 0 3px rgba(255,107,0,0.12)' : 'none',
            }}
          >
            <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              placeholder="搜索球场名称、地址..."
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
            />
          </div>

          {showList && (
            <div
              className="absolute left-0 right-0 top-full mt-2 rounded-2xl overflow-hidden animate-fade-in max-h-[min(360px,50vh)] overflow-y-auto scrollbar-hide"
              style={{
                background: 'rgba(16,18,32,0.96)',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 12px 40px rgba(0,0,0,0.55)',
              }}
            >
              <p className="px-4 pt-3 pb-1 text-xs text-muted-foreground font-medium">附近球场</p>
              {filtered.map(court => {
                const heat = getHeatFromCount(court.onlineCount);
                const dot = HEAT_DOT[heat];
                return (
                  <button
                    key={court.id}
                    type="button"
                    onClick={() => {
                      onSelectCourt(court);
                      setFocused(false);
                      setQuery('');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-white/5 transition-colors border-t border-white/5 first:border-t-0"
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: `${dot}22`, border: `2px solid ${dot}` }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="8" stroke={dot} strokeWidth="1.5" />
                        <path d="M12 4v16M4 12h16" stroke={dot} strokeWidth="1.5" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {court.name}
                        <span className="ml-2 font-normal" style={{ color: dot }}>
                          {getHeatLabel(heat)}
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">{court.address}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xl font-display font-bold leading-none" style={{ color: dot }}>
                        {court.onlineCount}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">在场</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
