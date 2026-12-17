/**
 * Helper Interpretasi, Penjelasan Subtes, & Klasifikasi Kinerja
 * untuk Tes Inteligensi: CPM, CFIT (Skala 2 & Skala 3), dan TIU.
 */

export interface PerformanceTier {
  label: string;
  color: 'emerald' | 'blue' | 'amber' | 'rose';
  summary: string;
}

export function getPerformanceTier(pct: number): PerformanceTier {
  if (pct >= 85) {
    return {
      label: 'Sangat Baik (Tinggi Sekali)',
      color: 'emerald',
      summary: 'Capaian sangat optimal di atas rata-rata, menunjukkan ketajaman analisis dan ketelitian tinggi.',
    };
  }
  if (pct >= 70) {
    return {
      label: 'Baik (Tinggi)',
      color: 'blue',
      summary: 'Capaian baik dan konsisten dalam memahami pola serta menyelesaikan persoalan secara efektif.',
    };
  }
  if (pct >= 50) {
    return {
      label: 'Cukup (Sedang)',
      color: 'amber',
      summary: 'Capaian berada pada taraf cukup/sedang; mampu menangani pola dasar namun perlu penguatan pada soal kompleks.',
    };
  }
  return {
    label: 'Perlu Penguatan (Rendah)',
    color: 'rose',
    summary: 'Capaian masih di bawah standar optimal; disarankan pendampingan latihan bertahap pada penalaran terkait.',
  };
}

// ─── CPM (Coloured Progressive Matrices) ──────────────────────────────

export interface CpmSetDetail {
  key: 'A' | 'AB' | 'B';
  label: string;
  max: number;
  correct: number;
  wrong: number;
  pct: number;
  aspect: string;
  explanation: string;
}

const CPM_SET_META: Record<'A' | 'AB' | 'B', { label: string; max: number; aspect: string; high: string; mid: string; low: string }> = {
  A: {
    label: 'Set A (Persepsi Pola Dasar)',
    max: 12,
    aspect: 'Persepsi visual dasar, kesamaan bentuk, dan kelanjutan pola sederhana.',
    high: 'Sangat baik dalam mengenali kesamaan bentuk, pola berulang, dan konfigurasi visual dasar secara cepat dan tepat.',
    mid: 'Cukup mampu menangkap pola visual sederhana, meski sesekali kurang cermat pada detail perubahan bentuk.',
    low: 'Memerlukan penguatan dalam mengamati kesamaan dan kesinambungan pola visual dasar.',
  },
  AB: {
    label: 'Set AB (Relasi Spasial & Simetri)',
    max: 12,
    aspect: 'Pemahaman hubungan bagian-keseluruhan, orientasi ruang, dan simetri konfigurasi.',
    high: 'Unggul dalam memetakan hubungan spasial, simetri dua arah, serta melengkapi struktur gambar yang terpotong.',
    mid: 'Mampu memahami relasi ruang dan simetri dasar secara wajar pada tingkat kesulitan menengah.',
    low: 'Mengalami kesulitan dalam memvisualisasikan simetri dan keterhubungan bagian-bagian gambar secara spasial.',
  },
  B: {
    label: 'Set B (Penalaran Analogis Abstrak)',
    max: 12,
    aspect: 'Penalaran analogi non-verbal, logika deduktif gambar, dan abstraksi aturan.',
    high: 'Memiliki kemampuan penalaran analogis abstrak yang kuat dalam menarik kaidah logis dari pola non-verbal kompleks.',
    mid: 'Mampu menalar hubungan analogi sederhana, namun ketepatan menurun saat menghadapi variasi aturan majemuk.',
    low: 'Perlu pendampingan untuk melatih penalaran logis-analogis dan penarikan kesimpulan dari pola abstrak.',
  },
};

