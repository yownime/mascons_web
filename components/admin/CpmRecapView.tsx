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
  Info,
} from 'lucide-react';
import ExportExcelButton from '@/components/admin/ExportExcelButton';
import { getPerformanceTier } from '@/app/lib/norma/intelligenceHelper';

export interface CpmRecapRow {
  id: number;
  userName: string;
  correctA: number;
  correctB: number;
  correctAB: number;
  totalCorrect: number;
  totalWrong: number;
  percentage: string;
  pctNum: number;
}

type ViewMode = 'both' | 'chart' | 'table';

const TIER_BADGE: Record<string, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CpmRecapView({ data }: { data: CpmRecapRow[] }) {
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
      {/* Penjelasan Tes CPM */}
      <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700 space-y-1.5">
        <div className="flex items-center gap-2 font-extrabold text-blue-900 uppercase tracking-wider text-[11px]">
          <Info size={14} />
          Penjelasan Aspek Penilaian CPM (36 Soal)
        </div>
        <p className="leading-relaxed">
          <strong>Set A (12 soal):</strong> Persepsi pola visual &amp; kesamaan bentuk dasar ·{' '}
          <strong>Set AB (12 soal):</strong> Relasi spasial &amp; simetri konfigurasi ·{' '}
          <strong>Set B (12 soal):</strong> Penalaran analogis abstrak non-verbal.{' '}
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
            placeholder="Cari nama peserta CPM..."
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

      {/* Diagram Batang Perbandingan Peserta */}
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
                Diagram Batang Capaian Skor CPM Peserta
              </h3>
              <p className="text-xs text-slate-500">
                Perbandingan skor total (Max 36) &amp; akurasi tiap peserta · Rata-rata grup: <strong>{avgPct}%</strong>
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
                        A:{item.correctA} · AB:{item.correctAB} · B:{item.correctB} ·{' '}
                        <strong className="text-blue-700">{item.totalCorrect}/36</strong> ({item.percentage})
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

      {/* Tabel Rekap CPM */}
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
              <thead
                style={{
                  background: 'rgba(29,78,216,0.03)',
                  borderBottom: '1px solid rgba(29,78,216,0.06)',
                }}
              >
                <tr>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 border-r border-slate-100">
                    NO
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 border-r border-slate-100">
                    NAMA LENGKAP
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 border-r border-slate-100 text-center">
                    SET A<br />
                    <span className="text-[10px] font-normal">(Max 12)</span>
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 border-r border-slate-100 text-center">
                    SET AB<br />
                    <span className="text-[10px] font-normal">(Max 12)</span>
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 border-r border-slate-100 text-center">
                    SET B<br />
                    <span className="text-[10px] font-normal">(Max 12)</span>
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-blue-700 border-r border-slate-100 text-center">
                    TOTAL BENAR<br />
                    <span className="text-[10px] font-normal">(Max 36)</span>
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 border-r border-slate-100 text-center">
                    SALAH
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 border-r border-slate-100 text-center">
                    PERSENTASE
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 border-r border-slate-100">
                    KRITERIA &amp; PENJELASAN
                  </th>
                  <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-600 text-center">
                    AKSI
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-6 py-12 text-center text-slate-500 italic text-sm">
                      {searchQuery
                        ? `Tidak ada peserta bernama "${searchQuery}".`
                        : 'Belum ada data hasil tes CPM.'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, index) => {
                    const tier = getPerformanceTier(item.pctNum);
                    return (
                      <tr key={item.id} className="transition-colors duration-150 hover:bg-blue-50/25">
                        <td className="px-4 py-3 text-sm font-medium border-r border-slate-100">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-slate-900 border-r border-slate-100">
                          {item.userName}
                        </td>
                        <td className="px-4 py-3 text-sm text-center border-r border-slate-100 text-slate-700">
                          {item.correctA}
                        </td>
                        <td className="px-4 py-3 text-sm text-center border-r border-slate-100 text-slate-700">
                          {item.correctAB}
                        </td>
                        <td className="px-4 py-3 text-sm text-center border-r border-slate-100 text-slate-700">
                          {item.correctB}
                        </td>
                        <td className="px-4 py-3 text-sm text-center font-bold text-blue-700 border-r border-slate-100 bg-blue-50/40">
                          {item.totalCorrect}
                        </td>
                        <td className="px-4 py-3 text-sm text-center border-r border-slate-100 text-slate-700">
                          {item.totalWrong}
                        </td>
                        <td className="px-4 py-3 text-sm text-center font-semibold border-r border-slate-100 text-slate-700">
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
                            <FileDown size={17} />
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
