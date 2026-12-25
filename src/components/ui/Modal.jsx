import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-2xl', children, footer }) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="no-print fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5 bg-[#23211E]/35 backdrop-blur-[3px] animate-fade-in"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`animate-scale-in w-full ${maxWidth} max-h-[92vh] flex flex-col rounded-3xl bg-[#FAF8F5] border border-[#EAE4DC] shadow-[0_30px_80px_-20px_rgba(35,33,30,0.28)] overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-5 bg-white/80 border-b border-[#EAE4DC]">
          <div className="min-w-0">
            <h2 className="font-heading text-xl sm:text-2xl font-medium text-[#23211E] tracking-tight">
              {title}
            </h2>
            {subtitle && <p className="text-xs sm:text-sm text-[#6E685F] mt-1">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="shrink-0 p-2 rounded-full text-[#6E685F] hover:text-[#23211E] hover:bg-[#F4F0E8] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5">{children}</div>

        {footer && (
          <div className="px-5 sm:px-7 py-4 bg-white/80 border-t border-[#EAE4DC] flex flex-wrap items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