export function evaluateCpmDetail(reportData: any) {
  const correctA = Number(reportData?.scoreByType?.A ?? 0);
  const correctAB = Number(reportData?.scoreByType?.AB ?? 0);
  const correctB = Number(reportData?.scoreByType?.B ?? 0);

  const rawMap: Record<'A' | 'AB' | 'B', number> = {
    A: correctA,
    AB: correctAB,
    B: correctB,
  };

  const sets: CpmSetDetail[] = (['A', 'AB', 'B'] as const).map((key) => {
    const meta = CPM_SET_META[key];
    const correct = Math.max(0, Math.min(meta.max, rawMap[key]));
    const wrong = Math.max(0, meta.max - correct);
    const pct = Math.round((correct / meta.max) * 100);
    const explanation = pct >= 70 ? meta.high : pct >= 50 ? meta.mid : meta.low;

    return {
      key,
      label: meta.label,
      max: meta.max,
      correct,
      wrong,
      pct,
      aspect: meta.aspect,
      explanation,
    };
  });

  const totalCorrect = Number(reportData?.correctCount ?? correctA + correctAB + correctB);
  const totalQuestions = Number(reportData?.totalQuestions ?? 36);
  const totalWrong = Math.max(0, totalQuestions - totalCorrect);
  const pct = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const tier = getPerformanceTier(pct);

  const sorted = [...sets].sort((a, b) => b.pct - a.pct);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];

  const narrative = `Peserta memperoleh skor total ${totalCorrect}/${totalQuestions} (${pct}%) dengan kategori ${tier.label}. Aspek paling menonjol berada pada ${strongest.label} (${strongest.correct}/${strongest.max}, ${strongest.pct}%), sedangkan aspek yang paling perlu penguatan adalah ${weakest.label} (${weakest.correct}/${weakest.max}, ${weakest.pct}%). ${tier.summary}`;

  return {
    sets,
    totalCorrect,
    totalWrong,
    totalQuestions,
    pct,
    tier,
    narrative,
  };
}

// ─── CFIT (Culture Fair Intelligence Test) ────────────────────────────

export interface CfitSubtestDetail {
  key: string;
  label: string;
  shortName: string;
  max: number;
  correct: number;
  wrong: number;
  unanswered: number;
  pct: number;
  durationSeconds?: number;
  isSuspicious: boolean;
  isTimedOut: boolean;
  aspect: string;
  explanation: string;
}

const CFIT_SUBTEST_META: Record<
  string,
  { label: string; shortName: string; max: number; aspect: string; high: string; mid: string; low: string }
> = {
  test_1: {
    label: 'Subtes 1: Series (Kelanjutan Gambar)',
    shortName: 'Subtes 1 · Series',
    max: 12,
    aspect: 'Penalaran induktif sekuensial & memprediksi kelanjutan perubahan pola.',
    high: 'Cepat mengenali pola perubahan berurutan dan tepat memprediksi kelanjutan gambar.',
    mid: 'Mampu mengenali urutan pola yang jelas, namun mulai ragu pada transisi aturan bertingkat.',
    low: 'Perlu latihan mengamati keteraturan perubahan bertahap antar-gambar secara sistematis.',
  },
  test_2: {
    label: 'Subtes 2: Classifications (Klasifikasi)',
    shortName: 'Subtes 2 · Klasifikasi',
    max: 14,
    aspect: 'Kemampuan mengabstraksi kesamaan kategori dan mengidentifikasi pola berbeda.',
    high: 'Tajam dalam mengklasifikasikan ciri visual dan membedakan elemen yang tidak sesuai aturan kelompok.',
    mid: 'Memahami pengelompokan dasar dengan cukup baik pada ciri visual yang konkret.',
    low: 'Memerlukan penguatan dalam membandingkan atribut visual untuk membedakan konsep yang mirip.',
  },
  test_3: {
    label: 'Subtes 3: Matrices (Matriks Pola)',
    shortName: 'Subtes 3 · Matriks',
    max: 12,
    aspect: 'Penalaran logis-abstrak dua dimensi (baris & kolom) secara simultan.',
    high: 'Unggul dalam memadukan aturan baris dan kolom untuk menyimpulkan pola matriks abstrak.',
    mid: 'Cukup mampu menyelesaikan matriks pola dasar, tetapi perlu ketelitian ekstra pada matriks kompleks.',
    low: 'Kesulitan menggabungkan beberapa aturan logis sekaligus dalam bentuk matriks visual.',
  },
  test_4: {
    label: 'Subtes 4: Conditions (Kondisi Titik)',
    shortName: 'Subtes 4 · Topologi',
    max: 8,
    aspect: 'Pemahaman relasi spasial, posisi relatif, dan syarat kondisi geometris.',
    high: 'Sangat cermat menganalisis posisi relatif titik terhadap bidang geometris dengan syarat majemuk.',
    mid: 'Mampu memahami syarat posisi spasial yang umum meski sesekali terlewat salah satu batas bidang.',
    low: 'Perlu melatih ketelitian spasial untuk memastikan semua syarat posisi titik terpenuhi bersamaan.',
  },
  test_5: {
    label: 'Subtes 5: Series (Kelanjutan Pola)',
    shortName: 'Subtes 5 · Series',
    max: 13,
    aspect: 'Penalaran induktif sekuensial tingkat lanjut & prediksi pola progresif.',
    high: 'Sangat kuat menangkap progresi logika kompleks dan memprediksi pola lanjutan dengan akurat.',
    mid: 'Mampu mengikuti alur pola lanjutan standar dengan tingkat akurasi yang wajar.',
    low: 'Perlu latihan intensif dalam mengidentifikasi pola transformasi bertahap.',
  },
  test_6: {
    label: 'Subtes 6: Classifications (Klasifikasi)',
    shortName: 'Subtes 6 · Klasifikasi',
    max: 14,
    aspect: 'Kemampuan abstraksi kategori konseptual dan diskriminasi visual.',
    high: 'Sangat cermat mengabstraksikan kesamaan konsep di balik variasi visual yang kompleks.',
    mid: 'Cukup baik mengelompokkan pola umum pada tingkat kesulitan menengah.',
    low: 'Perlu penguatan dalam mengidentifikasi prinsip pembanding antar-stimulus visual.',
  },
  test_7: {
    label: 'Subtes 7: Matrices (Matriks)',
    shortName: 'Subtes 7 · Matriks',
    max: 13,
    aspect: 'Penalaran relasional abstrak multi-variabel secara simultan.',
    high: 'Memiliki kapasitas penalaran logis-abstrak yang sangat baik pada matriks kompleks.',
    mid: 'Mampu menyelesaikan matriks standar dengan akurasi cukup baik.',
    low: 'Memerlukan penguatan pada analisis hubungan multidimensi antar-elemen.',
  },
  test_8: {
    label: 'Subtes 8: Conditions (Kondisi Titik)',
    shortName: 'Subtes 8 · Topologi',
    max: 10,
    aspect: 'Analisis kondisi spasial-topologis dan ketelitian memeriksa beberapa syarat sekaligus.',
    high: 'Sangat teliti dalam mengecek seluruh syarat hubungan ruang antar-bidang geometris.',
    mid: 'Cukup teliti pada syarat spasial sederhana namun perlu hati-hati pada irisan bidang kompleks.',
    low: 'Perlu pembiasaan memeriksa kesesuaian syarat posisi pada setiap bidang secara bertahap.',
  },
};

