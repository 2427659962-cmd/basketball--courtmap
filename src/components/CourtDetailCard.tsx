import { useEffect, useRef, useState } from 'react';
import {
  X,
  MapPin,
  Users,
  Clock,
  Layers,
  Lightbulb,
  Navigation,
  BadgeCheck,
  Flame,
  Plus,
  Camera,
  CheckCircle2,
  Swords,
  UserPlus,
  Zap,
} from 'lucide-react';
import { Court, HeatLevel, getHeatLabel } from '@/data/courts';
import { usePickupGames } from '@/hooks/usePickupGames';
import { uploadCourtPhoto, updateCourtPhotos } from '@/services/courtService';

interface CourtDetailCardProps {
  court: Court;
  onClose: () => void;
  onCheckin: (courtId: string) => void | Promise<void>;
  isCheckedIn?: boolean;
}

const surfaceLabels: Record<string, string> = {
  asphalt: '沥青地面',
  rubber: '橡胶地面',
  hardwood: '木质地板',
  concrete: '水泥地面',
};

const HEAT_COLORS: Record<HeatLevel, string> = {
  hot: '#FF3D00',
  warm: '#FFD600',
  cool: '#00E676',
  empty: '#00E676',
};

function HeatBadge({ level }: { level: HeatLevel }) {
  const color = HEAT_COLORS[level];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-display font-semibold tracking-wide"
      style={{ color, borderColor: `${color}44`, background: `${color}18` }}
    >
      {level === 'hot' && <Flame className="h-3 w-3" />}
      {getHeatLabel(level)}
    </span>
  );
}

function PeopleBar({ count, heatLevel }: { count: number; heatLevel: HeatLevel }) {
  const max = 30;
  const percent = Math.min((count / max) * 100, 100);
  const color = HEAT_COLORS[heatLevel];
  return (
    <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${percent}%`, background: color, boxShadow: `0 0 8px ${color}88` }}
      />
    </div>
  );
}

const SNAP_COMPACT = 0.52;
const CARD_HEIGHT_FRAC = 0.92;

function buildNavUrls(court: Court) {
  const name = encodeURIComponent(court.name);
  const addr = encodeURIComponent(court.address);
  return [
    {
      label: '高德地图',
      url: `https://uri.amap.com/marker?position=${court.lng},${court.lat}&name=${name}&callnative=1`,
    },
    {
      label: '百度地图',
      url: `http://api.map.baidu.com/marker?location=${court.lat},${court.lng}&title=${name}&content=${addr}&output=html&src=webapp`,
    },
    {
      label: '腾讯地图',
      url: `https://apis.map.qq.com/uri/v1/marker?marker=coord:${court.lat},${court.lng};title:${name};addr:${addr}&referer=courtfinder`,
    },
    {
      label: 'Apple / Google 地图',
      url: `https://maps.apple.com/?ll=${court.lat},${court.lng}&q=${name}`,
    },
  ];
}

