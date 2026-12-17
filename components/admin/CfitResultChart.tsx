'use client';

import React, { useState } from 'react';
import { BarChart3, Table2, LayoutGrid, AlertTriangle } from 'lucide-react';
import { evaluateCfitDetail } from '@/app/lib/norma/intelligenceHelper';

interface CfitResultChartProps {
  reportData: any;
  categoryUpper: string;
  userName?: string;
}

type ViewMode = 'both' | 'chart' | 'table';

const TIER_BADGE: Record<string, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CfitResultChart({
  reportData,
  categoryUpper,
  userName,
}: CfitResultChartProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('both');
  const evaluation = evaluateCfitDetail(reportData, categoryUpper);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
      {/* Header + View Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Analisis &amp; Grafik Profil CFIT {userName ? `· ${userName}` : ''}
          </h3>
          <p className="text-xs text-slate-500">
            {evaluation.scaleLabel} — Rincian Skor Subtes, Durasi Pengerjaan, dan Penjelasan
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
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100">
          <div className="text-[11px] font-bold uppercase text-blue-700">Total Skor Mentah</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {evaluation.totalCorrect} <span className="text-xs font-normal text-slate-500">/ {evaluation.maxTotal}</span>
          </div>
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
        <div
          className={`p-4 rounded-xl border flex flex-col justify-center ${
            evaluation.hasFlagRed
              ? 'bg-rose-50 border-rose-200'
              : 'bg-emerald-50/70 border-emerald-200'
          }`}
        >
          <div className="text-[11px] font-bold uppercase text-slate-500 mb-1">Kecepatan Pengerjaan</div>
          {evaluation.hasFlagRed ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
              <AlertTriangle size={14} /> Flag Merah (Terlalu Cepat)
            </span>
          ) : (
            <span className="text-xs font-bold text-emerald-700">✓ Wajar / Konsisten</span>
          )}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
          Penjelasan &amp; Interpretasi Hasil CFIT
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed">{evaluation.narrative}</p>
      </div>

      {/* Diagram Batang */}
      {(viewMode === 'both' || viewMode === 'chart') && (
        <div className="space-y-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/40">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900">Diagram Batang Skor per Subtes CFIT</h4>
            <span className="text-xs text-slate-500">Persentase Skor Benar terhadap Skor Maksimal</span>
          </div>

          <div className="space-y-4">
            {evaluation.subtests.map((sub) => (
              <div key={sub.key} className="space-y-1.5">
                <div className="flex flex-wrap justify-between items-center text-xs gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">{sub.label}</span>
                    {sub.isSuspicious && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                        🚩 Cepat
                      </span>
                    )}
                  </div>
                  <span className="font-semibold text-slate-600">
                    <strong className="text-blue-700">{sub.correct}</strong> / {sub.max} ({sub.pct}%)
                    {sub.durationSeconds !== undefined ? ` · ${sub.durationSeconds} dtk` : ''}
                  </span>
                </div>
                <div className="w-full h-4 rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(sub.pct, 4)}%`,
                      background: sub.isSuspicious
                        ? 'linear-gradient(90deg, #ef4444, #f97316)'
                        : sub.pct >= 70
                          ? 'linear-gradient(90deg, #10b981, #059669)'
                          : sub.pct >= 50
                            ? 'linear-gradient(90deg, #2563eb, #0ea5e9)'
                            : 'linear-gradient(90deg, #f59e0b, #ef4444)',
                    }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">{sub.aspect}</p>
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
                  <th className="px-4 py-3">Subtes</th>
                  <th className="px-3 py-3 text-center">Benar</th>
                  <th className="px-3 py-3 text-center">Salah</th>
                  <th className="px-3 py-3 text-center">Akurasi</th>
                  <th className="px-3 py-3 text-center">Durasi</th>
                  <th className="px-4 py-3 min-w-[280px]">Penjelasan Kemampuan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {evaluation.subtests.map((sub) => (
                  <tr key={sub.key} className={sub.isSuspicious ? 'bg-rose-50/40' : 'hover:bg-slate-50/70'}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{sub.label}</span>
                        {sub.isSuspicious && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                            Flag Merah
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500">{sub.aspect}</div>
                    </td>
                    <td className="px-3 py-3 text-center font-bold text-blue-700">
                      {sub.correct}/{sub.max}
                    </td>
                    <td className="px-3 py-3 text-center text-slate-600">{sub.wrong}</td>
                    <td className="px-3 py-3 text-center font-bold text-slate-800">{sub.pct}%</td>
                    <td className="px-3 py-3 text-center text-slate-600">
                      {sub.durationSeconds !== undefined ? `${sub.durationSeconds}s` : '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 leading-relaxed">{sub.explanation}</td>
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
