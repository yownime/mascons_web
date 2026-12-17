'use server';

import { cookies } from 'next/headers';
import { db } from '@/app/lib/db';
import { testSessions } from '@/db/schema';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { WORKSPACE_COOKIE_NAME } from '@/app/lib/workspace';
import { PackageType } from '@/app/lib/sessionPackages';

export async function createSession(formData: FormData) {
  const title = (formData.get('title') as string)?.trim();
  if (!title) return;

  const rawCode = (formData.get('accessCode') as string)?.trim().toUpperCase();
  const accessCode =
    rawCode || Math.random().toString(36).substring(2, 8).toUpperCase();

  const packageType = ((formData.get('packageType') as string) || 'SINGLE') as PackageType;
  const rawAllowedTests = formData
    .getAll('allowedTests')
    .map((v) => String(v).trim().toLowerCase())
    .filter(Boolean);

  const fallbackSingleType = ((formData.get('testType') as string) || 'cfit_skala2').trim().toLowerCase();

  let finalAllowedTests: string[] = rawAllowedTests;
  let finalTestType = fallbackSingleType;

  if (packageType === 'IQ') {
    finalTestType = 'paket_iq';
    if (finalAllowedTests.length === 0) finalAllowedTests = ['cfit_skala2'];
  } else if (packageType === 'IQ_BAKAT_MINAT') {
    finalTestType = 'paket_iq_bakat_minat';
    if (finalAllowedTests.length === 0) {
      finalAllowedTests = ['cfit_skala2', 'bakum', 'minat_jabatan'];
    }
  } else if (packageType === 'IQ_BAKAT_MINAT_KEPRIBADIAN') {
    finalTestType = 'paket_lengkap';
    if (finalAllowedTests.length === 0) {
      finalAllowedTests = ['cfit_skala2', 'bakum', 'minat_jabatan', 'epps'];
    }
  } else {
    // SINGLE / legacy
    if (finalTestType === 'all') {
      finalAllowedTests = ['cpm', 'cfit_skala2', 'cfit_skala3', 'tiu', 'bakum', 'minat_jabatan', 'epps'];
    } else {
      finalAllowedTests = [finalTestType];
    }
  }

  const [created] = await db
    .insert(testSessions)
    .values({
      title,
      accessCode,
      testType: finalTestType,
      packageType,
      allowedTests: finalAllowedTests,
      isActive: true,
    })
    .returning();

  // Set newly created session as active workspace for convenience
  if (created?.id) {
    const cookieStore = await cookies();
    cookieStore.set(WORKSPACE_COOKIE_NAME, String(created.id), {
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  revalidatePath('/admin', 'layout');
}

export async function toggleSessionStatus(id: number, currentStatus: boolean) {
  await db
    .update(testSessions)
    .set({ isActive: !currentStatus })
    .where(eq(testSessions.id, id));

  revalidatePath('/admin', 'layout');
}

export async function deleteSession(id: number) {
  await db.delete(testSessions).where(eq(testSessions.id, id));

  const cookieStore = await cookies();
  const activeRaw = cookieStore.get(WORKSPACE_COOKIE_NAME)?.value;
  if (activeRaw && parseInt(activeRaw, 10) === id) {
    cookieStore.delete(WORKSPACE_COOKIE_NAME);
  }

  revalidatePath('/admin', 'layout');
}

export async function setActiveWorkspaceSession(sessionId: number | null) {
  const cookieStore = await cookies();
  if (sessionId === null) {
    cookieStore.delete(WORKSPACE_COOKIE_NAME);
  } else {
    cookieStore.set(WORKSPACE_COOKIE_NAME, String(sessionId), {
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  revalidatePath('/admin', 'layout');
}
