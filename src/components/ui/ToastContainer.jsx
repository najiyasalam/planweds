import React from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';

const STYLE_MAP = {
  success: {
    icon: CheckCircle2,
    border: 'border-[#6B7F73]/30',
    iconColor: 'text-[#6B7F73]',
    bg: 'bg-white/95',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-[#C5A059]/40',
    iconColor: 'text-[#A6823F]',
    bg: 'bg-white/95',
  },
  error: {
    icon: XCircle,
    border: 'border-[#C28C8C]/50',
    iconColor: 'text-[#9F5252]',
    bg: 'bg-white/95',
  },
  info: {
    icon: Info,
    border: 'border-[#EAE4DC]',
    iconColor: 'text-[#6E685F]',
    bg: 'bg-white/95',
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useWedding();
  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-[100] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const cfg = STYLE_MAP[toast.type] || STYLE_MAP.success;
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-scale-in ${cfg.bg} backdrop-blur-md border ${cfg.border} rounded-2xl px-4 py-3 shadow-[0_14px_40px_-14px_rgba(35,33,30,0.2)] flex items-start gap-3`}
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${cfg.iconColor}`} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#23211E] leading-snug">{toast.message}</p>
              {toast.description && (
                <p className="text-xs text-[#6E685F] mt-0.5 leading-snug">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-[#9A9389] hover:text-[#23211E] transition-colors p-0.5 rounded-lg"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
