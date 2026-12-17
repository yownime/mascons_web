'use client';

import { useState, useTransition } from 'react';
import { Copy, Check, Power, Trash2, Loader2 } from 'lucide-react';
import { toggleSessionStatus, deleteSession } from '@/app/admin/sessions/actions';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface SessionRowActionsProps {
  sessionId: number;
  sessionTitle: string;
  accessCode: string;
  isActive: boolean;
}

export default function SessionRowActions({
  sessionId,
  sessionTitle,
  accessCode,
  isActive,
}: SessionRowActionsProps) {
  const [copied, setCopied] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [isToggling, startToggleTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  const isBusy = isToggling || isDeleting;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(accessCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  }

  function handleToggle() {
    startToggleTransition(async () => {
      await toggleSessionStatus(sessionId, isActive);
    });
  }

  function handleConfirmDelete() {
    startDeleteTransition(async () => {
      await deleteSession(sessionId);
      setConfirmDeleteOpen(false);
    });
  }

  return (
    <>
      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={handleCopy}
          title={copied ? 'Kode tersalin!' : 'Salin Kode Akses'}
          aria-label="Salin Kode Akses"
          className="p-2 rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-50 cursor-pointer"
          style={{ color: copied ? '#059669' : '#64748b' }}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
        </button>

        <button
          type="button"
          onClick={handleToggle}
          disabled={isBusy}
          aria-busy={isToggling}
          aria-label={isActive ? 'Nonaktifkan Sesi' : 'Aktifkan Sesi'}
          title={isActive ? 'Klik untuk Nonaktifkan Sesi' : 'Klik untuk Aktifkan Sesi'}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-wait ${
            isActive
              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/80'
              : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/80'
          }`}
        >
          {isToggling ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Power size={14} />
          )}
          <span>{isToggling ? 'Proses...' : isActive ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          onClick={() => setConfirmDeleteOpen(true)}
          disabled={isBusy}
          aria-busy={isDeleting}
          title="Hapus Sesi"
          aria-label="Hapus Sesi"
          className="p-2 rounded-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
          style={{ color: '#94a3b8' }}
        >
          {isDeleting ? <Loader2 size={15} className="animate-spin text-red-500" /> : <Trash2 size={15} />}
        </button>
      </div>

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Hapus Sesi Tes?"
        description={
          <div className="space-y-3">
            <p>
              Anda akan menghapus sesi tes berikut secara permanen. Semua data partisipan dan hasil tes yang terhubung ke sesi ini juga akan ikut terhapus.
            </p>
            <div
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs"
              style={{
                background: 'rgba(239, 68, 68, 0.05)',
                border: '1px solid rgba(239, 68, 68, 0.15)',
              }}
            >
              <span className="font-bold truncate" style={{ color: '#0a1628' }}>
                {sessionTitle}
              </span>
              <code
                className="px-2 py-0.5 rounded-md font-mono font-bold flex-shrink-0"
                style={{ background: 'rgba(29,78,216,0.08)', color: '#1d4ed8' }}
              >
                {accessCode}
              </code>
            </div>
          </div>
        }
        confirmText="Ya, Hapus Sesi"
        cancelText="Batal"
        variant="danger"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
}
