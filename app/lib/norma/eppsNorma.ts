/**
 * Norma & Interpretasi Resmi Tes EPPS (Edwards Personal Preference Schedule)
 * Mengacu pada tabulasi Excel `NORMA EPPS.xlsx`.
 *
 * 6 Dimensi Patokan Utama (Ditandai Merah pada Tabulasi):
 *   ACH, ORD, AFF, NUR, CHG, END
 * Ambang Patokan Utama (Ditandai Merah):
 *   75 / CT (Cukup Tinggi) ke atas (>= 75)
 *
 * Aturan Validitas Konsistensi (AGENTS.md Rule #3):
 *   Evaluasi dari 15 pasangan soal kembar; skor < 9 wajib ditandai TIDAK VALID.
 */

export type EppsDimensionCode =
  | 'ACH'
  | 'DEF'
  | 'ORD'
  | 'EXH'
  | 'AUT'
  | 'AFF'
  | 'INT'
  | 'SUC'
  | 'DOM'
  | 'ABA'
  | 'NUR'
  | 'CHG'
  | 'END'
  | 'HET'
  | 'AGG';

export type EppsNormaScore = 95 | 85 | 75 | 65 | 55 | 45 | 35;

export type EppsKriteriaCode = 'TS' | 'T' | 'CT' | 'S' | 'AR' | 'R' | 'RS';

export interface EppsNormaTier {
  normaScore: EppsNormaScore;
  kriteriaCode: EppsKriteriaCode;
  kriteriaLabel: string;
  shortTier: 'Tinggi' | 'Sedang' | 'Rendah';
}

export const EPPS_DIMENSION_ORDER: EppsDimensionCode[] = [
  'ACH',
  'DEF',
  'ORD',
  'EXH',
  'AUT',
  'AFF',
  'INT',
  'SUC',
  'DOM',
  'ABA',
  'NUR',
  'CHG',
  'END',
  'HET',
  'AGG',
];

/** Urutan tampilan prioritas: 6 Dimensi Patokan Utama (Merah) di awal, diikuti 9 Dimensi Pendukung */
export const EPPS_PRIORITY_DISPLAY_ORDER: EppsDimensionCode[] = [
  'ACH',
  'ORD',
  'AFF',
  'NUR',
  'CHG',
  'END',
  'DEF',
  'EXH',
  'AUT',
  'INT',
  'SUC',
  'DOM',
  'ABA',
  'HET',
  'AGG',
];

/** 6 Dimensi yang ditandai MERAH di tabulasi Excel sebagai patokan utama interpretasi */
export const EPPS_PRIMARY_DIMENSIONS: ReadonlySet<EppsDimensionCode> = new Set([
  'ACH',
  'ORD',
  'AFF',
  'NUR',
  'CHG',
  'END',
]);

export const EPPS_NORMA_TIERS: Record<EppsNormaScore, EppsNormaTier> = {
  95: { normaScore: 95, kriteriaCode: 'TS', kriteriaLabel: 'Tinggi Sekali', shortTier: 'Tinggi' },
  85: { normaScore: 85, kriteriaCode: 'T', kriteriaLabel: 'Tinggi', shortTier: 'Tinggi' },
  75: { normaScore: 75, kriteriaCode: 'CT', kriteriaLabel: 'Cukup Tinggi', shortTier: 'Tinggi' },
  65: { normaScore: 65, kriteriaCode: 'S', kriteriaLabel: 'Sedang', shortTier: 'Sedang' },
  55: { normaScore: 55, kriteriaCode: 'AR', kriteriaLabel: 'Agak Rendah', shortTier: 'Rendah' },
  45: { normaScore: 45, kriteriaCode: 'R', kriteriaLabel: 'Rendah', shortTier: 'Rendah' },
  35: { normaScore: 35, kriteriaCode: 'RS', kriteriaLabel: 'Rendah Sekali', shortTier: 'Rendah' },
};

interface DimensionMeta {
  code: EppsDimensionCode;
  name: string;
  shortDesc: string;
  highDesc: string;
  mediumDesc: string;
  lowDesc: string;
}

