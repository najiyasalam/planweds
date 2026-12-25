import React from 'react';
import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
}) {
  const btnClass =
    tone === 'danger'
      ? 'bg-[#9F5252] hover:bg-[#884444] text-white'
      : 'bg-[#23211E] hover:bg-[#3A3631] text-white';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-[#6E685F] hover:text-[#23211E] hover:bg-[#F4F0E8] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors shadow-sm ${btnClass}`}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-[#F6ECEC] text-[#9F5252] flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#4F4A43] leading-relaxed pt-1">{message}</p>
      </div>
    </Modal>
  );
}
