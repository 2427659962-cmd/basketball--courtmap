import { CheckCircle2, LogOut } from 'lucide-react';

interface CheckinToastProps {
  courtName: string;
  isCheckedIn: boolean;
}

export function CheckinToast({ courtName, isCheckedIn }: CheckinToastProps) {
  return (
    <div
      className="absolute left-1/2 z-[950] flex items-center gap-3 rounded-2xl px-5 py-3.5 animate-toast-in pointer-events-none"
      style={{
        top: 'max(88px, calc(env(safe-area-inset-top, 0px) + 72px))',
        transform: 'translateX(-50%)',
        background: isCheckedIn ? 'rgba(0, 230, 118, 0.18)' : 'rgba(255, 61, 0, 0.15)',
        border: isCheckedIn ? '1px solid rgba(0, 230, 118, 0.4)' : '1px solid rgba(255, 61, 0, 0.35)',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
        minWidth: 260,
        maxWidth: '90%',
      }}
    >
      {isCheckedIn ? (
        <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-[#00E676]" />
      ) : (
        <LogOut className="h-5 w-5 flex-shrink-0 text-[#FF8A65]" />
      )}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white truncate">
          {isCheckedIn ? '打卡成功！' : '已取消打卡'}
        </p>
        <p className="text-xs text-white/60 truncate mt-0.5">{courtName}</p>
      </div>
    </div>
  );
}
