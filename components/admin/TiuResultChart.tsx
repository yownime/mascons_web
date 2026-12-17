'use client';

import React, { useState } from 'react';
import { BarChart3, Table2, LayoutGrid } from 'lucide-react';
import { evaluateTiuDetail } from '@/app/lib/norma/intelligenceHelper';

interface TiuResultChartProps {
  reportData: any;
  userName?: string;
}

type ViewMode = 'both' | 'chart' | 'table';

const TIER_BADGE: Record<string, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

const BAR_COLORS: Record<'emerald' | 'rose' | 'amber', string> = {
  emerald: 'linear-gradient(90deg, #10b981, #059669)',
  rose: 'linear-gradient(90deg, #ef4444, #f43f5e)',
  amber: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
};

export default function TiuResultChart({ reportData, userName }: TiuResultChartProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('both');
  const evaluation = evaluateTiuDetail(reportData);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
      {/* Header + View Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Analisis &amp; Grafik Profil TIU {userName ? `· ${userName}` : ''}
          </h3>
          <p className="text-xs text-slate-500">
            Tes Inteligensi Umum ({evaluation.total} Soal) — Ringkasan Skor, Proporsi Jawaban, dan Penjelasan
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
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
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon size={13} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100">
          <div className="text-[11px] font-bold uppercase text-emerald-700">Benar</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {evaluation.correct} <span className="text-xs font-normal text-slate-500">/ {evaluation.total}</span>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-100">
          <div className="text-[11px] font-bold uppercase text-rose-700">Salah</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{evaluation.wrong}</div>
        </div>
        <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100">
          <div className="text-[11px] font-bold uppercase text-blue-700">Persentase Skor</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{evaluation.pct}%</div>
        </div>
        <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col justify-center">
          <div className="text-[11px] font-bold uppercase text-slate-500 mb-1.5">Kriteria Capaian</div>
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border w-fit ${TIER_BADGE[evaluation.tier.color]}`}
          >
            {evaluation.tier.label}
          </span>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
          Penjelasan &amp; Interpretasi Hasil TIU
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed">{evaluation.narrative}</p>
      </div>

      {/* Diagram Batang */}
      {(viewMode === 'both' || viewMode === 'chart') && (
        <div className="space-y-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/40">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900">Diagram Batang Distribusi Jawaban TIU</h4>
            <span className="text-xs text-slate-500">Total {evaluation.total} Soal</span>
          </div>

          <div className="space-y-4">
            {evaluation.breakdown.map((item) => (
              <div key={item.key} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800">{item.label}</span>
                  <span className="font-semibold text-slate-600">
                    <strong className="text-slate-900">{item.value}</strong> / {item.max} ({item.pct}%)
                  </span>
                </div>
                <div className="w-full h-4 rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(item.pct, item.value > 0 ? 4 : 0)}%`,
                      background: BAR_COLORS[item.color],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabel Rincian & Penjelasan */}
      {(viewMode === 'both' || viewMode === 'table') && (
        <div className="rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <th className="px-4 py-3">Indikator</th>
                  <th className="px-3 py-3 text-center">Jumlah</th>
                  <th className="px-3 py-3 text-center">Persentase</th>
                  <th className="px-4 py-3 min-w-[280px]">Penjelasan &amp; Interpretasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {evaluation.breakdown.map((item) => (
                  <tr key={item.key} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-bold text-slate-900">{item.label}</td>
                    <td className="px-3 py-3 text-center font-bold text-slate-800">
                      {item.value}/{item.max}
                    </td>
                    <td className="px-3 py-3 text-center font-bold text-blue-700">{item.pct}%</td>
                    <td className="px-4 py-3 text-slate-600 leading-relaxed">{item.explanation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
