import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/app/lib/db';
import { testResults, testParticipants, users } from '@/db/schema';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { getActiveSessionIdOnly } from '@/app/lib/workspace';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const scale = parseInt(searchParams.get('scale') ?? '2', 10) as 2 | 3;
  const activeSessionId = await getActiveSessionIdOnly();

  // Categories stored in DB for each scale
  const categories =
    scale === 2
      ? ['CFIT_SKALA2', 'cfit_skala2', 'CFIT_Skala2', 'cfit', 'CFIT']
      : ['CFIT_SKALA3', 'cfit_skala3', 'CFIT_Skala3', 'cfit', 'CFIT'];

  const results = await db
    .select({
      id: testResults.id,
      category: testResults.category,
      reportData: testResults.reportData,
      userName: users.fullName,
    })
    .from(testResults)
    .innerJoin(testParticipants, eq(testResults.participantId, testParticipants.id))
    .innerJoin(users, eq(testParticipants.userId, users.id))
    .where(
      activeSessionId
        ? and(
            inArray(testResults.category, categories),
            eq(testParticipants.sessionId, activeSessionId)
          )
        : inArray(testResults.category, categories)
    )
    .orderBy(desc(testResults.createdAt));

  const getScore = (reportData: any, testKey: string): number => {
    if (reportData?.[testKey]?.score?.correct !== undefined) {
      return Number(reportData[testKey].score.correct) || 0;
    }
    return 0;
  };

  // For Skala 2: test_1 to test_4; for Skala 3: test_5 to test_8
  const testKeys =
    scale === 2
      ? ['test_1', 'test_2', 'test_3', 'test_4']
      : ['test_5', 'test_6', 'test_7', 'test_8'];

  const processed = results
    .filter((r) => {
      // If legacy full CFIT, ensure it has data for this scale
      if (r.category === 'CFIT' || r.category === 'cfit') {
        return testKeys.some((k) => (r.reportData as any)?.[k] !== undefined);
      }
      return true;
    })
    .map((r) => {
      const scores = testKeys.map((k) => getScore(r.reportData, k));
      const hasFlagRed = Boolean(
        (r.reportData as any)?.hasFlagRed ||
        testKeys.some((k) => (r.reportData as any)?.[k]?.isSuspicious === true)
      );
      return {
        id: r.id,
        userName: r.userName ?? 'Unknown',
        scores,
        total: scores.reduce((a, b) => a + b, 0),
        hasFlagRed,
      };
    });

  return NextResponse.json(processed);
}