export const EPPS_DIMENSION_META: Record<EppsDimensionCode, DimensionMeta> = {
  ACH: {
    code: 'ACH',
    name: 'Achievement (Berprestasi)',
    shortDesc: 'Dorongan berprestasi, ambisi target, dan menyelesaikan tugas sulit sebaik mungkin.',
    highDesc:
      'Memiliki dorongan berprestasi yang kuat, tertantang oleh target tinggi, dan gigih menyelesaikan pekerjaan yang menuntut standar kualitas unggul.',
    mediumDesc:
      'Memiliki motivasi berprestasi yang proporsional; mampu bekerja sesuai target yang ditetapkan tanpa tekanan berlebihan.',
    lowDesc:
      'Dorongan untuk mengejar target kompetitif cenderung rendah; lebih nyaman pada tugas rutin dengan tuntutan pencapaian yang moderat.',
  },
  DEF: {
    code: 'DEF',
    name: 'Deference (Penyesuaian / Patuh)',
    shortDesc: 'Kecenderungan mengikuti saran, aturan, dan menghormati figur otoritas.',
    highDesc:
      'Sangat menghormati otoritas, patuh terhadap prosedur/aturan, serta terbuka menerima arahan dan masukan dari atasan maupun rekan.',
    mediumDesc:
      'Mampu bersikap kooperatif terhadap aturan dan arahan pimpinan secara seimbang sambil tetap menjaga pertimbangan pribadi.',
    lowDesc:
      'Cenderung kurang nyaman terikat aturan kaku atau otoritas; lebih suka menentukan cara kerja sendiri daripada mengikuti instruksi.',
  },
  ORD: {
    code: 'ORD',
    name: 'Order (Keteraturan)',
    shortDesc: 'Kebutuhan bekerja teratur, terencana, rapi, dan sistematis.',
    highDesc:
      'Sangat terorganisir, menyukai perencanaan detail, bekerja sistematis, serta menjaga kerapian jadwal dan administrasi tugas.',
    mediumDesc:
      'Memiliki tingkat keteraturan kerja yang memadai dan mampu menyusun rencana saat tugas menuntut ketelitian.',
    lowDesc:
      'Cenderung fleksibel dan spontan, namun perlu pengawasan pada aspek kerapian administrasi dan perencanaan kerja jangka panjang.',
  },
  EXH: {
    code: 'EXH',
    name: 'Exhibition (Menonjolkan Diri)',
    shortDesc: 'Kebutuhan tampil, berbicara di depan orang lain, dan menjadi pusat perhatian.',
    highDesc:
      'Percaya diri tampil di hadapan publik, ekspresif dalam menyampaikan gagasan, dan nyaman menjadi pusat perhatian kelompok.',
    mediumDesc:
      'Mampu tampil dan berbicara di depan orang lain ketika dibutuhkan, tanpa dorongan berlebihan untuk mencari sorotan.',
    lowDesc:
      'Cenderung lebih nyaman bekerja di balik layar dan tidak mencari perhatian publik saat menyampaikan hasil kerja.',
  },
  AUT: {
    code: 'AUT',
    name: 'Autonomy (Kemandirian)',
    shortDesc: 'Kebutuhan bertindak mandiri, bebas mengambil keputusan, dan tidak bergantung.',
    highDesc:
      'Sangat mandiri dalam mengambil keputusan, bekerja optimal bila diberi kepercayaan dan ruang otonomi yang luas.',
    mediumDesc:
      'Seimbang antara kemampuan bekerja secara mandiri dan kesediaan mengikuti koordinasi tim bila diperlukan.',
    lowDesc:
      'Lebih nyaman bekerja dengan panduan yang jelas dan dukungan struktur tim dibandingkan mengambil keputusan independen penuh.',
  },
  AFF: {
    code: 'AFF',
    name: 'Affiliation (Relasi Sosial)',
    shortDesc: 'Kebutuhan menjalin persahabatan, kerjasama, dan kehangatan interpersonal.',
    highDesc:
      'Hangat dalam relasi sosial, loyal terhadap rekan, mudah membangun kerjasama tim, dan menjaga keharmonisan lingkungan kerja.',
    mediumDesc:
      'Mampu menjalin hubungan kerja yang baik dan profesional dengan rekan tanpa ketergantungan sosial yang berlebihan.',
    lowDesc:
      'Cenderung selektif atau berjarak dalam pergaulan kerja dan lebih berfokus pada tugas individual daripada interaksi sosial.',
  },
  INT: {
    code: 'INT',
    name: 'Intraception (Empati / Analisa)',
    shortDesc: 'Kemampuan memahami perasaan, motif, dan perilaku diri maupun orang lain.',
    highDesc:
      'Peka terhadap perasaan dan motivasi orang lain, reflektif, serta mampu menganalisis dinamika psikologis dalam situasi kerja.',
    mediumDesc:
      'Memiliki kepekaan empati dan refleksi diri yang wajar dalam memahami sudut pandang rekan kerja.',
    lowDesc:
      'Cenderung berorientasi pada fakta konkret dan praktis dibandingkan mendalami motif atau perasaan interpersonal.',
  },
  SUC: {
    code: 'SUC',
    name: 'Succorance (Dukungan Moral)',
    shortDesc: 'Kebutuhan memperoleh perhatian, simpati, dan dukungan dari orang lain.',
    highDesc:
      'Sangat menghargai perhatian, dukungan emosional, dan dorongan moral dari rekan atau atasan terutama saat menghadapi hambatan.',
    mediumDesc:
      'Terbuka menerima bantuan dan dukungan dari lingkungan sekitar secara wajar saat situasi memang menuntut.',
    lowDesc:
      'Cenderung tangguh secara emosional dan jarang mengharapkan simpati atau bantuan moral dalam menyelesaikan masalah pribadi.',
  },
  DOM: {
    code: 'DOM',
    name: 'Dominance (Kepemimpinan)',
    shortDesc: 'Dorongan memimpin, mempengaruhi pendapat, dan mengarahkan kelompok.',
    highDesc:
      'Memiliki inisiatif kepemimpinan yang kuat, berani mengambil alih kendali situasi, dan persuasif dalam mengarahkan tim.',
    mediumDesc:
      'Siap mengambil peran kepemimpinan atau pengarahan sesuai konteks, sekaligus mampu berbagi kendali dalam tim.',
    lowDesc:
      'Lebih memilih peran pelaksana atau pendukung dalam tim daripada mengambil posisi pemimpin yang harus mengarahkan orang lain.',
  },
  ABA: {
    code: 'ABA',
    name: 'Abasement (Rendah Hati)',
    shortDesc: 'Kesediaan mengakui kesalahan, mengalah, dan menyesuaikan diri demi harmoni.',
    highDesc:
      'Sangat rendah hati, bersedia mengakui kekeliruan secara terbuka, dan mudah mengalah untuk mencegah konflik berkepanjangan.',
    mediumDesc:
      'Mampu bersikap objektif dalam mengevaluasi kesalahan diri dan bersikap fleksibel saat menghadapi perbedaan pendapat.',
    lowDesc:
      'Memiliki keyakinan diri yang tinggi terhadap pendirian sendiri dan tidak mudah mengalah dalam situasi perdebatan.',
  },
  NUR: {
    code: 'NUR',
    name: 'Nurturance (Kepedulian)',
    shortDesc: 'Dorongan membantu, membimbing, bermurah hati, dan merawat sesama.',
    highDesc:
      'Sangat peduli, suportif, ringan tangan membantu rekan yang kesulitan, serta menciptakan iklim kerja yang penuh empati.',
    mediumDesc:
      'Bersedia membantu dan mendukung rekan kerja secara proporsional sesuai kapasitas dan tanggung jawabnya.',
    lowDesc:
      'Lebih memprioritaskan penyelesaian tugas pribadi dan bersikap objektif tanpa terlalu terlibat secara emosional pada masalah orang lain.',
  },
  CHG: {
    code: 'CHG',
    name: 'Change (Adaptasi & Variasi)',
    shortDesc: 'Keterbukaan terhadap variasi tugas, pembaruan metode, dan lingkungan baru.',
    highDesc:
      'Sangat adaptif terhadap perubahan, menyukai tantangan baru, inovatif, dan cepat menyesuaikan diri pada metode kerja dinamis.',
    mediumDesc:
      'Cukup terbuka terhadap pembaruan dan mampu beradaptasi dengan perubahan setelah memahami tujuannya.',
    lowDesc:
      'Lebih nyaman pada pola kerja yang stabil, konsisten, dan terprediksi dibandingkan perubahan situasi yang cepat.',
  },
  END: {
    code: 'END',
    name: 'Endurance (Ketekunan)',
    shortDesc: 'Daya tahan kerja, fokus jangka panjang, dan kegigihan menuntaskan tugas.',
    highDesc:
      'Memiliki ketekunan dan daya tahan kerja yang sangat baik; mampu fokus berjam-jam dan pantang menyerah sebelum tugas tuntas.',
    mediumDesc:
      'Mampu mempertahankan ketekunan dan fokus kerja secara memadai untuk menuntaskan kewajiban tepat waktu.',
    lowDesc:
      'Mudah merasa jenuh pada tugas jangka panjang atau monoton; membutuhkan variasi atau jeda untuk menjaga konsistensi fokus.',
  },
  HET: {
    code: 'HET',
    name: 'Heterosexuality (Relasi Sosial Lawan Jenis)',
    shortDesc: 'Keterbukaan dalam berinteraksi dan menjalin relasi sosial dengan lawan jenis.',
    highDesc:
      'Sangat luwes, terbuka, dan aktif berinteraksi secara sosial dengan lingkungan pergaulan lintas gender.',
    mediumDesc:
      'Menunjukkan keterbukaan interaksi sosial yang wajar dan profesional dalam pergaulan sehari-hari.',
    lowDesc:
      'Cenderung lebih menjaga jarak atau bersikap formal dalam pergaulan sosial lintas gender.',
  },
  AGG: {
    code: 'AGG',
    name: 'Aggression (Ketegasan / Kritis)',
    shortDesc: 'Ketegasan menyampaikan kritik, mempertahankan argumen, dan menghadapi konfrontasi.',
    highDesc:
      'Sangat lugas, kritis, dan berani menyampaikan ketidaksetujuan secara langsung demi mempertahankan prinsip.',
    mediumDesc:
      'Mampu bersikap asertif secara proporsional: berani menyampaikan argumen saat perlu tanpa menimbulkan gesekan berlebih.',
    lowDesc:
      'Cenderung menghindari konfrontasi langsung dan menyampaikan perbedaan pendapat secara halus serta diplomatis.',
  },
};

