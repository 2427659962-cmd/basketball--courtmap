import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  X,
  Sparkles,
  MapPin,
  Clock,
  Camera,
  Plus,
  Home,
  Circle,
  Square,
} from 'lucide-react';
import { Court, getHeatFromCount } from '@/data/courts';
import { uploadCourtPhoto } from '@/services/courtService';

type Surface = Court['surface'];

interface PickedLocation {
  lat: number;
  lng: number;
  address: string;
}

interface AddCourtModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (court: Court) => void;
  onPickLocation: () => void;
  pickedLocation: PickedLocation | null;
  city?: string;
}

const SURFACES: { id: Surface; label: string; icon: ReactNode }[] = [
  { id: 'asphalt', label: '沥青地面', icon: <span className="text-lg">🏀</span> },
  { id: 'rubber', label: '塑胶地面', icon: <Circle className="h-5 w-5 text-[#00E676]" /> },
  { id: 'hardwood', label: '木质地板', icon: <Home className="h-5 w-5 text-amber-400" /> },
  { id: 'concrete', label: '水泥地面', icon: <Square className="h-5 w-5 text-slate-400" /> },
];

let idCounter = 0;

export function AddCourtModal({
  isOpen,
  onClose,
  onAdd,
  onPickLocation,
  pickedLocation,
  city = '上海',
}: AddCourtModalProps) {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [surface, setSurface] = useState<Surface>('asphalt');
  const [isFree, setIsFree] = useState(true);
  const [openStart, setOpenStart] = useState('08:00');
  const [openEnd, setOpenEnd] = useState('22:00');
  const [lighting, setLighting] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (pickedLocation) {
      setAddress(pickedLocation.address);
    }
  }, [pickedLocation]);

  const reset = () => {
    setName('');
    setAddress('');
    setSurface('asphalt');
    setIsFree(true);
    setOpenStart('08:00');
    setOpenEnd('22:00');
    setLighting(false);
    setPhotos([]);
  };

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 280);
  };

  const handleSubmit = async () => {
    if (!name.trim() || !pickedLocation || uploading) return;
    setUploading(true);

    // Upload photos to storage first
    const photoUrls: string[] = [];
    for (const blobUrl of photos) {
      if (blobUrl.startsWith('http')) {
        photoUrls.push(blobUrl);
        continue;
      }
      try {
        const response = await fetch(blobUrl);
        const blob = await response.blob();
        const file = new File([blob], 'photo_' + Date.now() + '.jpg', { type: blob.type });
        const url = await uploadCourtPhoto(file);
        if (url) photoUrls.push(url);
      } catch {
        // skip failed uploads
      }
      URL.revokeObjectURL(blobUrl);
    }

    idCounter += 1;
    const court: Court = {
      id: `user_${Date.now()}_${idCounter}`,
      name: name.trim(),
      address: address.trim() || pickedLocation.address,
      lat: pickedLocation.lat,
      lng: pickedLocation.lng,
      isFree,
      onlineCount: 0,
      courts: 1,
      surface,
      lighting,
      heatLevel: getHeatFromCount(0),
      openHours: `${openStart} - ${openEnd}`,
      tags: [
        SURFACES.find(s => s.id === surface)?.label ?? '沥青地面',
        isFree ? '免费' : '付费',
        ...(lighting ? ['夜场灯光'] : []),
      ],
      photos: photoUrls,
      userSubmitted: true,
    };

    onAdd(court);
    setUploading(false);
    reset();
    handleClose();
  };

  if (!isOpen && !visible) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[9998] transition-opacity duration-300"
        style={{ background: 'rgba(0,0,0,0.55)', opacity: visible ? 1 : 0 }}
        onClick={handleClose}
      />

      <div
        className="fixed top-0 right-0 bottom-0 z-[9999] flex flex-col w-full max-w-md transition-transform duration-300 ease-out overflow-hidden"
        style={{
          background: 'rgb(16, 18, 32)',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          transform: visible ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 pt-6 pb-4">
          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground"
            style={{ background: 'rgba(255,255,255,0.07)' }}
          >
            <X className="h-4 w-4" />
          </button>
          <div className="text-center flex-1 px-4">
            <h2 className="text-xl font-display font-bold text-foreground">发现新球场</h2>
            <p className="text-sm text-muted-foreground mt-1">填写信息，分享给球友 · {city}</p>
          </div>
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(99,179,237,0.15)' }}
          >
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pb-6 space-y-5">
          {/* Name */}
          <div>
            <label className="text-sm font-medium text-foreground">
              球场名称 <span className="text-[#FF3D00]">*</span>
            </label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="如：人民广场篮球场"
              className="mt-2 w-full rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
          </div>

          {/* Location */}
          <div>
            <label className="text-sm font-medium text-foreground">
              位置信息 <span className="text-[#FF3D00]">*</span>
            </label>
            <button
              type="button"
              onClick={onPickLocation}
              className="mt-2 w-full rounded-xl px-4 py-4 text-left transition-all active:scale-[0.98]"
              style={{
                background: pickedLocation ? 'rgba(0,230,118,0.08)' : 'rgba(99,179,237,0.08)',
                border: pickedLocation ? '1px solid rgba(0,230,118,0.35)' : '1px solid rgba(99,179,237,0.35)',
              }}
            >
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 flex-shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {pickedLocation ? '已标记位置' : '在地图上标记位置'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {pickedLocation ? `${pickedLocation.lat.toFixed(4)}, ${pickedLocation.lng.toFixed(4)}` : '点击后在地图上轻触选点'}
                  </p>
                </div>
              </div>
            </button>
            <input
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="详细地址（标记位置后自动填写）"
              className="mt-2 w-full rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
          </div>

          {/* Surface */}
          <div>
            <label className="text-sm font-medium text-foreground">场地类型</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {SURFACES.map(s => {
                const active = surface === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSurface(s.id)}
                    className="flex flex-col items-center gap-2 rounded-xl py-3 px-2 transition-all"
                    style={{
                      background: active ? 'rgba(99,179,237,0.12)' : 'rgba(255,255,255,0.04)',
                      border: active ? '1.5px solid rgba(99,179,237,0.5)' : '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    {s.icon}
                    <span className={`text-xs font-medium ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fee */}
          <div>
            <label className="text-sm font-medium text-foreground">收费政策</label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[
                { value: true, label: '免费' },
                { value: false, label: '收费' },
              ].map(opt => {
                const active = isFree === opt.value;
                const color = opt.value ? '#00E676' : '#63B3ED';
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => setIsFree(opt.value)}
                    className="rounded-xl py-4 text-sm font-bold transition-all"
                    style={{
                      background: active ? `${color}18` : 'rgba(255,255,255,0.04)',
                      border: active ? `1.5px solid ${color}` : '1px solid rgba(255,255,255,0.08)',
                      color: active ? color : 'rgba(255,255,255,0.5)',
                      boxShadow: active ? `0 0 16px ${color}33` : 'none',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hours */}
          <div>
            <label className="text-sm font-medium text-foreground">开放时间</label>
            <div className="mt-2 flex items-center gap-2">
              <div
                className="flex-1 flex items-center gap-2 rounded-xl px-3 py-2.5"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <Clock className="h-4 w-4 text-muted-foreground" />
                <input
                  type="time"
                  value={openStart}
                  onChange={e => setOpenStart(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none"
                />
              </div>
              <span className="text-muted-foreground text-sm">至</span>
              <div
                className="flex-1 flex items-center gap-2 rounded-xl px-3 py-2.5"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <Clock className="h-4 w-4 text-muted-foreground" />
                <input
                  type="time"
                  value={openEnd}
                  onChange={e => setOpenEnd(e.target.value)}
                  className="flex-1 bg-transparent text-sm text-foreground outline-none"
                />
              </div>
            </div>
            <label className="mt-3 flex items-center justify-between rounded-xl px-4 py-3 cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <span className="text-sm text-foreground">夜场灯光</span>
              <button
                type="button"
                role="switch"
                aria-checked={lighting}
                onClick={() => setLighting(l => !l)}
                className="relative w-11 h-6 rounded-full transition-colors"
                style={{ background: lighting ? '#63B3ED' : 'rgba(255,255,255,0.15)' }}
              >
                <span
                  className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all"
                  style={{ left: lighting ? '22px' : '2px' }}
                />
              </button>
            </label>
          </div>

          {/* Photos */}
          <div>
            <label className="text-sm font-medium text-foreground">场地照片（选填）</label>
            <div className="mt-2 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="flex-shrink-0 w-24 h-24 rounded-xl flex flex-col items-center justify-center gap-1"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1.5px dashed rgba(255,255,255,0.15)' }}
              >
                {uploading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white/40 border-t-white/80 rounded-full animate-spin" />
                ) : (
                  <Plus className="h-5 w-5 text-muted-foreground" />
                )}
                <span className="text-[10px] text-muted-foreground">{uploading ? '上传中' : '添加照片'}</span>
              </button>
              {photos.length === 0 &&
                [0, 1].map(i => (
                  <div
                    key={i}
                    className="flex-shrink-0 w-24 h-24 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <Camera className="h-6 w-6 text-white/10" />
                  </div>
                ))}
              {photos.map((src, i) => (
                <div key={i} className="flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden relative">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos(prev => prev.filter((_, j) => j !== i))}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(0,0,0,0.6)' }}
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                </div>
              ))}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={e => {
                  const files = e.target.files;
                  if (!files) return;
                  Array.from(files).forEach(file => {
                    setPhotos(prev => [...prev, URL.createObjectURL(file)]);
                  });
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
              />
            </div>
          </div>
        </div>
        {/* Footer */}
        <div className="flex gap-3 px-5 py-4 border-t border-white/5">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 rounded-2xl py-3.5 text-sm font-medium text-muted-foreground"
            style={{ background: 'rgba(255,255,255,0.06)' }}
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!name.trim() || !pickedLocation}
            className="flex-[2] rounded-2xl py-3.5 text-sm font-display font-bold text-white transition-all disabled:opacity-40"
            style={{
              background: 'linear-gradient(135deg, #63B3ED, #3B82C4)',
              boxShadow: '0 4px 20px rgba(99,179,237,0.4)',
            }}
          >
            确认提交
          </button>
        </div>
      </div>
    </>
  );
}
