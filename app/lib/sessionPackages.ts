/**
 * Definisi Paket / Bundling Sesi Tes & Helper Pencocokan Kategori Tes.
 */

export type PackageType =
  | 'SINGLE'
  | 'IQ'
  | 'IQ_BAKAT_MINAT'
  | 'IQ_BAKAT_MINAT_KEPRIBADIAN';

export type TestCode =
  | 'cpm'
  | 'cfit_skala2'
  | 'cfit_skala3'
  | 'tiu'
  | 'bakum'
  | 'minat_jabatan'
  | 'epps'
  | 'kraepelin';

export interface TestCatalogItem {
  code: TestCode;
  label: string;
  group: 'IQ' | 'Bakat' | 'Minat' | 'Kepribadian' | 'Lainnya';
  duration: string;
  questions: string;
}

export const TEST_CATALOG: TestCatalogItem[] = [
  { code: 'cpm', label: 'CPM (Coloured Progressive Matrices)', group: 'IQ', duration: '30 Menit', questions: '36 Soal' },
  { code: 'cfit_skala2', label: 'CFIT Skala 2 (Test 1–4)', group: 'IQ', duration: '13,5 Menit', questions: '46 Soal' },
  { code: 'cfit_skala3', label: 'CFIT Skala 3 (Test 5–8)', group: 'IQ', duration: '12,5 Menit', questions: '50 Soal' },
  { code: 'tiu', label: 'TIU (Tes Inteligensi Umum)', group: 'IQ', duration: '10 Menit', questions: '30 Soal' },
  { code: 'bakum', label: 'BAKUM (Bakat Umum)', group: 'Bakat', duration: '62 Menit', questions: '9 Persoalan' },
  { code: 'minat_jabatan', label: 'Minat Jabatan', group: 'Minat', duration: '70 Menit', questions: '25 Soal' },
  { code: 'epps', label: 'EPPS (Kepribadian)', group: 'Kepribadian', duration: '45 Menit', questions: '225 Soal' },
  { code: 'kraepelin', label: 'Kraepelin', group: 'Lainnya', duration: '20 Menit', questions: 'Kecepatan' },
];

export const TEST_LABEL_MAP: Record<string, string> = TEST_CATALOG.reduce(
  (acc, item) => {
    acc[item.code] = item.label;
    return acc;
  },
  {} as Record<string, string>
);

export const PACKAGE_INFO: Record<
  PackageType,
  {
    title: string;
    shortTitle: string;
    description: string;
    groups: Array<'IQ' | 'Bakat' | 'Minat' | 'Kepribadian'>;
  }
> = {
  IQ: {
    title: 'Paket 1 · Tes IQ',
    shortTitle: 'Paket IQ',
    description: 'Pilih satu atau beberapa tes IQ (CPM, CFIT Skala 2, CFIT Skala 3, TIU).',
    groups: ['IQ'],
  },
  IQ_BAKAT_MINAT: {
    title: 'Paket 2 · IQ - Bakat - Minat',
    shortTitle: 'IQ · Bakat · Minat',
    description: 'Bundling tes IQ pilihan + Bakat (BAKUM) + Minat (Minat Jabatan).',
    groups: ['IQ', 'Bakat', 'Minat'],
  },
  IQ_BAKAT_MINAT_KEPRIBADIAN: {
    title: 'Paket 3 · IQ - Bakat - Minat - Kepribadian',
    shortTitle: 'IQ · Bakat · Minat · Kepribadian',
    description: 'Bundling lengkap: IQ pilihan + Bakat (BAKUM) + Minat Jabatan + Kepribadian (EPPS).',
    groups: ['IQ', 'Bakat', 'Minat', 'Kepribadian'],
  },
  SINGLE: {
    title: 'Tes Satuan / Legacy',
    shortTitle: 'Satuan',
    description: 'Satu jenis tes atau semua tes (mode lama).',
    groups: ['IQ', 'Bakat', 'Minat', 'Kepribadian'],
  },
};