type RangeRule = { norma: EppsNormaScore; min: number; max: number };

/**
 * Tabel Norma Exact dari `NORMA EPPS.xlsx` (diurutkan dari norma tertinggi ke terendah).
 * Catatan pada NUR row 15 Excel: angka `18` merupakan typo dari `16` (karena `17-20` berada pada 65/S).
 */
const EPPS_NORMA_TABLE: Record<EppsDimensionCode, RangeRule[]> = {
  ACH: [
    { norma: 95, min: 26, max: 28 },
    { norma: 85, min: 22, max: 25 },
    { norma: 75, min: 19, max: 21 },
    { norma: 65, min: 15, max: 18 },
    { norma: 55, min: 12, max: 14 },
    { norma: 45, min: 8, max: 11 },
    { norma: 35, min: 0, max: 7 },
  ],
  DEF: [
    { norma: 95, min: 24, max: 28 },
    { norma: 85, min: 21, max: 23 },
    { norma: 75, min: 17, max: 20 },
    { norma: 65, min: 14, max: 16 },
    { norma: 55, min: 11, max: 13 },
    { norma: 45, min: 8, max: 10 },
    { norma: 35, min: 0, max: 7 },
  ],
  ORD: [
    { norma: 85, min: 25, max: 28 },
    { norma: 75, min: 20, max: 24 },
    { norma: 65, min: 15, max: 19 },
    { norma: 55, min: 10, max: 14 },
    { norma: 45, min: 5, max: 9 },
    { norma: 35, min: 0, max: 4 },
  ],
  EXH: [
    { norma: 95, min: 17, max: 28 },
    { norma: 85, min: 14, max: 16 },
    { norma: 75, min: 11, max: 13 },
    { norma: 65, min: 8, max: 10 },
    { norma: 55, min: 4, max: 7 },
    { norma: 45, min: 1, max: 3 },
    { norma: 35, min: 0, max: 0 },
  ],
  AUT: [
    { norma: 95, min: 16, max: 28 },
    { norma: 85, min: 13, max: 15 },
    { norma: 75, min: 10, max: 12 },
    { norma: 65, min: 6, max: 9 },
    { norma: 55, min: 3, max: 5 },
    { norma: 45, min: 0, max: 2 },
  ],
  AFF: [
    { norma: 95, min: 23, max: 28 },
    { norma: 85, min: 19, max: 22 },
    { norma: 75, min: 15, max: 18 },
    { norma: 65, min: 11, max: 14 },
    { norma: 55, min: 7, max: 10 },
    { norma: 45, min: 3, max: 6 },
    { norma: 35, min: 0, max: 2 },
  ],
  INT: [
    { norma: 95, min: 27, max: 28 },
    { norma: 85, min: 23, max: 26 },
    { norma: 75, min: 19, max: 22 },
    { norma: 65, min: 14, max: 18 },
    { norma: 55, min: 10, max: 13 },
    { norma: 45, min: 5, max: 9 },
    { norma: 35, min: 0, max: 4 },
  ],
  SUC: [
    { norma: 95, min: 19, max: 28 },
    { norma: 85, min: 16, max: 18 },
    { norma: 75, min: 12, max: 15 },
    { norma: 65, min: 8, max: 11 },
    { norma: 55, min: 4, max: 7 },
    { norma: 45, min: 1, max: 3 },
    { norma: 35, min: 0, max: 0 },
  ],
  DOM: [
    { norma: 95, min: 27, max: 28 },
    { norma: 85, min: 23, max: 26 },
    { norma: 75, min: 19, max: 22 },
    { norma: 65, min: 15, max: 18 },
    { norma: 55, min: 11, max: 14 },
    { norma: 45, min: 6, max: 10 },
    { norma: 35, min: 0, max: 5 },
  ],
  ABA: [
    { norma: 85, min: 26, max: 28 },
    { norma: 75, min: 21, max: 25 },
    { norma: 65, min: 17, max: 20 },
    { norma: 55, min: 12, max: 16 },
    { norma: 45, min: 7, max: 11 },
    { norma: 35, min: 0, max: 6 },
  ],
  NUR: [
    { norma: 85, min: 26, max: 28 },
    { norma: 75, min: 21, max: 25 },
    { norma: 65, min: 17, max: 20 },
    { norma: 55, min: 13, max: 16 },
    { norma: 45, min: 8, max: 12 },
    { norma: 35, min: 0, max: 7 },
  ],
  CHG: [
    { norma: 95, min: 24, max: 28 },
    { norma: 85, min: 20, max: 23 },
    { norma: 75, min: 16, max: 19 },
    { norma: 65, min: 12, max: 15 },
    { norma: 55, min: 8, max: 11 },
    { norma: 45, min: 4, max: 7 },
    { norma: 35, min: 0, max: 3 },
  ],
  END: [
    { norma: 85, min: 27, max: 28 },
    { norma: 75, min: 23, max: 26 },
    { norma: 65, min: 19, max: 22 },
    { norma: 55, min: 14, max: 18 },
    { norma: 45, min: 10, max: 13 },
    { norma: 35, min: 0, max: 9 },
  ],
  HET: [
    { norma: 95, min: 23, max: 28 },
    { norma: 85, min: 18, max: 22 },
    { norma: 75, min: 12, max: 17 },
    { norma: 65, min: 7, max: 11 },
    { norma: 55, min: 2, max: 6 },
    { norma: 45, min: 0, max: 1 },
  ],
  AGG: [
    { norma: 95, min: 24, max: 28 },
    { norma: 85, min: 20, max: 23 },
    { norma: 75, min: 16, max: 19 },
    { norma: 65, min: 12, max: 15 },
    { norma: 55, min: 8, max: 11 },
    { norma: 45, min: 4, max: 7 },
    { norma: 35, min: 0, max: 3 },
  ],
};

