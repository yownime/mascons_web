import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/app/lib/db';
import { testSessions, testParticipants, users } from '@/db/schema';
import { validateSupabaseToken, extractTokenFromHeader } from '@/app/lib/auth';
import { eq, and } from 'drizzle-orm';
import { doesSessionAllowTest, resolveSessionTests, TEST_LABEL_MAP } from '@/app/lib/sessionPackages';

export async function POST(req: NextRequest) {
  const token = extractTokenFromHeader(req.headers.get('Authorization'));

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { userId, email, fullName, isValid } = await validateSupabaseToken(token);

  if (!isValid || !userId) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  try {
    const { accessCode, personalData, testCategory } = await req.json();

    if (!accessCode || typeof accessCode !== 'string' || !accessCode.trim()) {
      return NextResponse.json({ error: 'Kode akses wajib diisi' }, { status: 400 });
    }

    const trimmedCode = accessCode.trim().toUpperCase();

    // 1. Ensure user exists in local users table
    await db
      .insert(users)
      .values({
        id: userId,
        email: email || '',
        fullName: fullName || 'User',
      })
      .onConflictDoNothing();

    // 2. Find the active session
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

    // 2b. Verify testCategory compatibility against bundle / session
    if (testCategory && String(testCategory).toLowerCase() !== 'all') {
      if (!doesSessionAllowTest(session, String(testCategory))) {
        const allowedNames = allowedTests
          .map((c) => TEST_LABEL_MAP[c] || c.toUpperCase())
          .join(', ');
        return NextResponse.json(
          {
            error: `Kode akses ini hanya untuk paket tes: ${allowedNames}. Tidak termasuk tes ${String(testCategory).toUpperCase()}.`,
          },
          { status: 400 }
        );
      }
    }

    // 3. Register or reuse existing participation
    const existingParticipant = await db.query.testParticipants.findFirst({
      where: and(
        eq(testParticipants.sessionId, session.id),
        eq(testParticipants.userId, userId)
      ),
    });

    if (existingParticipant) {
      if (personalData && !existingParticipant.personalData) {
        await db
          .update(testParticipants)
          .set({ personalData })
          .where(eq(testParticipants.id, existingParticipant.id));
      }

      return NextResponse.json({
        message: 'Already joined',
        participantId: existingParticipant.id,
        sessionId: session.id,
        sessionTitle: session.title,
        testType: session.testType,
        packageType: session.packageType || 'SINGLE',
        allowedTests,
      });
    }

    const [newParticipant] = await db
      .insert(testParticipants)
      .values({
        sessionId: session.id,
        userId: userId,
        personalData: personalData || null,
        status: 'joined',
        startedAt: new Date(),
      })
      .returning();

    return NextResponse.json({
      message: 'Successfully joined',
      participantId: newParticipant.id,
      sessionId: session.id,
      sessionTitle: session.title,
      testType: session.testType,
      packageType: session.packageType || 'SINGLE',
      allowedTests,
    });
  } catch (error) {
    console.error('Join Test Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
