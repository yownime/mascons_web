import React from 'react';
import { db } from '@/app/lib/db';
import { testParticipants, testResults, testSessions, users } from '@/db/schema';
import { desc, eq, inArray } from 'drizzle-orm';
import { ChevronLeft, Users as UsersIcon } from 'lucide-react';
import Link from 'next/link';
import ParticipantsList from './ParticipantsList';
import { getActiveWorkspaceSession } from '@/app/lib/workspace';
import { doesSessionAllowTest, normalizeTestCode } from '@/app/lib/sessionPackages';

const TEST_TITLES: Record<string, string> = {
  cpm: 'CPM (Coloured Progressive Matrices)',
  cfit: 'CFIT (Culture Fair Intelligence Test)',
  cfit_skala2: 'CFIT Skala 2 (Test 1–4)',
  cfit_skala3: 'CFIT Skala 3 (Test 5–8)',
  tiu: 'TIU (Tes Inteligensi Umum)',
  bakum: 'BAKUM (Bakat Umum)',
  epps: 'TEST EPPS (Tes Kepribadian)',
  minat_jabatan: 'Test Minat Jabatan',
  kraepelin: 'Kraepelin Test',
  lee_thorpee: 'Lee Thorpee (Minat Jabatan)',
  inteligensi_umum: 'Tes Inteligensi Umum',
};

export default async function TestCategoryPage({ params }: { params: Promise<{ testType: string }> }) {
  const resolvedParams = await params;
  const testType = resolvedParams?.testType || '';
  const testTitle = TEST_TITLES[testType] || (testType ? testType.toUpperCase() : 'Unknown Test');

  const { activeSessionId, activeSession } = await getActiveWorkspaceSession();

  const rows = activeSessionId
    ? await db
        .select({
          id: testParticipants.id,
          status: testParticipants.status,
          startedAt: testParticipants.startedAt,
          personalData: testParticipants.personalData,
          sessionTitle: testSessions.title,
          sessionTestType: testSessions.testType,
          sessionAllowedTests: testSessions.allowedTests,
          userName: users.fullName,
          userEmail: users.email,
        })
        .from(testParticipants)
        .innerJoin(testSessions, eq(testParticipants.sessionId, testSessions.id))
        .innerJoin(users, eq(testParticipants.userId, users.id))
        .where(eq(testParticipants.sessionId, activeSessionId))
        .orderBy(desc(testParticipants.id))
    : await db
        .select({
          id: testParticipants.id,
          status: testParticipants.status,
          startedAt: testParticipants.startedAt,
          personalData: testParticipants.personalData,
          sessionTitle: testSessions.title,
          sessionTestType: testSessions.testType,
          sessionAllowedTests: testSessions.allowedTests,
          userName: users.fullName,
          userEmail: users.email,
        })
        .from(testParticipants)
        .innerJoin(testSessions, eq(testParticipants.sessionId, testSessions.id))
        .innerJoin(users, eq(testParticipants.userId, users.id))
        .orderBy(desc(testParticipants.id));

  const filteredRows = rows.filter((r) =>
    doesSessionAllowTest(
      { testType: r.sessionTestType, allowedTests: r.sessionAllowedTests },
      testType
    )
  );

  // Check per-test completion from test_results so bundled participants show accurate status for this testType
  const targetNormalized = normalizeTestCode(testType);
  const completedParticipantIds = new Set<number>();
  if (filteredRows.length > 0) {
    const pIds = filteredRows.map((r) => r.id);
    const resultRows = await db
      .select({
        participantId: testResults.participantId,
        category: testResults.category,
      })
      .from(testResults)
      .where(inArray(testResults.participantId, pIds));

    for (const rr of resultRows) {
      if (normalizeTestCode(rr.category) === targetNormalized) {
        completedParticipantIds.add(rr.participantId);
      }
    }
  }

  const participants = filteredRows.map((r) => ({
    ...r,
    status: completedParticipantIds.has(r.id)
      ? 'completed'
      : r.status === 'completed'
        ? 'in_progress'
        : r.status,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <Link
          href="/admin/participants"
          className="p-2.5 rounded-xl transition-all duration-200 hover:-translate-y-0.5"
          style={{
            background: '#fff',
            border: '1px solid rgba(29,78,216,0.1)',
            boxShadow: '0 2px 10px rgba(29,78,216,0.04)',
          }}
        >
          <ChevronLeft size={18} style={{ color: '#2563eb' }} />
        </Link>
        <div className="flex-1">
          <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: '#0a1628' }}>
            Partisipan: {testTitle}
          </h2>
          <p className="text-sm mt-0.5" style={{ color: '#64748b' }}>
            {activeSession ? `Workspace "${activeSession.title}" · ` : ''}
            Menampilkan <strong style={{ color: '#2563eb' }}>{participants.length}</strong> partisipan terdaftar.
          </p>
        </div>
        <div
          className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{
            background: 'rgba(29,78,216,0.05)',
            border: '1px solid rgba(29,78,216,0.1)',
          }}
        >
          <UsersIcon size={15} style={{ color: '#2563eb' }} />
          <span className="text-sm font-semibold" style={{ color: '#2563eb' }}>{participants.length}</span>
        </div>
      </div>

      <ParticipantsList participants={participants} />
    </div>
  );
}
