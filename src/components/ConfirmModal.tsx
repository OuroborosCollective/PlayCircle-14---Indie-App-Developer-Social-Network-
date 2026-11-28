import React from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  details?: string[];
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  details = [],
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { messages } = useI18n();
  if (!open) return null;

  const resolvedConfirm = confirmLabel || messages.common.confirmAndRun;
  const resolvedCancel = cancelLabel || messages.common.cancel;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="max-w-md w-full bg-[#11161D] border border-[#242D3A] rounded-xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5 text-emerald-400">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <h3 id="confirm-modal-title" className="text-base font-semibold text-[#E6EDF3]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={messages.common.closeDialog}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">{description}</p>

        {details.length > 0 && (
          <ul className="bg-[#0B0F14] border border-[#242D3A] rounded-lg p-3 space-y-1.5 text-xs text-slate-300">
            {details.map((item, idx) => (
              <li key={idx} className="truncate">
                {item}
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-300 bg-[#161C24] border border-[#242D3A] rounded-lg hover:bg-[#1E2631] transition-colors whitespace-nowrap shrink-0"
          >
            {resolvedCancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-medium text-slate-950 bg-emerald-400 rounded-lg hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
          >
            {resolvedConfirm}
          </button>
        </div>
      </div>
    </div>
  );
}