export function getPackageLabel(packageType?: string | null, testType?: string | null): string {
  if (packageType && packageType in PACKAGE_INFO && packageType !== 'SINGLE') {
    return PACKAGE_INFO[packageType as PackageType].shortTitle;
  }
  const t = (testType || '').toLowerCase();
  if (t === 'paket_iq') return PACKAGE_INFO.IQ.shortTitle;
  if (t === 'paket_iq_bakat_minat') return PACKAGE_INFO.IQ_BAKAT_MINAT.shortTitle;
  if (t === 'paket_lengkap' || t === 'paket_iq_bakat_minat_kepribadian') {
    return PACKAGE_INFO.IQ_BAKAT_MINAT_KEPRIBADIAN.shortTitle;
  }
  if (t === 'all') return 'Semua Tes';
  return TEST_LABEL_MAP[t] || (testType ? testType.toUpperCase() : 'Tes');
}

/**
 * Mengembalikan daftar kode tes terstandarisasi dalam suatu sesi (kompatibel dengan sesi lama).
 */
export function resolveSessionTests(session: {
  testType?: string | null;
  allowedTests?: string[] | null;
}): string[] {
  if (Array.isArray(session.allowedTests) && session.allowedTests.length > 0) {
    return session.allowedTests.map((t) => String(t).toLowerCase().trim());
  }

  const t = (session.testType || '').toLowerCase().trim();
  if (t === 'all') {
    return ['cpm', 'cfit_skala2', 'cfit_skala3', 'tiu', 'bakum', 'minat_jabatan', 'epps'];
  }
  if (t === 'cfit') return ['cfit_skala2'];
  if (t === 'inteligensi_umum') return ['tiu'];
  return t ? [t] : [];
}

/**
 * Normalisasi kode kategori tes dari DB/mobile (misal 'CFIT_SKALA2', 'INTELIGENSI_UMUM', 'EPPS')
 * ke canonical TestCode agar pencocokan antara allowedTests dan test_results selalu konsisten.
 */
export function normalizeTestCode(raw: string): string {
  const c = (raw || '').toLowerCase().trim();
  if (c === 'inteligensi_umum' || c === 'inteligensi-umum') return 'tiu';
  if (c === 'cfit') return 'cfit_skala2';
  if (c === 'minat jabatan' || c === 'minat-jabatan') return 'minat_jabatan';
  return c;
}

export function doesSessionAllowTest(
  session: { testType?: string | null; allowedTests?: string[] | null },
  requestedCategory: string
): boolean {
  const req = normalizeTestCode(requestedCategory);
  if ((session.testType || '').toLowerCase().trim() === 'all') return true;
  const allowed = resolveSessionTests(session).map(normalizeTestCode);
  if (allowed.includes(req)) return true;
  // Support legacy 'cfit' matching skala2 or skala3
  if (req === 'cfit' && (allowed.includes('cfit_skala2') || allowed.includes('cfit_skala3'))) {
    return true;
  }
  return false;
}

export function getTestTypeAliasesForQuery(testType: string): string[] {
  const t = normalizeTestCode(testType);
  if (t === 'cfit_skala2') return ['cfit_skala2', 'CFIT_SKALA2', 'CFIT_Skala2', 'cfit', 'CFIT'];
  if (t === 'cfit_skala3') return ['cfit_skala3', 'CFIT_SKALA3', 'CFIT_Skala3'];
  if (t === 'tiu') return ['tiu', 'TIU', 'inteligensi_umum', 'INTELIGENSI_UMUM'];
  if (t === 'cpm') return ['cpm', 'CPM'];
  if (t === 'bakum') return ['bakum', 'BAKUM'];
  if (t === 'epps') return ['epps', 'EPPS'];
  if (t === 'minat_jabatan') return ['minat_jabatan', 'MINAT_JABATAN', 'MINAT JABATAN'];
  if (t === 'kraepelin') return ['kraepelin', 'KRAEPELIN'];
  return [testType];
}
