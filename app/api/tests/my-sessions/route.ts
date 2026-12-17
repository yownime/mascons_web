import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/app/lib/db';
import { testParticipants, testResults, testSessions } from '@/db/schema';
import { validateSupabaseToken, extractTokenFromHeader } from '@/app/lib/auth';
import { desc, eq, inArray } from 'drizzle-orm';
import { getPackageLabel, normalizeTestCode, resolveSessionTests } from '@/app/lib/sessionPackages';

export async function GET(req: NextRequest) {
  const token = extractTokenFromHeader(req.headers.get('Authorization'));

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { userId, isValid } = await validateSupabaseToken(token);

  if (!isValid || !userId) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  try {
    const participations = await db
      .select({
        participantId: testParticipants.id,
        status: testParticipants.status,
        personalData: testParticipants.personalData,
        startedAt: testParticipants.startedAt,
        finishedAt: testParticipants.finishedAt,
        sessionId: testSessions.id,
        sessionTitle: testSessions.title,
        accessCode: testSessions.accessCode,
        testType: testSessions.testType,
        packageType: testSessions.packageType,
        allowedTests: testSessions.allowedTests,
        isActive: testSessions.isActive,
      })
      .from(testParticipants)
      .innerJoin(testSessions, eq(testParticipants.sessionId, testSessions.id))
      .where(eq(testParticipants.userId, userId))
      .orderBy(desc(testParticipants.id));

    if (participations.length === 0) {
      return NextResponse.json({ success: true, sessions: [] });
    }

    const participantIds = participations.map((p) => p.participantId);
    const results = await db
      .select({
        participantId: testResults.participantId,
        category: testResults.category,
      })
      .from(testResults)
      .where(inArray(testResults.participantId, participantIds));

    const completedMap = new Map<number, string[]>();
    for (const row of results) {
      const list = completedMap.get(row.participantId) ?? [];
      const normalized = normalizeTestCode(row.category);
      if (!list.includes(normalized)) list.push(normalized);
      completedMap.set(row.participantId, list);
    }

    const sessions = participations.map((p) => {
      const allowedTests = resolveSessionTests(p);
      const completedTests = completedMap.get(p.participantId) ?? [];
      const completedSet = new Set(completedTests);
      const remainingTests = allowedTests.filter((t) => !completedSet.has(normalizeTestCode(t)));

      return {
        participantId: p.participantId,
        sessionId: p.sessionId,
        sessionTitle: p.sessionTitle,
        accessCode: p.accessCode,
        isActive: p.isActive,
        packageType: p.packageType || 'SINGLE',
        packageLabel: getPackageLabel(p.packageType, p.testType),
        allowedTests,
        completedTests,
        remainingTests,
        status: remainingTests.length === 0 && allowedTests.length > 0 ? 'completed' : p.status,
        hasBiodata: Boolean(p.personalData),
        startedAt: p.startedAt,
        finishedAt: p.finishedAt,
      };
    });

    return NextResponse.json({ success: true, sessions });
  } catch (error) {
    console.error('Fetch My Sessions Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