export function CourtDetailCard({ court, onClose, onCheckin, isCheckedIn = false }: CourtDetailCardProps) {
  const { games: pickupGames, join: joinPickup, create: createPickup } = usePickupGames(court.id);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startYRef = useRef(0);
  const isDragging = useRef(false);
  const gestureZone = useRef<'handle' | 'content'>('handle');

  const [snap, setSnap] = useState<'compact' | 'full'>('compact');
  const [dragging, setDragging] = useState(false);
  const [liveTranslate, setLiveTranslate] = useState<number | null>(null);

  const [checkedIn, setCheckedIn] = useState(isCheckedIn);
  const [localCount, setLocalCount] = useState(court.onlineCount);
  const [pickupOpen, setPickupOpen] = useState(false);
  const [photos, setPhotos] = useState<string[]>(court.photos ?? []);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [navSheetOpen, setNavSheetOpen] = useState(false);

  useEffect(() => {
    setCheckedIn(isCheckedIn);
    setLocalCount(court.onlineCount);
    setPickupOpen(false);
    setPhotos(court.photos ?? []);
    setPreviewPhoto(null);
    setSnap('compact');
    if (scrollBodyRef.current) scrollBodyRef.current.scrollTop = 0;
  }, [court.id, court.onlineCount, court.photos, isCheckedIn]);

  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const cardHeightPx = vh * CARD_HEIGHT_FRAC;
  const compactTranslate = cardHeightPx - vh * SNAP_COMPACT;
  const snapTranslate = snap === 'compact' ? compactTranslate : 0;
  const displayTranslate = liveTranslate !== null ? liveTranslate : snapTranslate;

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const onTouchStart = (e: TouchEvent) => {
      startYRef.current = e.touches[0].clientY;
      isDragging.current = true;
      setDragging(true);
      const handleEl = el.querySelector('.card-drag-zone');
      gestureZone.current = handleEl?.contains(e.target as Node) ? 'handle' : 'content';
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging.current) return;
      const dy = e.touches[0].clientY - startYRef.current;
      const scrollTop = scrollBodyRef.current?.scrollTop ?? 0;

      if (gestureZone.current === 'handle') {
        const newT = Math.max(-8, Math.min(cardHeightPx * 0.95, snapTranslate + dy));
        setLiveTranslate(newT);
      } else if (scrollTop > 0) {
        setLiveTranslate(null);
      } else if (dy > 0) {
        const newT = Math.max(-8, Math.min(cardHeightPx * 0.95, snapTranslate + dy));
        setLiveTranslate(newT);
      } else {
        setLiveTranslate(null);
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!isDragging.current) return;
      isDragging.current = false;
      setDragging(false);
      setLiveTranslate(null);
      const dy = e.changedTouches[0].clientY - startYRef.current;

      if (gestureZone.current === 'handle' || (scrollBodyRef.current?.scrollTop ?? 0) === 0) {
        if (snap === 'compact') {
          if (dy < -60) setSnap('full');
          else if (dy > 100) onClose();
        } else if (dy > 100) {
          setSnap('compact');
        }
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [onClose, snap, snapTranslate, cardHeightPx]);

  useEffect(() => {
    setLocalCount(court.onlineCount);
  }, [court.onlineCount]);

  const heatColor = HEAT_COLORS[court.heatLevel];

  const handleCheckinClick = async () => {
    if (checkedIn) return;
    await onCheckin(court.id);
    setCheckedIn(true);
    if (!isCheckedIn) setLocalCount(prev => prev + 1);
  };

  const joinedPickupId = pickupGames.find(g => g.joinedByMe)?.id ?? null;

  const handleJoinPickup = async (id: string) => {
    if (joinedPickupId !== null) return;
    await joinPickup(id);
  };

  const handleCreatePickup = async () => {
    await createPickup('3v3 全场', 6);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || uploading) return;
    setUploading(true);

    const newPhotoUrls: string[] = [];
    for (const file of Array.from(files)) {
      // Show local preview immediately
      const blobUrl = URL.createObjectURL(file);
      setPhotos(prev => [...prev, blobUrl]);

      // Upload to Supabase Storage
      const url = await uploadCourtPhoto(file);
      if (url) {
        newPhotoUrls.push(url);
      }
    }

    if (newPhotoUrls.length > 0) {
      const merged = [...photos.filter(p => !p.startsWith('blob:')), ...newPhotoUrls];
      setPhotos(merged);
      await updateCourtPhotos(court.id, merged);
    }

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <>
      <div
        ref={wrapperRef}
        className="court-card-wrapper absolute bottom-0 left-0 right-0 z-50 flex flex-col"
        style={{
          height: `${cardHeightPx}px`,
          transform: `translateY(${displayTranslate}px)`,
          transition: dragging ? 'none' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          background: 'rgb(20, 24, 44)',
          isolation: 'isolate',
        }}
      >
        <div className="card-drag-zone flex flex-col items-center pt-3 pb-1 cursor-grab active:cursor-grabbing select-none">
          <div className="w-14 h-1.5 rounded-full bg-white/40 drag-handle-pill" />
          {snap === 'compact' && (
            <span className="mt-1.5 text-[10px] font-medium tracking-wider text-white/25 uppercase select-none">
              上滑查看更多
            </span>
          )}
        </div>

        <div ref={scrollBodyRef} className="sheet-card flex-1 overflow-y-auto scrollbar-hide">
          <div className="relative px-5 pt-4 pb-3">
            <button
              onClick={onClose}
              className="absolute top-4 right-5 w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              style={{ background: 'rgba(255,255,255,0.07)' }}
            >
              <X className="h-4 w-4" />
            </button>
            <div className="pr-10">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <HeatBadge level={court.heatLevel} />
                {court.isFree ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#00E676]/30 bg-[#00E676]/10 px-2.5 py-0.5 text-xs font-display font-semibold text-[#00E676]">
                    <BadgeCheck className="h-3 w-3" />
                    免费
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-muted-foreground/30 bg-muted/30 px-2.5 py-0.5 text-xs font-display font-semibold text-muted-foreground">
                    收费
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-display font-bold text-foreground leading-tight mt-1">{court.name}</h2>
              <button
                onClick={() => setNavSheetOpen(true)}
                className="flex items-center gap-1.5 mt-1.5 group rounded-xl px-1 py-0.5 -ml-1 transition-all active:scale-95"
              >
                <MapPin className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors text-left">
                  {court.address}
                </span>
                <Navigation className="h-3.5 w-3.5 ml-0.5 flex-shrink-0" style={{ color: heatColor }} />
              </button>
            </div>
          </div>

          <div className="mx-5 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />

          <div className="px-5 py-3">
            <div className="flex items-end justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="live-dot" />
                <span className="text-sm font-medium text-muted-foreground">当前在场人数</span>
              </div>
              <div className="flex items-end gap-1">
                <span
                  className="text-3xl font-display font-bold leading-none transition-all duration-500"
                  style={{ color: heatColor }}
                >
                  {localCount}
                </span>
                <span className="text-sm text-muted-foreground mb-0.5">人</span>
              </div>
            </div>
            <PeopleBar count={localCount} heatLevel={court.heatLevel} />
            <div className="flex justify-between mt-1.5">
              <span className="text-xs text-muted-foreground">空场</span>
              <span className="text-xs text-muted-foreground">爆满 30+</span>
            </div>
          </div>

          <div className="px-4 pb-3 pt-1 flex gap-3">
            <button
              onClick={handleCheckinClick}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-4 font-display font-bold text-base tracking-wider transition-all duration-300"
              style={
                checkedIn
                  ? {
                      background: 'rgba(0, 230, 118, 0.15)',
                      border: '1.5px solid rgba(0, 230, 118, 0.4)',
                      color: '#00E676',
                    }
                  : {
                      background: `linear-gradient(135deg, ${heatColor}, ${heatColor}bb)`,
                      boxShadow: `0 4px 20px ${heatColor}44`,
                      color: 'white',
                    }
              }
            >
              {checkedIn ? (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  已打卡
                </>
              ) : (
                <>
                  <Navigation className="h-5 w-5" />
                  我要打卡
                </>
              )}
            </button>

            <button
              onClick={() => setPickupOpen(prev => !prev)}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-4 font-display font-bold text-base tracking-wider transition-all duration-300"
              style={{
                background: pickupOpen ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.07)',
                border: `1px solid ${pickupOpen ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)'}`,
                color: pickupOpen ? 'white' : 'rgba(255,255,255,0.7)',
              }}
            >
              <Swords className="h-5 w-5" />
              {joinedPickupId !== null ? '已接波' : '加入接波'}
            </button>
          </div>

          {pickupOpen && (
            <div
              className="pickup-panel mx-4 mb-3 rounded-2xl p-4"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Zap className="h-4 w-4" style={{ color: heatColor }} />
                <span className="text-sm font-bold text-foreground">当前接波</span>
                <span className="ml-auto text-xs text-muted-foreground">
                  {pickupGames.reduce((a, p) => a + p.playerCount, 0)} 人准备上场
                </span>
              </div>
              <div className="space-y-2 mb-3">
                {pickupGames.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-2">暂无接波，来发起第一场吧</p>
                )}
                {pickupGames.map(pickup => {
                  const joined = pickup.joinedByMe;
                  return (
                    <div
                      key={pickup.id}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <Swords className="h-3.5 w-3.5 flex-shrink-0" style={{ color: heatColor }} />
                        <span className="text-sm font-medium text-foreground truncate">{pickup.type}</span>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          · {pickup.playerCount} 人 · 差 {pickup.missing} 人
                        </span>
                      </div>
                      <button
                        onClick={() => handleJoinPickup(pickup.id)}
                        disabled={joinedPickupId !== null}
                        className="flex-shrink-0 text-xs font-bold px-3 py-1.5 rounded-full transition-all"
                        style={
                          joined
                            ? {
                                background: 'rgba(0,230,118,0.15)',
                                color: '#00E676',
                                border: '1px solid rgba(0,230,118,0.35)',
                              }
                            : joinedPickupId !== null
                              ? {
                                  background: 'rgba(255,255,255,0.04)',
                                  color: 'rgba(255,255,255,0.3)',
                                  border: '1px solid rgba(255,255,255,0.08)',
                                }
                              : {
                                  background: `${heatColor}22`,
                                  color: heatColor,
                                  border: `1px solid ${heatColor}44`,
                                }
                        }
                      >
                        {joined ? '已加入' : '加入'}
                      </button>
                    </div>
                  );
                })}
              </div>
              <button
                onClick={handleCreatePickup}
                className="w-full text-sm font-medium flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px dashed rgba(255,255,255,0.12)',
                  color: 'rgba(255,255,255,0.45)',
                }}
              >
                <UserPlus className="h-3.5 w-3.5" />
                发起新接波
              </button>
            </div>
          )}

          <div className="mx-5 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />

          <div className="px-5 pt-4 pb-3 grid grid-cols-3 gap-3">
            {[
              { icon: <Layers className="h-4 w-4" style={{ color: heatColor }} />, label: surfaceLabels[court.surface] },
              { icon: <Users className="h-4 w-4" style={{ color: heatColor }} />, label: `${court.courts} 块场地` },
              {
                icon: <Lightbulb className="h-4 w-4" style={{ color: court.lighting ? '#FFD600' : '#555' }} />,
                label: court.lighting ? '夜场灯光' : '无夜灯',
              },
            ].map(({ icon, label }) => (
              <div
                key={label}
                className="rounded-2xl px-3 py-3 flex flex-col items-center gap-1.5"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                {icon}
                <span className="text-xs text-muted-foreground text-center leading-tight">{label}</span>
              </div>
            ))}
          </div>

          <div className="px-5 pb-4">
            <div
              className="flex items-center gap-3 rounded-2xl px-4 py-3"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <Clock className="h-4 w-4 flex-shrink-0" style={{ color: heatColor }} />
              <div>
                <p className="text-xs text-muted-foreground">开放时间</p>
                <p className="text-sm font-medium text-foreground">{court.openHours}</p>
              </div>
            </div>
          </div>

          <div className="mx-5 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />

          <div className="px-5 pt-4 pb-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Camera className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground/80">场地照片</span>
              </div>
              {photos.length > 0 && (
                <span className="text-xs text-muted-foreground">{photos.length} 张</span>
              )}
            </div>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
              <button
                onClick={() => fileInputRef.current?.click()} disabled={uploading}
                className="flex-shrink-0 w-24 h-24 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1.5px dashed rgba(255,255,255,0.14)',
                  color: 'rgba(255,255,255,0.35)',
                }}
              >
                {uploading ? <span className="inline-block w-5 h-5 border-2 border-white/40 border-t-white/80 rounded-full animate-spin" /> : <Plus className="h-5 w-5" />}
                <span className="text-[10px] font-medium">{uploading ? '上传中' : '上传照片'}</span>
              </button>
              {photos.length === 0 &&
                [0, 1].map(i => (
                  <div
                    key={i}
                    className="flex-shrink-0 w-24 h-24 rounded-2xl flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <Camera className="h-7 w-7" style={{ color: 'rgba(255,255,255,0.08)' }} />
                  </div>
                ))}
              {photos.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setPreviewPhoto(src)}
                  className="flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden"
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handlePhotoUpload}
            />
          </div>

          {court.tags.length > 0 && (
            <div className="px-5 pb-8 flex flex-wrap gap-2">
              {court.tags.map(tag => (
                <span
                  key={tag}
                  className="text-xs text-muted-foreground px-3 py-1 rounded-full"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {navSheetOpen && (
          <div
            className="absolute inset-0 z-20 flex flex-col justify-end"
            style={{ background: 'rgba(0,0,0,0.55)' }}
            onClick={() => setNavSheetOpen(false)}
          >
            <div
              className="nav-action-sheet rounded-t-3xl px-4 pt-4 pb-10"
              style={{ background: 'rgb(20, 24, 44)', borderTop: '1px solid rgba(255,255,255,0.1)' }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-center mb-4">
                <div className="w-10 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.2)' }} />
              </div>
              <p className="text-xs text-muted-foreground text-center mb-1 font-medium tracking-wider uppercase">
                选择导航应用
              </p>
              <p className="text-sm text-foreground/70 text-center mb-4 truncate px-4">{court.name}</p>
              <div className="space-y-2">
                {buildNavUrls(court).map(({ label, url }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setNavSheetOpen(false)}
                    className="flex items-center justify-between px-4 py-4 rounded-2xl active:scale-[0.97] transition-transform"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <span className="text-base font-medium text-foreground">{label}</span>
                    <Navigation className="h-4 w-4 text-muted-foreground" />
                  </a>
                ))}
              </div>
              <button
                onClick={() => setNavSheetOpen(false)}
                className="w-full mt-3 py-4 rounded-2xl text-base font-medium transition-all active:scale-[0.97]"
                style={{ background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.5)' }}
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>

      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgb(0,0,0)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'fade-in 0.2s ease forwards',
          }}
        >
          <button
            onClick={() => setPreviewPhoto(null)}
            style={{
              position: 'absolute',
              top: 24,
              right: 24,
              background: 'rgba(255,255,255,0.12)',
              border: 'none',
              borderRadius: '50%',
              width: 44,
              height: 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'white',
            }}
          >
            <X size={20} />
          </button>
          <img
            src={previewPhoto}
            alt="场地照片"
            onClick={e => e.stopPropagation()}
            style={{ maxWidth: '92%', maxHeight: '88vh', objectFit: 'contain', borderRadius: 12 }}
          />
        </div>
      )}
    </>
  );
}
