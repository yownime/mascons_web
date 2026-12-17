'use client';

import React from 'react';
import {
  evaluateEppsProfile,
  EPPS_DIMENSION_ORDER,
  EPPS_PRIMARY_DIMENSIONS,
} from '@/app/lib/norma/eppsNorma';

interface EppsRadarChartProps {
  scores: { [dim: string]: number };
  consistencyScore?: number;
  userName?: string;
}

function getKriteriaBadgeStyle(normaScore: number): {
  bg: string;
  text: string;
  border: string;
} {
  if (normaScore >= 85) {
    return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
  }
  if (normaScore === 75) {
    return { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-300' };
  }
  if (normaScore === 65) {
    return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' };
  }
  return { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200' };
}

export default function EppsRadarChart({ scores, consistencyScore, userName }: EppsRadarChartProps) {
  const dimensions = EPPS_DIMENSION_ORDER;
  const evaluation = evaluateEppsProfile(scores, consistencyScore ?? 0);

  const maxVal = 28;
  const size = 380;
  const center = size / 2;
  const radius = center - 55;
  const totalAxes = dimensions.length;
  const angleStep = (Math.PI * 2) / totalAxes;
  const gridLevels = [0.25, 0.5, 0.75, 1.0];

  const points = dimensions.map((dim, i) => {
    const raw = scores[dim] || 0;
    const normVal = Math.min(Math.max(raw / maxVal, 0), 1);
    const angle = i * angleStep - Math.PI / 2;
    const x = center + radius * normVal * Math.cos(angle);
    const y = center + radius * normVal * Math.sin(angle);
    return { x, y, dim, raw };
  });

  const polygonPointsStr = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const isValid = consistencyScore === undefined || evaluation.consistency.isValid;
  const primaryDims = evaluation.dimensions.filter((d) => d.isPrimary);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Profil Kepribadian EPPS {userName ? `· ${userName}` : ''}
          </h3>
          <p className="text-xs text-slate-500">
            Visualisasi &amp; Tabulasi Lengkap 16 Aspek EPPS (15 Dimensi + 16. Konsistensi) sesuai Norma Excel
          </p>
        </div>
        {consistencyScore !== undefined && (
          <div>
            {isValid ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                ✓ Konsistensi: {evaluation.consistency.score}/15 (VALID)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                ⚠️ Konsistensi: {evaluation.consistency.score}/15 (TIDAK VALID)
              </span>
            )}
          </div>
        )}
      </div>

      {/* Radar + Interpretasi Utama */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Radar SVG */}
        <div className="lg:col-span-6 flex justify-center">
          <svg width={size} height={size} className="overflow-visible select-none max-w-full">
            <defs>
              <linearGradient id="eppsGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.25" />
              </linearGradient>
            </defs>

            {gridLevels.map((lvl, idx) => {
              const polyPoints = dimensions
                .map((_, i) => {
                  const angle = i * angleStep - Math.PI / 2;
                  const x = center + radius * lvl * Math.cos(angle);
                  const y = center + radius * lvl * Math.sin(angle);
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(' ');

              return (
                <polygon
                  key={idx}
                  points={polyPoints}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth={idx === gridLevels.length - 1 ? '1.5' : '1'}
                  strokeDasharray={idx < gridLevels.length - 1 ? '3 3' : 'none'}
                />
              );
            })}

            {dimensions.map((dim, i) => {
              const angle = i * angleStep - Math.PI / 2;
              const x2 = center + radius * Math.cos(angle);
              const y2 = center + radius * Math.sin(angle);
              const labelDist = radius + 24;
              const lx = center + labelDist * Math.cos(angle);
              const ly = center + labelDist * Math.sin(angle);
              const isPrimary = EPPS_PRIMARY_DIMENSIONS.has(dim);

              return (
                <g key={dim}>
                  <line x1={center} y1={center} x2={x2} y2={y2} stroke="#cbd5e1" strokeWidth="1" />
                  <text
                    x={lx}
                    y={ly + 3}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isPrimary ? '800' : '600'}
                    fill={isPrimary ? '#dc2626' : '#64748b'}
                  >
                    {dim}
                  </text>
                </g>
              );
            })}

            <polygon
              points={polygonPointsStr}
              fill="url(#eppsGradient)"
              stroke="#4f46e5"
              strokeWidth="2.5"
            />

            {points.map((p, i) => {
              const isPrimary = EPPS_PRIMARY_DIMENSIONS.has(p.dim);
              return (
                <g key={i}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isPrimary ? 4.8 : 3.5}
                    fill={isPrimary ? '#dc2626' : '#ffffff'}
                    stroke={isPrimary ? '#dc2626' : '#4f46e5'}
                    strokeWidth={2}
                  />
                  <text
                    x={p.x}
                    y={p.y - 8}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill={isPrimary ? '#991b1b' : '#312e81'}
                  >
                    {p.raw}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interpretasi Utama (Patokan 6 Dimensi Merah & Ambang 75/CT) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-2xl p-4 bg-rose-50/70 border border-rose-200">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                Patokan Utama Hasil Interpretasi (6 Aspek Merah · Ambang ≥ 75/CT)
              </h4>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">
                {evaluation.primaryMet.length}/6 Memenuhi ≥ CT
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
              {primaryDims.map((d) => {
                const badge = getKriteriaBadgeStyle(d.normaScore);
                return (
                  <div
                    key={d.code}
                    className="bg-white rounded-xl p-2.5 border border-rose-100 shadow-2xs"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-extrabold text-rose-700">{d.code}</span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        {d.kriteriaCode} ({d.normaScore})
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Skor: <strong className="text-slate-800">{d.rawScore}</strong> · {d.kriteriaLabel}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-slate-700 leading-relaxed bg-white/80 rounded-xl p-3 border border-rose-100">
              {evaluation.primaryNarrative}
            </p>
          </div>

          <div className="rounded-xl p-3.5 bg-slate-50 border border-slate-200 text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="font-bold text-slate-700">Keterangan Norma Excel:</span>
            <span><strong>TS</strong> (95): Tinggi Sekali</span>
            <span><strong>T</strong> (85): Tinggi</span>
            <span className="text-rose-700 font-bold"><strong>CT</strong> (75): Cukup Tinggi (Patokan)</span>
            <span><strong>S</strong> (65): Sedang</span>
            <span><strong>AR</strong> (55): Agak Rendah</span>
            <span><strong>R</strong> (45): Rendah</span>
            <span><strong>RS</strong> (35): Rendah Sekali</span>
          </div>
        </div>
      </div>

      {/* Tabel Lengkap 16 Aspek EPPS */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900">
              Hasil Lengkap 16 Aspek EPPS (15 Dimensi + 16. Konsistensi)
            </h4>
            <p className="text-xs text-slate-500">
              Dimensi bertanda merah merupakan patokan utama kebutuhan sesuai tabulasi norma Excel.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <th className="px-3.5 py-3 text-center w-12">No</th>
                  <th className="px-4 py-3 min-w-[210px]">Dimensi / Aspek</th>
                  <th className="px-3 py-3 text-center">Skor Mentah</th>
                  <th className="px-3 py-3 text-center">Norma</th>
                  <th className="px-4 py-3 text-center min-w-[140px]">Kriteria Hasil</th>
                  <th className="px-4 py-3 min-w-[300px]">Penjelasan &amp; Interpretasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="bg-rose-50/70">
                  <td colSpan={6} className="px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider text-rose-800">
                    Bagian 1 · 6 Dimensi Patokan Utama (Ditandai Merah pada Tabulasi Excel · Ambang ≥ 75/CT)
                  </td>
                </tr>
                {evaluation.dimensions
                  .filter((d) => d.isPrimary)
                  .map((dim) => {
                    const badge = getKriteriaBadgeStyle(dim.normaScore);
                    return (
                      <tr
                        key={dim.code}
                        className="bg-rose-50/25 hover:bg-rose-50/50 transition-colors"
                      >
                        <td className="px-3.5 py-3 text-center font-bold text-rose-700">
                          {dim.index}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md font-extrabold text-[11px] bg-rose-600 text-white">
                              {dim.code}
                            </span>
                            <span className="font-bold text-slate-900">{dim.name}</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200">
                              Patokan Utama
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center font-bold text-slate-800">
                          {dim.rawScore} <span className="text-[10px] text-slate-400 font-normal">/28</span>
                        </td>
                        <td className="px-3 py-3 text-center font-extrabold text-slate-800">
                          {dim.normaScore}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${badge.bg} ${badge.text} ${badge.border}`}
                          >
                            {dim.kriteriaCode} · {dim.kriteriaLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 leading-relaxed">
                          {dim.explanation}
                        </td>
                      </tr>
                    );
                  })}

                <tr className="bg-slate-50/90">
                  <td colSpan={6} className="px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                    Bagian 2 · 9 Dimensi Pendukung
                  </td>
                </tr>
                {evaluation.dimensions
                  .filter((d) => !d.isPrimary)
                  .map((dim) => {
                    const badge = getKriteriaBadgeStyle(dim.normaScore);
                    return (
                      <tr
                        key={dim.code}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-3.5 py-3 text-center font-bold text-slate-500">
                          {dim.index}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md font-extrabold text-[11px] bg-indigo-50 text-indigo-700">
                              {dim.code}
                            </span>
                            <span className="font-bold text-slate-900">{dim.name}</span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-center font-bold text-slate-800">
                          {dim.rawScore} <span className="text-[10px] text-slate-400 font-normal">/28</span>
                        </td>
                        <td className="px-3 py-3 text-center font-extrabold text-slate-800">
                          {dim.normaScore}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${badge.bg} ${badge.text} ${badge.border}`}
                          >
                            {dim.kriteriaCode} · {dim.kriteriaLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 leading-relaxed">
                          {dim.explanation}
                        </td>
                      </tr>
                    );
                  })}

                {/* Baris 16: Konsistensi */}
                <tr
                  className={
                    evaluation.consistency.isValid
                      ? 'bg-emerald-50/40 border-t-2 border-slate-200'
                      : 'bg-rose-50/60 border-t-2 border-rose-200'
                  }
                >
                  <td className="px-3.5 py-3.5 text-center font-extrabold text-slate-700">16</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-md font-extrabold text-[11px] ${
                          evaluation.consistency.isValid
                            ? 'bg-emerald-600 text-white'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        CON
                      </span>
                      <span className="font-extrabold text-slate-900">
                        {evaluation.consistency.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-center font-extrabold text-slate-900">
                    {evaluation.consistency.score}/15
                  </td>
                  <td className="px-3 py-3.5 text-center font-bold text-slate-700">
                    {evaluation.consistency.percentage}%
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
                        evaluation.consistency.isValid
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}
                    >
                      {evaluation.consistency.isValid ? '✓ VALID' : '⚠️ TIDAK VALID'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 leading-relaxed font-medium">
                    {evaluation.consistency.explanation}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
