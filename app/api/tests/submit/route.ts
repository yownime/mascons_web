import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/app/lib/db';
import { testParticipants, testResults, testSessions } from '@/db/schema';
import { validateSupabaseToken, extractTokenFromHeader } from '@/app/lib/auth';
import { eq, and } from 'drizzle-orm';
import { normalizeTestCode, resolveSessionTests } from '@/app/lib/sessionPackages';

export async function POST(req: NextRequest) {
  const token = extractTokenFromHeader(req.headers.get('Authorization'));

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { userId, isValid } = await validateSupabaseToken(token);

  if (!isValid || !userId) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  try {
    const { participantId, category, reportData, scoreSummary } = await req.json();

    if (!participantId || !category || !reportData) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Verify participant belongs to this user
    const participant = await db.query.testParticipants.findFirst({
      where: and(
        eq(testParticipants.id, participantId),
        eq(testParticipants.userId, userId)
      ),
    });

    if (!participant) {
      return NextResponse.json(
        { error: 'Participant not found or unauthorized' },
        { status: 404 }
      );
    }

    const normalizedReqCat = normalizeTestCode(category);

    // 2. Prevent duplicate submissions for the same participant & test category
    const existingRows = await db
      .select({
        id: testResults.id,
        category: testResults.category,
      })
      .from(testResults)
      .where(eq(testResults.participantId, participantId));

    const alreadySubmitted = existingRows.some(
      (r) => normalizeTestCode(r.category) === normalizedReqCat
    );

    if (!alreadySubmitted) {
      await db.insert(testResults).values({
        participantId,
        category,
        reportData,
        scoreSummary,
      });
    }

    // 3. Determine bundle completion status
    const session = await db.query.testSessions.findFirst({
      where: eq(testSessions.id, participant.sessionId),
    });

    const allowedTests = session ? resolveSessionTests(session) : [];
    const submittedRows = alreadySubmitted
      ? existingRows
      : await db
          .select({ category: testResults.category })
          .from(testResults)
          .where(eq(testResults.participantId, participantId));

    const completedTests = Array.from(
      new Set(submittedRows.map((r) => normalizeTestCode(r.category)))
    );
    const completedSet = new Set(completedTests);
    const remainingTests = allowedTests.filter((t) => !completedSet.has(normalizeTestCode(t)));

    const isSessionCompleted =
      allowedTests.length <= 1 ||
      (session?.testType || '').toLowerCase() === 'all' ||
      remainingTests.length === 0;

    await db
      .update(testParticipants)
      .set({
        status: isSessionCompleted ? 'completed' : 'in_progress',
        finishedAt: isSessionCompleted ? new Date() : null,
      })
      .where(eq(testParticipants.id, participantId));

    return NextResponse.json({
      message: alreadySubmitted ? 'Results already submitted' : 'Results submitted successfully',
      duplicate: alreadySubmitted,
      completedTests,
      remainingTests,
      isSessionCompleted,
    });
  } catch (error) {
    console.error('Submit Test Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
