'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  X,
  BarChart3,
  Table2,
  LayoutGrid,
  FileDown,
  Lightbulb,
  Info,
} from 'lucide-react';
import ExportExcelButton from '@/components/admin/ExportExcelButton';
import { getPerformanceTier } from '@/app/lib/norma/intelligenceHelper';

export interface TiuRecapRow {
  id: number;
  userName: string;
  correct: number;
  wrong: number;
  unanswered: number;
  percentage: string;
  pctNum: number;
  total: number;
}

type ViewMode = 'both' | 'chart' | 'table';

const TIER_BADGE: Record<string, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function TiuRecapView({ data }: { data: TiuRecapRow[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('both');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data;
    return data.filter((row) => row.userName.toLowerCase().includes(q));
  }, [data, searchQuery]);

  const avgPct =
    filtered.length > 0
      ? Math.round(filtered.reduce((acc, r) => acc + r.pctNum, 0) / filtered.length)
      : 0;

  return (
    <div className="space-y-5">
      {/* Penjelasan Tes TIU */}
      <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700 space-y-1.5">
        <div className="flex items-center gap-2 font-extrabold text-blue-900 uppercase tracking-wider text-[11px]">
          <Info size={14} />
          Penjelasan Tes Inteligensi Umum (TIU · 30 Soal)
        </div>
        <p className="leading-relaxed">
          Mengukur kapasitas intelektual umum meliputi <strong>penalaran logis</strong>,{' '}
          <strong>kemampuan verbal</strong>, <strong>numerik</strong>, dan <strong>spasial</strong> dalam batas waktu 10 menit.{' '}
          <span className="text-slate-500">
            Kriteria: ≥85% Sangat Baik · 70–84% Baik · 50–69% Cukup · &lt;50% Perlu Penguatan.
          </span>
        </p>
      </div>

      {/* Toolbar: Search + View Switcher + Export */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama peserta TIU..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl text-sm bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-slate-800"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-slate-500 font-medium">
            Menampilkan <strong className="text-blue-700">{filtered.length}</strong> dari {data.length} peserta
          </span>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-slate-200">
            {[
              { id: 'both' as const, label: 'Keduanya', Icon: LayoutGrid },
              { id: 'chart' as const, label: 'Diagram Batang', Icon: BarChart3 },
              { id: 'table' as const, label: 'Tabel', Icon: Table2 },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setViewMode(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon size={13} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <ExportExcelButton data={filtered} />
        </div>
      </div>

      {/* Diagram Batang */}
      {(viewMode === 'both' || viewMode === 'chart') && (
        <div
          className="rounded-2xl p-6 space-y-4"
          style={{
            background: '#fff',
            border: '1px solid rgba(29,78,216,0.08)',
            boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Diagram Batang Capaian Skor TIU Peserta
              </h3>
              <p className="text-xs text-slate-500">
                Perbandingan skor benar, salah, dan ketuntasan · Rata-rata grup: <strong>{avgPct}%</strong>
              </p>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400 italic">
              Tidak ada peserta yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const tier = getPerformanceTier(item.pctNum);
                return (
                  <div key={item.id} className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/results/${item.id}`}
                          className="font-bold text-slate-800 hover:text-blue-700 hover:underline"
                        >
                          {item.userName}
                        </Link>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${TIER_BADGE[tier.color]}`}
                        >
                          {tier.label}
                        </span>
                      </div>
                      <span className="text-slate-600 font-medium">
                        Benar: <strong className="text-blue-700">{item.correct}/{item.total}</strong> · Salah: {item.wrong} · Kosong: {item.unanswered} ({item.percentage})
                      </span>
                    </div>
                    <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(item.pctNum, 3)}%`,
                          background:
                            item.pctNum >= 70
                              ? 'linear-gradient(90deg, #10b981, #059669)'
                              : item.pctNum >= 50
                                ? 'linear-gradient(90deg, #2563eb, #0ea5e9)'
                                : 'linear-gradient(90deg, #f59e0b, #ef4444)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tabel Rekap TIU */}
      {(viewMode === 'both' || viewMode === 'table') && (
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: '#fff',
            border: '1px solid rgba(29,78,216,0.08)',
            boxShadow: '0 2px 20px rgba(29,78,216,0.04)',
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead>
                <tr
                  style={{
                    background: 'rgba(29,78,216,0.03)',
                    borderBottom: '1px solid rgba(29,78,216,0.06)',
                  }}
                >
                  <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-r border-slate-100">
                    NO
                  </th>
                  <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-r border-slate-100">
                    NAMA LENGKAP
                  </th>
                  <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center text-blue-600 border-r border-slate-100">
                    BENAR<br />
                    <span className="text-[10px] font-normal text-slate-400">(Max 30)</span>
                  </th>
                  <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center text-slate-500 border-r border-slate-100">
                    SALAH
                  </th>
                  <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center text-slate-500 border-r border-slate-100">
                    KOSONG
                  </th>
                  <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center text-slate-500 border-r border-slate-100">
                    PERSENTASE
                  </th>
                  <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-r border-slate-100">
                    KRITERIA &amp; PENJELASAN
                  </th>
                  <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center text-slate-500">
                    AKSI
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <div
                          className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                          style={{ background: 'rgba(29,78,216,0.06)' }}
                        >
                          <Lightbulb size={24} style={{ color: '#94a3b8' }} />
                        </div>
                        <p className="text-sm font-medium text-slate-400">
                          {searchQuery
                            ? `Tidak ada peserta bernama "${searchQuery}".`
                            : 'Belum ada data hasil tes TIU'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, index) => {
                    const tier = getPerformanceTier(item.pctNum);
                    return (
                      <tr
                        key={item.id}
                        className="transition-colors duration-150 hover:bg-blue-50/25"
                        style={{
                          borderBottom:
                            index < filtered.length - 1 ? '1px solid rgba(29,78,216,0.04)' : 'none',
                        }}
                      >
                        <td className="px-4 py-3 text-sm font-medium text-slate-900 border-r border-slate-100">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-slate-900 border-r border-slate-100">
                          {item.userName}
                        </td>
                        <td className="px-4 py-3 text-center text-sm font-bold text-blue-600 border-r border-slate-100 bg-blue-50/30">
                          {item.correct}
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-slate-600 border-r border-slate-100">
                          {item.wrong}
                        </td>
                        <td className="px-4 py-3 text-center text-sm text-slate-600 border-r border-slate-100">
                          {item.unanswered}
                        </td>
                        <td className="px-4 py-3 text-center text-sm font-semibold text-slate-700 border-r border-slate-100">
                          {item.percentage}
                        </td>
                        <td className="px-4 py-3 text-xs border-r border-slate-100 whitespace-normal min-w-[240px]">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border mb-1 ${TIER_BADGE[tier.color]}`}
                          >
                            {tier.label}
                          </span>
                          <p className="text-slate-500 text-[11px] leading-snug">{tier.summary}</p>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Link
                            href={`/admin/results/${item.id}`}
                            className="inline-flex items-center justify-center p-2 rounded-lg transition-all duration-200 hover:-translate-y-0.5"
                            style={{ background: 'rgba(29,78,216,0.06)', color: '#2563eb' }}
                            title="Lihat Detail Grafik, Tabel & Penjelasan"
                          >
                            <FileDown size={16} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
