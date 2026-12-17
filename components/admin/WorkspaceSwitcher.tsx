'use client';

import React, { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Layers, Loader2, X } from 'lucide-react';
import { setActiveWorkspaceSession } from '@/app/admin/sessions/actions';
import { getPackageLabel } from '@/app/lib/sessionPackages';

interface SessionOption {
  id: number;
  title: string;
  accessCode: string;
  packageType: string | null;
  testType: string;
  isActive: boolean;
}

interface WorkspaceSwitcherProps {
  sessions: SessionOption[];
  activeSessionId: number | null;
}

export default function WorkspaceSwitcher({
  sessions,
  activeSessionId,
}: WorkspaceSwitcherProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleChange(val: string) {
    const nextId = val === 'all' ? null : parseInt(val, 10);
    startTransition(async () => {
      await setActiveWorkspaceSession(nextId);
      router.refresh();
    });
  }

  const activeSession = sessions.find((s) => s.id === activeSessionId) ?? null;

  return (
    <div className="flex items-center gap-2">
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border transition-all"
        style={{
          borderColor: activeSession ? 'rgba(37, 99, 235, 0.3)' : 'rgba(29, 78, 216, 0.12)',
          boxShadow: '0 2px 10px rgba(29, 78, 216, 0.04)',
        }}
      >
        {isPending ? (
          <Loader2 size={15} className="animate-spin text-blue-600 flex-shrink-0" />
        ) : (
          <Layers
            size={15}
            className="flex-shrink-0"
            style={{ color: activeSession ? '#2563eb' : '#64748b' }}
          />
        )}

        <div className="flex flex-col">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 leading-none">
            Workspace Sesi
          </span>
          <select
            aria-label="Pilih Workspace Sesi"
            value={activeSessionId ? String(activeSessionId) : 'all'}
            disabled={isPending}
            onChange={(e) => handleChange(e.target.value)}
            className="text-xs font-bold text-slate-800 bg-transparent outline-none cursor-pointer pr-2 max-w-[210px] sm:max-w-[280px] truncate"
          >
            <option value="all">Semua Sesi (Global)</option>
            {sessions.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.title} ({s.accessCode}) · {getPackageLabel(s.packageType, s.testType)}
              </option>
            ))}
          </select>
        </div>

        {activeSession && !isPending && (
          <button
            type="button"
            onClick={() => handleChange('all')}
            title="Reset ke Semua Sesi"
            aria-label="Reset Workspace ke Semua Sesi"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X size={13} />
          </button>
        )}
      </div>
    </div>
  );
}
