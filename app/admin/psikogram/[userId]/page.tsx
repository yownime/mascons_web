import React from 'react';
import { db } from '@/app/lib/db';
import { testResults, testParticipants, users } from '@/db/schema';
import { and, desc, eq } from 'drizzle-orm';
import { getActiveSessionIdOnly } from '@/app/lib/workspace';
import PsikogramViewer from '@/components/admin/PsikogramViewer';
import { matchCareerAndMajors } from '@/app/lib/careerMatching';
import { StudentDecisionData } from '@/components/admin/DecisionMatrixView';
import {
  evaluateEppsProfile,
  extractEppsConsistencyScore,
  extractEppsRawScores,
} from '@/app/lib/norma/eppsNorma';
import { notFound } from 'next/navigation';

export default async function StudentPsikogramPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;

  if (!userId) {
    return notFound();
  }

  // 1. Fetch user
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });

  if (!user) {
    return notFound();
  }

  const activeSessionId = await getActiveSessionIdOnly();

  // 2. Fetch test results belonging to this user (scoped to active workspace session if selected)
  const results = await db
    .select({
      resultId: testResults.id,
      category: testResults.category,
      reportData: testResults.reportData,
      scoreSummary: testResults.scoreSummary,
      createdAt: testResults.createdAt,
      participantId: testParticipants.id,
      personalData: testParticipants.personalData,
    })
    .from(testResults)
    .innerJoin(testParticipants, eq(testResults.participantId, testParticipants.id))
    .where(
      activeSessionId
        ? and(eq(testParticipants.userId, userId), eq(testParticipants.sessionId, activeSessionId))
        : eq(testParticipants.userId, userId)
    )
    .orderBy(desc(testResults.createdAt));

  // 3. Assemble student decision data
  const student: StudentDecisionData = {
    userId: user.id,
    userName: user.fullName,
    userEmail: user.email,
    completedTestsCount: results.length,
  };

  for (const row of results) {
    const cat = (row.category || '').toUpperCase();
    const reportData = (row.reportData || {}) as any;
    const personalData = (row.personalData || {}) as any;

    if (!student.birthDate && personalData?.birthDate) {
      student.birthDate = personalData.birthDate;
    }
    if (!student.chronologicalAge && personalData?.chronologicalAge) {
      student.chronologicalAge = personalData.chronologicalAge;
    }

    // CFIT
    if (cat.includes('CFIT') && !student.cfit) {
      let rawScore = 0;
      if (reportData.totalRawScore !== undefined) {
        rawScore = Number(reportData.totalRawScore) || 0;
      } else {
        for (let i = 1; i <= 8; i++) {
          if (reportData[`test_${i}`]?.score?.correct !== undefined) {
            rawScore += Number(reportData[`test_${i}`].score.correct) || 0;
          }
        }
      }

      const hasFlagRed = Boolean(
        reportData.hasFlagRed ||
        Object.keys(reportData).some((k) => reportData[k]?.isSuspicious === true)
      );

      student.cfit = {
        totalRawScore: rawScore,
        hasFlagRed,
        scale: cat.includes('SKALA3') ? 'Skala 3' : cat.includes('SKALA2') ? 'Skala 2' : 'Full',
        resultId: row.resultId,
      };
    }

    // EPPS
    if (cat === 'EPPS' && !student.epps) {
      const rawMap = extractEppsRawScores(reportData);
      const consistency = extractEppsConsistencyScore(reportData);
      const evaluation = evaluateEppsProfile(rawMap, consistency);

      student.epps = {
        consistencyScore: evaluation.consistency.score,
        isValid: evaluation.consistency.isValid,
        topNeeds: evaluation.topNeeds.map((d) => `${d.code} (${d.kriteriaCode})`),
        evaluation,
        resultId: row.resultId,
      };
    }

    // BAKUM
    if (cat === 'BAKUM' && !student.bakum) {
      let totalRaw = 0;
      const subtestScores: { name: string; pct: number }[] = [];

      const maxList: Record<string, { label: string; max: number }> = {
        persoalan_2: { label: 'Informasi', max: 40 },
        persoalan_3: { label: 'Verbal', max: 20 },
        persoalan_4: { label: 'Logika', max: 40 },
        persoalan_5: { label: 'Numerik', max: 20 },
        persoalan_6: { label: 'Deret', max: 30 },
        persoalan_7: { label: 'Spasial 2D', max: 20 },
        persoalan_8: { label: 'Spasial 3D', max: 20 },
        persoalan_9: { label: 'Pola', max: 20 },
        persoalan_10: { label: 'Ketelitian', max: 80 },
      };

      for (const [key, meta] of Object.entries(maxList)) {
        const correct = reportData[key]?.score?.correct || 0;
        totalRaw += correct;
        subtestScores.push({
          name: meta.label,
          pct: correct / meta.max,
        });
      }

      const topStrengths = subtestScores
        .sort((a, b) => b.pct - a.pct)
        .slice(0, 3)
        .map((s) => s.name);

      student.bakum = {
        totalRawScore: totalRaw,
        topStrengths,
        resultId: row.resultId,
      };
    }

    // MINAT JABATAN
    if (cat.includes('MINAT') && !student.minat) {
      const bScores = reportData?.bagian_1?.result?.bidangMinatScore || {};
      const match = matchCareerAndMajors(bScores);

      student.minat = {
        topFields: match.topRankings.slice(0, 2).map((r) => r.field),
        recommendedCareers: match.recommendedCareers,
        recommendedMajors: match.recommendedMajors,
        resultId: row.resultId,
      };
    }

    // CPM / TIU
    if (cat === 'CPM' && !student.cpm) {
      student.cpm = {
        score: reportData?.score?.correct || reportData?.totalScore || 0,
        resultId: row.resultId,
      };
    }
    if ((cat === 'TIU' || cat === 'INTELIGENSI_UMUM') && !student.tiu) {
      student.tiu = {
        score: reportData?.score?.correct || reportData?.totalScore || 0,
        resultId: row.resultId,
      };
    }
  }

  return (
    <div className="py-2">
      <PsikogramViewer student={student} />
    </div>
  );
}
