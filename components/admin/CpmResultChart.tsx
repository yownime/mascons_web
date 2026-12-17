'use client';

import React, { useState } from 'react';
import { BarChart3, Table2, LayoutGrid } from 'lucide-react';
import { evaluateCpmDetail } from '@/app/lib/norma/intelligenceHelper';

interface CpmResultChartProps {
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

export default function CpmResultChart({ reportData, userName }: CpmResultChartProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('both');
  const evaluation = evaluateCpmDetail(reportData);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
      {/* Header + View Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Analisis &amp; Grafik Profil CPM {userName ? `· ${userName}` : ''}
          </h3>
          <p className="text-xs text-slate-500">
            Coloured Progressive Matrices (36 Soal) — Penilaian per Set A, AB, dan B beserta Penjelasan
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

      {/* Summary KPI + Penjelasan Umum */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100">
          <div className="text-[11px] font-bold uppercase text-blue-700">Total Benar</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {evaluation.totalCorrect} <span className="text-xs font-normal text-slate-500">/ {evaluation.totalQuestions}</span>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div className="text-[11px] font-bold uppercase text-slate-500">Total Salah</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{evaluation.totalWrong}</div>
        </div>
        <div className="p-4 rounded-xl bg-cyan-50/70 border border-cyan-100">
          <div className="text-[11px] font-bold uppercase text-cyan-700">Akurasi</div>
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
          Penjelasan &amp; Interpretasi Hasil CPM
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed">{evaluation.narrative}</p>
      </div>

      {/* Diagram Batang */}
      {(viewMode === 'both' || viewMode === 'chart') && (
        <div className="space-y-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/40">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900">Diagram Batang Skor per Set Soal CPM</h4>
            <span className="text-xs text-slate-500">Skala 0 – 100% (Max 12 per Set)</span>
          </div>

          <div className="space-y-4">
            {evaluation.sets.map((s) => (
              <div key={s.key} className="space-y-1.5">
                <div className="flex flex-wrap justify-between items-center text-xs gap-2">
                  <span className="font-bold text-slate-800">{s.label}</span>
                  <span className="font-semibold text-slate-600">
                    <strong className="text-blue-700">{s.correct}</strong> / {s.max} benar ({s.pct}%)
                  </span>
                </div>
                <div className="w-full h-4 rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(s.pct, 4)}%`,
                      background:
                        s.pct >= 70
                          ? 'linear-gradient(90deg, #10b981, #059669)'
                          : s.pct >= 50
                            ? 'linear-gradient(90deg, #2563eb, #0ea5e9)'
                            : 'linear-gradient(90deg, #f59e0b, #ef4444)',
                    }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">{s.aspect}</p>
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
                  <th className="px-4 py-3">Set Soal</th>
                  <th className="px-3 py-3 text-center">Benar</th>
                  <th className="px-3 py-3 text-center">Salah</th>
                  <th className="px-3 py-3 text-center">Akurasi</th>
                  <th className="px-4 py-3 min-w-[280px]">Penjelasan Kemampuan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {evaluation.sets.map((s) => (
                  <tr key={s.key} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{s.label}</div>
                      <div className="text-[11px] text-slate-500">{s.aspect}</div>
                    </td>
                    <td className="px-3 py-3 text-center font-bold text-blue-700">
                      {s.correct}/{s.max}
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600">{s.wrong}</td>
                    <td className="px-3 py-3 text-center font-bold text-slate-800">{s.pct}%</td>
                    <td className="px-4 py-3 text-slate-600 leading-relaxed">{s.explanation}</td>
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
