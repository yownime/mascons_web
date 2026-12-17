'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileDown,
  FileSpreadsheet,
  Search,
  X,
  BarChart3,
  Table2,
  LayoutGrid,
  Info,
} from 'lucide-react';
import { getPerformanceTier } from '@/app/lib/norma/intelligenceHelper';

interface CfitRow {
  id: number;
  userName: string;
  scores: number[];
  total: number;
  hasFlagRed?: boolean;
}

type ViewMode = 'both' | 'chart' | 'table';

const TIER_BADGE: Record<string, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

async function fetchCfitData(scale: 2 | 3): Promise<CfitRow[]> {
  const res = await fetch(`/api/cfit-recap?scale=${scale}`, { cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

function CfitTable({ scale }: { scale: 2 | 3 }) {
  const [data, setData] = useState<CfitRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('both');

  const isSkala2 = scale === 2;
  const testLabels = isSkala2
    ? ['SUBTES 1\n(Max 12)', 'SUBTES 2\n(Max 14)', 'SUBTES 3\n(Max 12)', 'SUBTES 4\n(Max 8)']
    : ['SUBTES 5\n(Max 13)', 'SUBTES 6\n(Max 14)', 'SUBTES 7\n(Max 13)', 'SUBTES 8\n(Max 10)'];
  const maxTotal = isSkala2 ? 46 : 50;

  useEffect(() => {
    fetchCfitData(scale).then((d) => {
      setData(d);
      setLoading(false);
    });
  }, [scale]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data;
    return data.filter((r) => r.userName.toLowerCase().includes(q));
  }, [data, searchQuery]);

  const avgPct =
    filtered.length > 0
      ? Math.round(
          filtered.reduce((acc, r) => acc + Math.round((r.total / maxTotal) * 100), 0) /
            filtered.length
        )
      : 0;

  const handleExport = async () => {
    const ExcelJS = (await import('exceljs')).default;
    const { saveAs } = await import('file-saver');
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet(`CFIT Skala ${scale}`);

    ws.addRow([`REKAPITULASI CFIT SKALA ${scale} (TEST ${isSkala2 ? '1–4' : '5–8'})`]);
    ws.addRow(['Tanggal: ' + new Date().toLocaleDateString('id-ID')]);
    ws.addRow([]);

    const offset = isSkala2 ? 0 : 4;
    const headers = [
      'NO',
      'NAMA LENGKAP',
      ...Array.from({ length: 4 }, (_, i) => `SUBTES ${i + 1 + offset}`),
      'TOTAL',
    ];
    const hr = ws.addRow(headers);
    hr.eachCell((c) => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
      c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      c.alignment = { horizontal: 'center' };
    });

    filtered.forEach((row, i) => {
      ws.addRow([i + 1, row.userName, ...row.scores, row.total]);
    });

    const buf = await wb.xlsx.writeBuffer();
    saveAs(new Blob([buf]), `cfit-skala${scale}-${Date.now()}.xlsx`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-400">
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-3" />
        Memuat data...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Penjelasan Subtes CFIT */}
      <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700 space-y-1.5">
        <div className="flex items-center gap-2 font-extrabold text-blue-900 uppercase tracking-wider text-[11px]">
          <Info size={14} />
          Penjelasan 4 Subtes CFIT Skala {scale} (Max {maxTotal} Poin)
        </div>
        <p className="leading-relaxed">
          <strong>Series:</strong> Penalaran kelanjutan pola sekuensial ·{' '}
          <strong>Classifications:</strong> Abstraksi &amp; pengelompokan konsep visual ·{' '}
          <strong>Matrices:</strong> Logika hubungan baris-kolom abstrak ·{' '}
          <strong>Conditions/Topology:</strong> Relasi posisi spasial &amp; syarat bidang geometris.{' '}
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
            placeholder={`Cari nama peserta CFIT Skala ${scale}...`}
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

          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:-translate-y-0.5 cursor-pointer"
            style={{
              background: 'linear-gradient(135deg,#1d4ed8,#0ea5e9)',
              color: 'white',
              boxShadow: '0 4px 12px rgba(29,78,216,0.3)',
            }}
          >
            <FileSpreadsheet size={15} />
            Export Excel
          </button>
        </div>
      </div>

      {/* Diagram Batang Perbandingan Peserta */}
      {(viewMode === 'both' || viewMode === 'chart') && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Diagram Batang Capaian Skor CFIT Skala {scale}
              </h3>
              <p className="text-xs text-slate-500">
                Perbandingan skor mentah total (Max {maxTotal}) · Rata-rata grup: <strong>{avgPct}%</strong>
              </p>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400 italic">
              {searchQuery
                ? `Tidak ada peserta yang cocok dengan "${searchQuery}".`
                : `Belum ada data hasil CFIT Skala ${scale}.`}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((row) => {
                const pct = Math.round((row.total / maxTotal) * 100);
                const tier = getPerformanceTier(pct);
                return (
                  <div key={row.id} className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/results/${row.id}`}
                          className="font-bold text-slate-800 hover:text-blue-700 hover:underline"
                        >
                          {row.userName}
                        </Link>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${TIER_BADGE[tier.color]}`}
                        >
                          {tier.label}
                        </span>
                        {row.hasFlagRed && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                            🚩 Cepat
                          </span>
                        )}
                      </div>
                      <span className="text-slate-600 font-medium">
                        Subtes: [{row.scores.join(' / ')}] ·{' '}
                        <strong className="text-blue-700">
                          {row.total}/{maxTotal}
                        </strong>{' '}
                        ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.max(pct, 3)}%`,
                          background: row.hasFlagRed
                            ? 'linear-gradient(90deg, #ef4444, #f97316)'
                            : pct >= 70
                              ? 'linear-gradient(90deg, #10b981, #059669)'
                              : pct >= 50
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

      {/* Tabel Rekap */}
      {(viewMode === 'both' || viewMode === 'table') && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap text-sm">
              <thead>
                <tr style={{ background: 'linear-gradient(135deg,#0a1628,#1e3a8a)', color: 'white' }}>
                  <th className="px-4 py-3 text-center font-semibold">NO</th>
                  <th className="px-4 py-3 font-semibold">NAMA LENGKAP</th>
                  {testLabels.map((lbl, i) => (
                    <th
                      key={i}
                      className="px-3 py-3 text-center font-semibold"
                      style={{ fontSize: '11px', lineHeight: '1.3' }}
                    >
                      {lbl.split('\n').map((l, j) => (
                        <span key={j} className="block">
                          {l}
                        </span>
                      ))}
                    </th>
                  ))}
                  <th
                    className="px-4 py-3 text-center font-semibold"
                    style={{ background: 'rgba(255,255,255,0.12)' }}
                  >
                    TOTAL
                    <br />
                    <span style={{ fontSize: '10px', fontWeight: 'normal' }}>(Max {maxTotal})</span>
                  </th>
                  <th className="px-4 py-3 font-semibold">KRITERIA &amp; PENJELASAN</th>
                  <th className="px-3 py-3 text-center font-semibold">AKSI</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-400 italic">
                      {searchQuery
                        ? `Tidak ada peserta bernama "${searchQuery}".`
                        : `Belum ada data hasil CFIT Skala ${scale}.`}
                    </td>
                  </tr>
                ) : (
                  filtered.map((row, idx) => {
                    const pct = Math.round((row.total / maxTotal) * 100);
                    const tier = getPerformanceTier(pct);
                    return (
                      <tr
                        key={row.id}
                        className="border-t border-slate-100 hover:bg-blue-50/30 transition-colors"
                      >
                        <td className="px-4 py-3 text-center text-slate-500 font-medium">{idx + 1}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          <div className="flex items-center gap-2">
                            <span>{row.userName}</span>
                            {row.hasFlagRed && (
                              <span
                                className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200"
                                title="Terindikasi durasi subtes terlalu cepat / asal jawab"
                              >
                                🚩 Cepat
                              </span>
                            )}
                          </div>
                        </td>
                        {row.scores.map((s, i) => (
                          <td key={i} className="px-3 py-3 text-center text-slate-700">
                            {s}
                          </td>
                        ))}
                        <td className="px-4 py-3 text-center font-bold" style={{ color: '#1d4ed8' }}>
                          {row.total}{' '}
                          <span className="text-[11px] font-normal text-slate-400">({pct}%)</span>
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-normal min-w-[230px]">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border mb-1 ${TIER_BADGE[tier.color]}`}
                          >
                            {tier.label}
                          </span>
                          <p className="text-slate-500 text-[11px] leading-snug">{tier.summary}</p>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <Link
                            href={`/admin/results/${row.id}`}
                            className="inline-flex items-center justify-center p-2 rounded-lg transition-colors hover:bg-blue-100"
                            style={{ color: '#2563eb' }}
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

export default function CfitSkalaTab({ defaultScale = 2 }: { defaultScale?: 2 | 3 }) {
  const [activeTab, setActiveTab] = useState<2 | 3>(defaultScale as 2 | 3);

  const tabs: { scale: 2 | 3; label: string; sub: string }[] = [
    { scale: 2, label: 'CFIT Skala 2', sub: 'Test 1 – 4' },
    { scale: 3, label: 'CFIT Skala 3', sub: 'Test 5 – 8' },
  ];

  return (
    <div className="space-y-5">
      {/* Tab buttons */}
      <div className="flex gap-3">
        {tabs.map(({ scale, label, sub }) => {
          const active = activeTab === scale;
          return (
            <button
              key={scale}
              onClick={() => setActiveTab(scale)}
              className="flex flex-col items-start px-5 py-3 rounded-2xl border-2 transition-all duration-200 cursor-pointer"
              style={{
                borderColor: active ? '#1d4ed8' : '#e2e8f0',
                background: active
                  ? 'linear-gradient(135deg,rgba(29,78,216,0.08),rgba(14,165,233,0.06))'
                  : 'white',
                boxShadow: active ? '0 4px 20px rgba(29,78,216,0.12)' : '0 1px 4px rgba(0,0,0,0.04)',
              }}
            >
              <span className="font-bold text-sm" style={{ color: active ? '#1d4ed8' : '#334155' }}>
                {label}
              </span>
              <span className="text-xs mt-0.5" style={{ color: active ? '#3b82f6' : '#94a3b8' }}>
                {sub}
              </span>
            </button>
          );
        })}
      </div>

      {/* Table + Bar Chart + Search for active tab */}
      <CfitTable key={activeTab} scale={activeTab} />
    </div>
  );
}