export function evaluateCfitDetail(reportData: any, categoryUpper: string) {
  const isSkala3 =
    categoryUpper.includes('SKALA3') ||
    (!categoryUpper.includes('SKALA2') &&
      (reportData?.test_5 !== undefined || reportData?.test_6 !== undefined) &&
      reportData?.test_1 === undefined);

  const isBothScales =
    !categoryUpper.includes('SKALA2') &&
    !categoryUpper.includes('SKALA3') &&
    reportData?.test_1 !== undefined &&
    reportData?.test_5 !== undefined;

  const keys = isBothScales
    ? ['test_1', 'test_2', 'test_3', 'test_4', 'test_5', 'test_6', 'test_7', 'test_8']
    : isSkala3
      ? ['test_5', 'test_6', 'test_7', 'test_8']
      : ['test_1', 'test_2', 'test_3', 'test_4'];

  const subtests: CfitSubtestDetail[] = keys.map((key) => {
    const meta = CFIT_SUBTEST_META[key];
    const sub = reportData?.[key];
    const correct = Number(sub?.score?.correct ?? 0);
    const wrong = Number(sub?.score?.wrong ?? Math.max(0, meta.max - correct));
    const unanswered = Number(sub?.score?.unanswered ?? 0);
    const pct = Math.round((correct / meta.max) * 100);
    const durationSeconds =
      sub?.durationSeconds !== undefined ? Number(sub.durationSeconds) : undefined;
    const isSuspicious = Boolean(sub?.isSuspicious);
    const isTimedOut = Boolean(sub?.isTimedOut);

    const explanation = pct >= 70 ? meta.high : pct >= 50 ? meta.mid : meta.low;

    return {
      key,
      label: meta.label,
      shortName: meta.shortName,
      max: meta.max,
      correct,
      wrong,
      unanswered,
      pct,
      durationSeconds,
      isSuspicious,
      isTimedOut,
      aspect: meta.aspect,
      explanation,
    };
  });

  const maxTotal = subtests.reduce((acc, s) => acc + s.max, 0);
  const totalCorrect = subtests.reduce((acc, s) => acc + s.correct, 0);
  const pct = maxTotal > 0 ? Math.round((totalCorrect / maxTotal) * 100) : 0;
  const tier = getPerformanceTier(pct);
  const hasFlagRed = Boolean(reportData?.hasFlagRed || subtests.some((s) => s.isSuspicious));

  const scaleLabel = isBothScales
    ? 'CFIT Lengkap (Skala 2 & 3 · Test 1–8)'
    : isSkala3
      ? 'CFIT Skala 3 (Test 5–8)'
      : 'CFIT Skala 2 (Test 1–4)';

  const sorted = [...subtests].sort((a, b) => b.pct - a.pct);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];

  const flagNote = hasFlagRed
    ? ' PERHATIAN: Terdeteksi indikator durasi terlalu cepat (Flag Merah) pada salah satu subtes sehingga perlu verifikasi ketelitian pengerjaan.'
    : '';

  const narrative = `Pada ${scaleLabel}, peserta memperoleh skor mentah total ${totalCorrect}/${maxTotal} (${pct}%) dengan taraf kinerja ${tier.label}. Subtes terkuat adalah ${strongest.shortName} (${strongest.correct}/${strongest.max}, ${strongest.pct}%), sedangkan yang perlu penguatan adalah ${weakest.shortName} (${weakest.correct}/${weakest.max}, ${weakest.pct}%). ${tier.summary}${flagNote}`;

  return {
    scaleLabel,
    subtests,
    totalCorrect,
    maxTotal,
    pct,
    tier,
    hasFlagRed,
    narrative,
  };
}

