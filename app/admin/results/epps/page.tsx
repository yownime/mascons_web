import React from 'react';
import { db } from '@/app/lib/db';
import { testResults, testParticipants, users } from '@/db/schema';
import { and, desc, eq, inArray } from 'drizzle-orm';
import ExportExcelButton from '@/components/admin/ExportExcelButton';
import { ArrowLeft, FileDown, Users } from 'lucide-react';
import Link from 'next/link';
import { getActiveSessionIdOnly } from '@/app/lib/workspace';
import {
  EPPS_DIMENSION_ORDER,
  EPPS_PRIORITY_DISPLAY_ORDER,
  EPPS_PRIMARY_DIMENSIONS,
  evaluateEppsProfile,
  extractEppsConsistencyScore,
  extractEppsRawScores,
} from '@/app/lib/norma/eppsNorma';

export default async function EppsRecapPage() {
  const activeSessionId = await getActiveSessionIdOnly();

  const results = await db
    .select({
      id: testResults.id,
      participantId: testResults.participantId,
      reportData: testResults.reportData,
      createdAt: testResults.createdAt,
      userName: users.fullName,
    })
    .from(testResults)
    .innerJoin(testParticipants, eq(testResults.participantId, testParticipants.id))
    .innerJoin(users, eq(testParticipants.userId, users.id))
    .where(
      activeSessionId
        ? and(
            inArray(testResults.category, ['EPPS', 'epps']),
            eq(testParticipants.sessionId, activeSessionId)
          )
        : inArray(testResults.category, ['EPPS', 'epps'])
    )
    .orderBy(desc(testResults.createdAt));

  const processedData = results.map((result) => {
    const reportData = result.reportData as any;
    const rawMap = extractEppsRawScores(reportData);
    const epps_consistency = extractEppsConsistencyScore(reportData);
    const evaluation = evaluateEppsProfile(rawMap, epps_consistency);
    const epps_scores = EPPS_DIMENSION_ORDER.map((dim) => rawMap[dim] ?? 0);

    return {
      id: result.id,
      userName: result.userName,
      iq: '',
      kraepelin_kecepatan: '',
      kraepelin_ketelitian: '',
      kraepelin_keajegan: '',
      epps_scores,
      epps_consistency,
      evaluation,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link
              href="/admin/results"
              className="p-2.5 rounded-xl transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: '#fff',
                border: '1px solid rgba(29,78,216,0.1)',
                boxShadow: '0 2px 10px rgba(29,78,216,0.04)',
              }}
            >
              <ArrowLeft size={18} style={{ color: '#2563eb' }} />
            </Link>
            <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: '#0a1628' }}>
              EPPS Master Recap
            </h2>
          </div>
          <p className="text-sm" style={{ color: '#64748b' }}>
            Lihat semua hasil tes kepribadian EPPS (15 Dimensi + Konsistensi) sesuai norma Excel dan ekspor ke Excel.
          </p>
        </div>

        <div className="flex gap-3">
          <ExportExcelButton data={processedData} />
        </div>
      </div>

      {/* Legend Patokan Merah */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-xl bg-rose-50/70 border border-rose-200 text-xs text-slate-700">
        <span className="inline-flex items-center px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[11px]">
          Patokan Utama
        </span>
        <span>
          Kolom merah (<strong>ACH, ORD, AFF, NUR, CHG, END</strong>) merupakan aspek utama interpretasi dengan ambang target minimal{' '}
          <strong className="text-rose-700">75 / CT (Cukup Tinggi)</strong>. Klik ikon detail untuk melihat penjelasan lengkap ke-16 aspek.
        </span>
      </div>

      {/* Table */}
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
              <tr style={{ background: 'rgba(29,78,216,0.03)', borderBottom: '1px solid rgba(29,78,216,0.06)' }}>
                <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: '#64748b', borderRight: '1px solid rgba(29,78,216,0.06)' }}>NO</th>
                <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: '#64748b', borderRight: '1px solid rgba(29,78,216,0.06)' }}>NAMA LENGKAP</th>
                <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center" colSpan={15} style={{ color: '#2563eb', borderRight: '1px solid rgba(29,78,216,0.06)' }}>
                  EPPS — 15 Dimensi (Skor Mentah &amp; Kriteria Norma)
                </th>
                <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center" style={{ color: '#64748b', borderRight: '1px solid rgba(29,78,216,0.06)' }}>16. KONSISTENSI</th>
                <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-center" style={{ color: '#64748b' }}>AKSI</th>
              </tr>
              <tr style={{ background: 'rgba(29,78,216,0.02)', borderBottom: '1px solid rgba(29,78,216,0.06)' }}>
                <th style={{ borderRight: '1px solid rgba(29,78,216,0.04)' }}></th>
                <th style={{ borderRight: '1px solid rgba(29,78,216,0.04)' }}></th>
                {EPPS_PRIORITY_DISPLAY_ORDER.map((dim) => {
                  const isPrimary = EPPS_PRIMARY_DIMENSIONS.has(dim);
                  return (
                    <th
                      key={dim}
                      className={`px-2 py-2 text-[10px] font-bold text-center ${
                        isPrimary ? 'bg-rose-600 text-white' : ''
                      }`}
                      style={{
                        color: isPrimary ? '#ffffff' : '#6366f1',
                        borderRight: '1px solid rgba(29,78,216,0.04)',
                      }}
                      title={isPrimary ? `${dim} (Patokan Utama Merah)` : dim}
                    >
                      {dim}
                    </th>
                  );
                })}
                <th style={{ borderRight: '1px solid rgba(29,78,216,0.04)' }}></th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {processedData.length === 0 ? (
                <tr>
                  <td colSpan={18} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(29,78,216,0.06)' }}>
                        <Users size={24} style={{ color: '#94a3b8' }} />
                      </div>
                      <p className="text-sm font-medium" style={{ color: '#94a3b8' }}>Belum ada data hasil tes EPPS</p>
                    </div>
                  </td>
                </tr>
              ) : processedData.map((item, index) => (
                <tr
                  key={item.id}
                  className="transition-colors duration-150"
                  style={{ borderBottom: index < processedData.length - 1 ? '1px solid rgba(29,78,216,0.04)' : 'none' }}
                >
                  <td className="px-4 py-3 text-sm font-medium" style={{ color: '#0a1628', borderRight: '1px solid rgba(29,78,216,0.04)' }}>{index + 1}</td>
                  <td className="px-4 py-3 text-sm font-semibold" style={{ color: '#0a1628', borderRight: '1px solid rgba(29,78,216,0.04)' }}>{item.userName}</td>
                  {item.evaluation.dimensions.map((dim) => (
                    <td
                      key={dim.code}
                      className={`px-2 py-2.5 text-center text-xs ${
                        dim.isPrimary ? 'bg-rose-50/40' : ''
                      }`}
                      style={{ color: '#475569', borderRight: '1px solid rgba(29,78,216,0.03)' }}
                      title={`${dim.name}: Skor ${dim.rawScore}, Norma ${dim.normaScore} (${dim.kriteriaLabel})`}
                    >
                      <div className="font-bold text-slate-800">{dim.rawScore}</div>
                      <div
                        className={`text-[10px] font-bold ${
                          dim.meetsRedBenchmark
                            ? 'text-rose-600'
                            : dim.normaScore === 65
                              ? 'text-blue-600'
                              : 'text-slate-400'
                        }`}
                      >
                        {dim.kriteriaCode}
                      </div>
                    </td>
                  ))}
                  <td className="px-3 py-3 text-center text-sm font-bold" style={{ borderRight: '1px solid rgba(29,78,216,0.04)' }}>
                    {item.epps_consistency < 9 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200" title="Skor konsistensi di bawah 9, tes terindikasi tidak valid">
                        ⚠️ {item.epps_consistency}/15 (TIDAK VALID)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ✓ {item.epps_consistency}/15 (VALID)
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Link
                      href={`/admin/results/${item.id}`}
                      className="inline-flex items-center justify-center p-2 rounded-lg transition-all duration-200 hover:-translate-y-0.5"
                      style={{
                        background: 'rgba(29,78,216,0.06)',
                        color: '#2563eb',
                      }}
                      title="Lihat Detail 16 Aspek & Interpretasi"
                    >
                      <FileDown size={16} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
