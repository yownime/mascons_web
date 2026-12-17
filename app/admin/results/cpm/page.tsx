import React from 'react';
import { db } from '@/app/lib/db';
import { testResults, testParticipants, users } from '@/db/schema';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import CpmRecapView from '@/components/admin/CpmRecapView';
import { getActiveSessionIdOnly } from '@/app/lib/workspace';

export default async function CpmRecapPage() {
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
            inArray(testResults.category, ['CPM', 'cpm']),
            eq(testParticipants.sessionId, activeSessionId)
          )
        : inArray(testResults.category, ['CPM', 'cpm'])
    )
    .orderBy(desc(testResults.createdAt));

  const processedData = results.map((result) => {
    const reportData = result.reportData as any;

    let correctA = 0;
    let correctB = 0;
    let correctAB = 0;
    let totalCorrect = 0;
    let totalWrong = 0;
    let accuracy = 0;

    if (reportData) {
      if (reportData.scoreByType) {
        correctA = reportData.scoreByType['A'] || 0;
        correctB = reportData.scoreByType['B'] || 0;
        correctAB = reportData.scoreByType['AB'] || 0;
      }
      totalCorrect = reportData.correctCount ?? correctA + correctB + correctAB;
      totalWrong = reportData.incorrectCount ?? Math.max(0, 36 - totalCorrect);
      accuracy = reportData.accuracy ?? totalCorrect / 36;
    }

    const pctNum = Math.round(accuracy * 100);

    return {
      id: result.id,
      userName: result.userName,
      correctA,
      correctB,
      correctAB,
      totalCorrect,
      totalWrong,
      percentage: (accuracy * 100).toFixed(1) + '%',
      pctNum,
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
            <ArrowLeft size={20} style={{ color: '#2563eb' }} />
          </Link>
          <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: '#0a1628' }}>
            CPM Master Recap
          </h2>
        </div>
        <p className="text-sm" style={{ color: '#64748b' }}>
          Cari peserta, lihat diagram batang, tabel, serta penjelasan hasil CPM (Coloured Progressive Matrices).
        </p>
      </div>

      <CpmRecapView data={processedData} />
    </div>
  );
}
