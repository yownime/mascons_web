'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Info, Loader2, Trash2, X } from 'lucide-react';

export type ConfirmModalVariant = 'danger' | 'warning' | 'primary';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmModalVariant;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const VARIANT_STYLES: Record<
  ConfirmModalVariant,
  {
    iconBg: string;
    iconColor: string;
    iconBorder: string;
    confirmStyle: React.CSSProperties;
    confirmHoverClass: string;
    Icon: React.FC<{ size?: number }>;
  }
> = {
  danger: {
    iconBg: 'rgba(239, 68, 68, 0.1)',
    iconColor: '#dc2626',
    iconBorder: '1px solid rgba(239, 68, 68, 0.2)',
    confirmStyle: {
      background: 'linear-gradient(135deg, #ef4444, #dc2626)',
      boxShadow: '0 8px 20px rgba(220, 38, 38, 0.28)',
    },
    confirmHoverClass: 'hover:brightness-105',
    Icon: Trash2,
  },
  warning: {
    iconBg: 'rgba(245, 158, 11, 0.12)',
    iconColor: '#d97706',
    iconBorder: '1px solid rgba(245, 158, 11, 0.25)',
    confirmStyle: {
      background: 'linear-gradient(135deg, #f59e0b, #d97706)',
      boxShadow: '0 8px 20px rgba(217, 119, 6, 0.28)',
    },
    confirmHoverClass: 'hover:brightness-105',
    Icon: AlertTriangle,
  },
  primary: {
    iconBg: 'rgba(37, 99, 235, 0.1)',
    iconColor: '#1d4ed8',
    iconBorder: '1px solid rgba(37, 99, 235, 0.2)',
    confirmStyle: {
      background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)',
      boxShadow: '0 8px 20px rgba(29, 78, 216, 0.28)',
    },
    confirmHoverClass: 'hover:brightness-105',
    Icon: Info,
  },
};

export default function ConfirmModal({
  open,
  title,
  description,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !loading) {
        onCancel();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, loading, onCancel]);

  if (!open || !mounted) return null;

  const style = VARIANT_STYLES[variant];
  const Icon = style.Icon;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
      style={{
        background: 'rgba(10, 22, 40, 0.58)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
      onClick={() => {
        if (!loading) onCancel();
      }}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white overflow-hidden modal-pop-in relative"
        style={{
          border: '1px solid rgba(29, 78, 216, 0.12)',
          boxShadow: '0 25px 80px rgba(10, 22, 40, 0.28)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close X button */}
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          aria-label="Tutup dialog"
          className="absolute top-5 right-5 p-2 rounded-xl transition-all duration-150 hover:scale-105 cursor-pointer disabled:opacity-40"
          style={{
            background: 'rgba(29, 78, 216, 0.05)',
            color: '#64748b',
          }}
        >
          <X size={17} />
        </button>

        {/* Body */}
        <div className="p-7 pb-6">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
            style={{
              background: style.iconBg,
              color: style.iconColor,
              border: style.iconBorder,
            }}
          >
            <Icon size={22} />
          </div>

          <h3
            id="confirm-modal-title"
            className="text-xl font-extrabold tracking-tight pr-8"
            style={{ color: '#0a1628' }}
          >
            {title}
          </h3>

          <div className="mt-2.5 text-sm leading-relaxed" style={{ color: '#64748b' }}>
            {description}
          </div>
        </div>

        {/* Footer Actions */}
        <div
          className="px-7 py-4 flex items-center justify-end gap-3"
          style={{
            background: 'rgba(240, 246, 255, 0.65)',
            borderTop: '1px solid rgba(29, 78, 216, 0.08)',
          }}
        >
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 hover:bg-slate-200/70 cursor-pointer disabled:opacity-50"
            style={{
              background: '#fff',
              color: '#475569',
              border: '1px solid rgba(148, 163, 184, 0.3)',
            }}
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            aria-busy={loading}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-150 flex items-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-wait ${style.confirmHoverClass}`}
            style={style.confirmStyle}
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            <span>{loading ? 'Memproses...' : confirmText}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
