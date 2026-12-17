import React from 'react';
import { db } from '@/app/lib/db';
import { testResults, testParticipants, users } from '@/db/schema';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import TiuRecapView from '@/components/admin/TiuRecapView';
import { getActiveSessionIdOnly } from '@/app/lib/workspace';

export default async function TiuRecapPage() {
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
            inArray(testResults.category, ['TIU', 'tiu', 'INTELIGENSI_UMUM', 'inteligensi_umum']),
            eq(testParticipants.sessionId, activeSessionId)
          )
        : inArray(testResults.category, ['TIU', 'tiu', 'INTELIGENSI_UMUM', 'inteligensi_umum'])
    )
    .orderBy(desc(testResults.createdAt));

  const processedData = results.map((result) => {
    const reportData = result.reportData as any;

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    let percentage = 0;
    let total = 30;

    if (reportData && reportData.score) {
      total = reportData.score.total || 30;
      correct = reportData.score.correct || 0;
      wrong = reportData.score.wrong || 0;
      unanswered = reportData.score.unanswered || 0;
      percentage =
        reportData.score.percentage !== undefined
          ? Number(reportData.score.percentage)
          : total > 0
            ? (correct / total) * 100
            : 0;
    }

    return {
      id: result.id,
      userName: result.userName,
      correct,
      wrong,
      unanswered,
      total,
      percentage: percentage.toFixed(1) + '%',
      pctNum: Math.round(percentage),
    };
  });

  return (
    <div className="space-y-6">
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
            TIU Master Recap
          </h2>
        </div>
        <p className="text-sm" style={{ color: '#64748b' }}>
          Cari peserta, lihat diagram batang, tabel, serta penjelasan hasil TIU (Tes Inteligensi Umum).
        </p>
      </div>

      <TiuRecapView data={processedData} />
    </div>
  );
}