export interface EppsDimensionEvaluation {
  index: number;
  code: EppsDimensionCode;
  name: string;
  shortDesc: string;
  rawScore: number;
  normaScore: EppsNormaScore;
  kriteriaCode: EppsKriteriaCode;
  kriteriaLabel: string;
  shortTier: 'Tinggi' | 'Sedang' | 'Rendah';
  isPrimary: boolean;
  meetsRedBenchmark: boolean;
  explanation: string;
}

export interface EppsConsistencyEvaluation {
  index: 16;
  code: 'CON';
  name: string;
  score: number;
  maxScore: 15;
  percentage: number;
  isValid: boolean;
  kriteriaCode: 'VALID' | 'TIDAK VALID';
  kriteriaLabel: string;
  explanation: string;
}

export interface EppsProfileEvaluation {
  dimensions: EppsDimensionEvaluation[];
  consistency: EppsConsistencyEvaluation;
  totalItems: 16;
  primaryMet: EppsDimensionEvaluation[];
  primaryModerate: EppsDimensionEvaluation[];
  primaryLow: EppsDimensionEvaluation[];
  topNeeds: EppsDimensionEvaluation[];
  primaryNarrative: string;
}

export function getEppsNormaTier(dimension: EppsDimensionCode, rawScore: number): EppsNormaTier {
  const safeScore = Math.max(0, Math.min(28, Math.round(rawScore || 0)));
  const rules = EPPS_NORMA_TABLE[dimension];

  for (const rule of rules) {
    if (safeScore >= rule.min && safeScore <= rule.max) {
      return EPPS_NORMA_TIERS[rule.norma];
    }
  }

  // Fallback to lowest available rule for this dimension
  const lastRule = rules[rules.length - 1];
  return EPPS_NORMA_TIERS[lastRule.norma];
}

