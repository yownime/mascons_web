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

  const { isValid, userId } = await validateSupabaseToken(token);

  if (!isValid || !userId) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  try {
    const { accessCode } = await req.json();

    if (!accessCode || typeof accessCode !== 'string' || !accessCode.trim()) {
      return NextResponse.json({ error: 'Kode akses wajib diisi' }, { status: 400 });
    }

    const trimmedCode = accessCode.trim().toUpperCase();

    const session = await db.query.testSessions.findFirst({
      where: and(
        eq(testSessions.accessCode, trimmedCode),
        eq(testSessions.isActive, true)
      ),
    });

    if (!session) {
      return NextResponse.json(
        { error: 'Kode akses tidak valid atau sesi sudah tidak aktif' },
        { status: 404 }
      );
    }

    const allowedTests = resolveSessionTests(session);

    // Check if participant has already joined this session & which tests are completed
    const existingParticipant = await db.query.testParticipants.findFirst({
      where: and(
        eq(testParticipants.sessionId, session.id),
        eq(testParticipants.userId, userId)
      ),
    });

    let completedTests: string[] = [];
    if (existingParticipant) {
      const results = await db
        .select({ category: testResults.category })
        .from(testResults)
        .where(eq(testResults.participantId, existingParticipant.id));

      completedTests = Array.from(
        new Set(results.map((r) => normalizeTestCode(r.category)))
      );
    }

    const completedSet = new Set(completedTests);
    const remainingTests = allowedTests.filter((t) => !completedSet.has(normalizeTestCode(t)));

    return NextResponse.json({
      message: 'Code is valid',
      sessionId: session.id,
      sessionTitle: session.title,
      accessCode: session.accessCode,
      testType: session.testType,
      packageType: session.packageType || 'SINGLE',
      allowedTests,
      completedTests,
      remainingTests,
      hasJoined: Boolean(existingParticipant),
      participantId: existingParticipant?.id ?? null,
      hasBiodata: Boolean(existingParticipant?.personalData),
    });
  } catch (error) {
    console.error('Verify Test Code Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