// ─── TIU (Tes Inteligensi Umum) ───────────────────────────────────────

export function evaluateTiuDetail(reportData: any) {
  const total = Number(reportData?.score?.total ?? 30);
  const correct = Number(reportData?.score?.correct ?? 0);
  const wrong = Number(reportData?.score?.wrong ?? Math.max(0, total - correct));
  const unanswered = Number(reportData?.score?.unanswered ?? 0);
  const rawPct = reportData?.score?.percentage;
  const pct =
    rawPct !== undefined ? Math.round(Number(rawPct)) : total > 0 ? Math.round((correct / total) * 100) : 0;

  const answered = Math.max(0, total - unanswered);
  const completionPct = total > 0 ? Math.round((answered / total) * 100) : 0;
  const accuracyOnAnswered = answered > 0 ? Math.round((correct / answered) * 100) : 0;
  const tier = getPerformanceTier(pct);

  const breakdown = [
    {
      key: 'correct',
      label: 'Jawaban Benar',
      value: correct,
      max: total,
      pct: total > 0 ? Math.round((correct / total) * 100) : 0,
      color: 'emerald' as const,
      explanation:
        pct >= 70
          ? 'Ketepatan menjawab soal penalaran verbal, numerik, logika, dan pemahaman umum sudah baik.'
          : pct >= 50
            ? 'Kemampuan pemahaman umum dan penalaran dasar berada pada taraf cukup.'
            : 'Perlu peningkatan pada ketelitian dan penguasaan soal penalaran verbal, numerik, serta logika.',
    },
    {
      key: 'wrong',
      label: 'Jawaban Salah',
      value: wrong,
      max: total,
      pct: total > 0 ? Math.round((wrong / total) * 100) : 0,
      color: 'rose' as const,
      explanation:
        wrong <= Math.round(total * 0.2)
          ? 'Tingkat kekeliruan tergolong rendah dan terkontrol dengan baik.'
          : 'Terdapat sejumlah kekeliruan dalam analisis soal; perlu pengecekan ulang sebelum memilih jawaban.',
    },
    {
      key: 'unanswered',
      label: 'Tidak Dijawab (Kosong)',
      value: unanswered,
      max: total,
      pct: total > 0 ? Math.round((unanswered / total) * 100) : 0,
      color: 'amber' as const,
      explanation:
        unanswered === 0
          ? 'Seluruh butir soal berhasil diselesaikan tepat waktu (ketuntasan 100%).'
          : `Sebanyak ${unanswered} soal belum terjawab dalam batas waktu 10 menit; manajemen waktu pengerjaan perlu diperhatikan.`,
    },
  ];

  const narrative = `Peserta meraih skor ${correct}/${total} (${pct}%) pada Tes Inteligensi Umum (TIU) dengan kategori ${tier.label}. Tingkat ketuntasan pengerjaan mencapai ${completionPct}% (${answered}/${total} soal dijawab) dengan ketepatan jawaban sebesar ${accuracyOnAnswered}% dari soal yang dikerjakan. ${tier.summary}`;

  return {
    total,
    correct,
    wrong,
    unanswered,
    answered,
    pct,
    completionPct,
    accuracyOnAnswered,
    tier,
    breakdown,
    narrative,
  };
}