export function extractEppsRawScores(reportData: any): Record<EppsDimensionCode, number> {
  const result = {} as Record<EppsDimensionCode, number>;

  for (const dim of EPPS_DIMENSION_ORDER) {
    const val =
      reportData?.dimensionScores?.[dim]?.total ??
      reportData?.rawScores?.[dim] ??
      (typeof reportData?.normaResults?.[dim] === 'object'
        ? reportData?.normaResults?.[dim]?.rawScore
        : reportData?.normaResults?.[dim]) ??
      0;
    result[dim] = Number(val) || 0;
  }

  return result;
}

export function extractEppsConsistencyScore(reportData: any): number {
  const raw =
    reportData?.consistency?.score ??
    reportData?.consistency?.consistentPairs ??
    reportData?.consistencyCheck?.consistentPairs ??
    0;
  return Number(raw) || 0;
}

export function evaluateEppsProfile(
  rawScoresInput: Record<string, number>,
  consistencyScoreInput: number
): EppsProfileEvaluation {
  const dimensions: EppsDimensionEvaluation[] = EPPS_PRIORITY_DISPLAY_ORDER.map((code, idx) => {
    const rawScore = Math.max(0, Math.min(28, Math.round(rawScoresInput[code] ?? 0)));
    const tier = getEppsNormaTier(code, rawScore);
    const meta = EPPS_DIMENSION_META[code];
    const isPrimary = EPPS_PRIMARY_DIMENSIONS.has(code);
    const meetsRedBenchmark = tier.normaScore >= 75; // Ambang merah: 75/CT ke atas

    const explanation =
      tier.shortTier === 'Tinggi'
        ? meta.highDesc
        : tier.shortTier === 'Sedang'
          ? meta.mediumDesc
          : meta.lowDesc;

    return {
      index: idx + 1,
      code,
      name: meta.name,
      shortDesc: meta.shortDesc,
      rawScore,
      normaScore: tier.normaScore,
      kriteriaCode: tier.kriteriaCode,
      kriteriaLabel: tier.kriteriaLabel,
      shortTier: tier.shortTier,
      isPrimary,
      meetsRedBenchmark,
      explanation,
    };
  });

  const consistencyScore = Math.max(0, Math.min(15, Math.round(consistencyScoreInput || 0)));
  const isValid = consistencyScore >= 9;
  const consistency: EppsConsistencyEvaluation = {
    index: 16,
    code: 'CON',
    name: 'Konsistensi Jawaban',
    score: consistencyScore,
    maxScore: 15,
    percentage: Math.round((consistencyScore / 15) * 100),
    isValid,
    kriteriaCode: isValid ? 'VALID' : 'TIDAK VALID',
    kriteriaLabel: isValid ? 'Valid (Konsisten)' : 'Tidak Valid (Konsistensi Rendah)',
    explanation: isValid
      ? `Dari 15 pasangan butir konsistensi, peserta menjawab konsisten sebanyak ${consistencyScore} pasangan (>= 9). Profil hasil EPPS dinyatakan VALID dan dapat dijadikan acuan interpretasi.`
      : `Skor konsistensi hanya ${consistencyScore}/15 (di bawah batas minimal 9). Respon peserta terindikasi kurang konsisten atau menjawab terburu-buru sehingga hasil dinyatakan TIDAK VALID dan disarankan verifikasi ulang.`,
  };

  const primaryDims = dimensions.filter((d) => d.isPrimary);
  const primaryMet = primaryDims.filter((d) => d.normaScore >= 75);
  const primaryModerate = primaryDims.filter((d) => d.normaScore === 65);
  const primaryLow = primaryDims.filter((d) => d.normaScore <= 55);

  const topNeeds = [...dimensions]
    .sort((a, b) => b.normaScore - a.normaScore || b.rawScore - a.rawScore)
    .slice(0, 3);

  const metLabels = primaryMet.map((d) => `${d.code} (${d.kriteriaCode}/${d.normaScore})`).join(', ');
  const modLabels = primaryModerate.map((d) => `${d.code} (${d.kriteriaCode}/${d.normaScore})`).join(', ');
  const lowLabels = primaryLow.map((d) => `${d.code} (${d.kriteriaCode}/${d.normaScore})`).join(', ');

  let primaryNarrative = '';
  if (!isValid) {
    primaryNarrative = `PERINGATAN VALIDITAS: Skor konsistensi ${consistencyScore}/15 (< 9) menandakan hasil tes TIDAK VALID. Evaluasi pada 6 dimensi patokan utama (ACH, ORD, AFF, NUR, CHG, END) tidak disarankan dijadikan dasar keputusan final sebelum dilakukan wawancara klarifikasi atau tes ulang.`;
  } else {
    const parts: string[] = [];
    if (primaryMet.length > 0) {
      parts.push(
        `Dari 6 dimensi patokan utama (ACH, ORD, AFF, NUR, CHG, END), sebanyak ${primaryMet.length} dimensi memenuhi/melampaui ambang patokan ≥ 75 (CT): ${metLabels}.`
      );
    } else {
      parts.push(
        `Dari 6 dimensi patokan utama (ACH, ORD, AFF, NUR, CHG, END), belum ada dimensi yang mencapai ambang patokan ≥ 75 (CT).`
      );
    }
    if (primaryModerate.length > 0) {
      parts.push(`Dimensi pada taraf Sedang (65/S): ${modLabels}.`);
    }
    if (primaryLow.length > 0) {
      parts.push(`Aspek yang perlu perhatian & penguatan (≤ 55): ${lowLabels}.`);
    }
    primaryNarrative = parts.join(' ');
  }

  return {
    dimensions,
    consistency,
    totalItems: 16,
    primaryMet,
    primaryModerate,
    primaryLow,
    topNeeds,
    primaryNarrative,
  };
}
