import React from 'react';
import { Plus, ClipboardList } from 'lucide-react';
import SessionRowActions from '@/components/admin/SessionRowActions';
import CreateSessionForm from '@/components/admin/CreateSessionForm';
import { getActiveWorkspaceSession } from '@/app/lib/workspace';
import { getPackageLabel, resolveSessionTests, TEST_LABEL_MAP } from '@/app/lib/sessionPackages';

export default async function SessionsPage() {
  const { allSessions: sessions, activeSessionId } = await getActiveWorkspaceSession();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: '#0a1628' }}>
            Sesi Tes &amp; Bundling Paket
          </h2>
          <p className="text-sm mt-1" style={{ color: '#64748b' }}>
            Buat paket sesi untuk setiap sekolah/batch, lalu klik <strong>Workspace</strong> untuk melihat partisipan, hasil tes, dan Decision Matrix khusus sesi tersebut.
          </p>
        </div>
      </div>

      {/* Quick Create Form with Package Builder */}
      <div
        className="p-6 rounded-2xl"
        style={{
          background: '#fff',
          border: '1px solid rgba(29,78,216,0.08)',
          boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
        }}
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg" style={{ background: 'rgba(37,99,235,0.08)' }}>
            <Plus size={16} style={{ color: '#2563eb' }} />
          </div>
          <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: '#64748b' }}>
            Buat Sesi / Paket Baru
          </h3>
        </div>
        <CreateSessionForm />
      </div>

      {/* Sessions Table */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: '#fff',
          border: '1px solid rgba(29,78,216,0.08)',
          boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
        }}
      >
        {/* Table Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid rgba(29,78,216,0.06)' }}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'rgba(37,99,235,0.08)' }}>
              <ClipboardList size={16} style={{ color: '#2563eb' }} />
            </div>
            <h3 className="text-sm font-bold" style={{ color: '#0a1628' }}>
              Daftar Sesi / Workspace ({sessions.length})
            </h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr style={{ background: 'rgba(29,78,216,0.03)', borderBottom: '1px solid rgba(29,78,216,0.06)' }}>
                <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: '#64748b' }}>Judul Sesi</th>
                <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: '#64748b' }}>Kode Akses</th>
                <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: '#64748b' }}>Paket &amp; Isi Tes</th>
                <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: '#64748b' }}>Status</th>
                <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: '#64748b' }}>Dibuat</th>
                <th className="px-6 py-3.5 text-[11px] font-bold uppercase tracking-wider text-right" style={{ color: '#64748b' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session, idx) => {
                const resolvedTests = resolveSessionTests(session);
                const pkgLabel = getPackageLabel(session.packageType, session.testType);
                const isCurrentWorkspace = session.id === activeSessionId;

                return (
                  <tr
                    key={session.id}
                    className={`transition-colors duration-150 group ${
                      isCurrentWorkspace ? 'bg-blue-50/40' : ''
                    }`}
                    style={{
                      borderBottom: idx < sessions.length - 1 ? '1px solid rgba(29,78,216,0.04)' : 'none',
                    }}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold" style={{ color: '#0a1628' }}>
                          {session.title}
                        </span>
                        {isCurrentWorkspace && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white">
                            Workspace Aktif
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <code
                        className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold"
                        style={{
                          background: 'rgba(29,78,216,0.06)',
                          color: '#2563eb',
                        }}
                      >
                        {session.accessCode}
                      </code>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1.5">
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold"
                          style={{
                            background: 'rgba(99,102,241,0.08)',
                            color: '#4f46e5',
                          }}
                        >
                          {pkgLabel}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {resolvedTests.map((t) => (
                            <span
                              key={t}
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200"
                            >
                              {TEST_LABEL_MAP[t]?.split(' (')[0] || t.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                        style={{
                          background: session.isActive ? 'rgba(16,185,129,0.08)' : 'rgba(100,116,139,0.08)',
                          color: session.isActive ? '#059669' : '#64748b',
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: session.isActive ? '#10b981' : '#94a3b8' }}
                        />
                        {session.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs" style={{ color: '#94a3b8' }}>
                        {new Date(session.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <SessionRowActions
                        sessionId={session.id}
                        sessionTitle={session.title}
                        accessCode={session.accessCode}
                        isActive={session.isActive}
                        isCurrentWorkspace={isCurrentWorkspace}
                      />
                    </td>
                  </tr>
                );
              })}
              {sessions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                        style={{ background: 'rgba(29,78,216,0.06)' }}
                      >
                        <ClipboardList size={24} style={{ color: '#94a3b8' }} />
                      </div>
                      <p className="text-sm font-medium" style={{ color: '#94a3b8' }}>Belum ada sesi tes</p>
                      <p className="text-xs mt-1" style={{ color: '#cbd5e1' }}>
                        Gunakan form di atas untuk membuat sesi atau paket pertama
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
