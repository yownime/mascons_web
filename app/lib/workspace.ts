import { cookies } from 'next/headers';
import { db } from '@/app/lib/db';
import { testSessions } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';

export const WORKSPACE_COOKIE_NAME = 'mascons_active_session_id';

export async function getActiveWorkspaceSession() {
  const cookieStore = await cookies();
  const rawId = cookieStore.get(WORKSPACE_COOKIE_NAME)?.value;
  const parsedId = rawId ? parseInt(rawId, 10) : NaN;

  const allSessions = await db.query.testSessions.findMany({
    orderBy: [desc(testSessions.createdAt)],
  });

  if (!isNaN(parsedId) && parsedId > 0) {
    const activeSession = allSessions.find((s) => s.id === parsedId) ?? null;
    return {
      activeSessionId: activeSession ? activeSession.id : null,
      activeSession,
      allSessions,
    };
  }

  return {
    activeSessionId: null,
    activeSession: null,
    allSessions,
  };
}

export async function getActiveSessionIdOnly(): Promise<number | null> {
  const cookieStore = await cookies();
  const rawId = cookieStore.get(WORKSPACE_COOKIE_NAME)?.value;
  const parsedId = rawId ? parseInt(rawId, 10) : NaN;
  if (isNaN(parsedId) || parsedId <= 0) return null;

  const exists = await db
    .select({ id: testSessions.id })
    .from(testSessions)
    .where(eq(testSessions.id, parsedId))
    .limit(1);

  return exists.length > 0 ? exists[0].id : null;
}
