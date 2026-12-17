'use client';

import React, { forwardRef } from 'react';
import Image from 'next/image';
import { StudentDecisionData } from './DecisionMatrixView';

interface PsikogramTemplateProps {
  student: StudentDecisionData;
  generatedDate?: Date;
}

const PsikogramTemplate = forwardRef<HTMLDivElement, PsikogramTemplateProps>(
  ({ student, generatedDate = new Date() }, ref) => {
    const formattedDate = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(generatedDate);

    const chrono = student.chronologicalAge;
    const birthDate = student.birthDate || '-';

    return (
      <div
        ref={ref}
        className="bg-white text-slate-900 w-[794px] min-h-[1123px] p-8 mx-auto print:w-full print:p-6 print:m-0 font-sans text-xs relative flex flex-col justify-between"
        style={{ boxSizing: 'border-box' }}
      >
        {/* Top Watermark / Border */}
        <div className="border-b-2 border-slate-800 pb-3 mb-5">
          {/* Header Kop Laporan */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-blue-900/20 flex-shrink-0">
                <Image
                  src="/logo.jpeg"
                  alt="Logo Mascons"
                  width={48}
                  height={48}
                  className="object-cover w-full h-full"
                />
              </div>
              <div>
                <h1 className="text-base font-black tracking-tight text-slate-900 uppercase">
                  MASCONS PSYCHOMETRIC & CAREER ASSESSMENT
                </h1>
                <p className="text-[10px] text-blue-700 font-bold uppercase tracking-widest">
                  Layanan Bimbingan Konseling & Evaluasi Psikologis Terpadu
                </p>
                <p className="text-[9px] text-slate-500">
                  Platform Asesmen Psikotes Digital · Mascons Assessment Center
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block px-2.5 py-1 rounded bg-blue-50 border border-blue-200 text-blue-800 font-extrabold text-[10px] tracking-wider uppercase">
                DOKUMEN RAHASIA
              </span>
              <p className="text-[9px] text-slate-400 mt-1">Ref: MSC-PSI-{student.userId.slice(0, 6).toUpperCase()}</p>
            </div>
          </div>

          <div className="text-center mt-3 pt-2 border-t border-slate-100">
            <h2 className="text-sm font-black text-slate-900 tracking-wider uppercase">
              LAPORAN HASIL ASESMEN PSIKOLOGI SISWA (PSIKOGRAM TERPADU)
            </h2>
          </div>
        </div>

        {/* Content Body */}
        <div className="space-y-4 flex-1">
          {/* Section 1: Identitas Peserta */}
          <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
            <h3 className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-2 border-b border-slate-200 pb-1">
              I. IDENTITAS SISWA
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[11px]">
              <div className="flex">
                <span className="w-28 text-slate-500 font-medium">Nama Lengkap</span>
                <span className="font-bold text-slate-900">: {student.userName}</span>
              </div>
              <div className="flex">
                <span className="w-28 text-slate-500 font-medium">Usia Kronologis</span>
                <span className="font-bold text-blue-700">
                  : {chrono ? `${chrono.years} Tahun ${chrono.months} Bulan` : '-'}
                </span>
              </div>
              <div className="flex">
                <span className="w-28 text-slate-500 font-medium">Tanggal Lahir</span>
                <span className="font-semibold text-slate-800">: {birthDate}</span>
              </div>
              <div className="flex">
                <span className="w-28 text-slate-500 font-medium">Tanggal Asesmen</span>
                <span className="font-semibold text-slate-800">: {formattedDate}</span>
              </div>
              <div className="flex">
                <span className="w-28 text-slate-500 font-medium">Email / ID</span>
                <span className="text-slate-600">: {student.userEmail}</span>
              </div>
              <div className="flex">
                <span className="w-28 text-slate-500 font-medium">Status Pengujian</span>
                <span className="text-emerald-700 font-bold">: Selesai Terverifikasi</span>
              </div>
            </div>
          </div>

          {/* Section 2: Pilar Intelegensi & Kognitif */}
          <div className="border border-slate-200 rounded-xl p-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 mb-2">
              <h3 className="text-[10px] font-bold text-blue-900 uppercase tracking-wider">
                II. EVALUASI INTELIGENSI & PENALARAN KOGNITIF (CFIT / CPM / TIU)
              </h3>
              {student.cfit?.hasFlagRed && (
                <span className="text-[9px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                  🚩 Indikasi Pengerjaan Cepat
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3 items-center">
              <div className="p-2.5 rounded-lg bg-blue-50/60 border border-blue-100 text-center">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Total Skor Mentah (RS)</div>
                <div className="text-2xl font-black text-blue-800 mt-0.5">
                  {student.cfit ? student.cfit.totalRawScore : student.cpm ? student.cpm.score : student.tiu ? student.tiu.score : '-'}
                </div>
                <div className="text-[9px] text-slate-500 font-semibold mt-0.5">
                  {student.cfit?.scale ? `Instrumen CFIT ${student.cfit.scale}` : 'Instrumen Tes Non-Verbal'}
                </div>
              </div>

              <div className="col-span-2 text-[10px] text-slate-600 space-y-1">
                <p>
                  <strong>Deskripsi Kemampuan:</strong> Mengukur penalaran abstrak, kemampuan generalisasi pola, dan kecepatan pemecahan masalah non-verbal yang bebas dari pengaruh latar belakang kebudayaan (*Culture Fair*).
                </p>
                <p>
                  <strong>Akurasi & Integritas Waktu:</strong> {student.cfit?.hasFlagRed ? 'Terindikasi pengerjaan subtes terlalu cepat / asal jawab, perlu dicermati.' : 'Sub-tes dikerjakan dengan ritme waktu yang wajar dan konsisten.'}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Pilar Bakat Umum (BAKUM) */}
          <div className="border border-slate-200 rounded-xl p-3">
            <h3 className="text-[10px] font-bold text-emerald-900 uppercase tracking-wider border-b border-slate-100 pb-1.5 mb-2">
              III. PROFIL BAKAT KERJA UMUM (BAKUM)
            </h3>
            {student.bakum ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500 font-bold">Bakat Paling Dominan:</span>
                  <div className="flex gap-1.5">
                    {student.bakum.topStrengths.map((st, i) => (
                      <span key={i} className="px-2 py-0.5 rounded font-extrabold text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200">
                        ★ {st}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-[10px] text-slate-600 leading-relaxed">
                  Bakat dominan di atas mencerminkan kapasitas intelektual khusus siswa yang paling siap dikembangkan untuk tugas-tugas vokasional, teknik, maupun keilmuan spesifik.
                </p>
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 italic">Data tes bakat umum belum terekam.</p>
            )}
          </div>

          {/* Section 4: Pilar Kepribadian (EPPS) */}
          <div className="border border-slate-200 rounded-xl p-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 mb-2">
              <h3 className="text-[10px] font-bold text-purple-900 uppercase tracking-wider">
                IV. PROFIL KEPRIBADIAN & KEBUTUHAN PSIKOLOGIS (EPPS)
              </h3>
              {student.epps && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${student.epps.isValid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
                  Konsistensi: {student.epps.consistencyScore}/15 ({student.epps.isValid ? 'VALID' : 'TIDAK VALID'})
                </span>
              )}
            </div>
            {student.epps ? (
              <div className="space-y-2 text-[10px] text-slate-600">
                {student.epps.evaluation ? (
                  <>
                    <div className="grid grid-cols-5 gap-1">
                      {student.epps.evaluation.dimensions.map((d) => (
                        <div
                          key={d.code}
                          className={`px-1.5 py-1 rounded border text-[9px] flex items-center justify-between ${
                            d.isPrimary
                              ? 'bg-rose-50/70 border-rose-200 text-rose-900 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <span>{d.code}</span>
                          <span>
                            {d.rawScore} ({d.kriteriaCode})
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="leading-relaxed text-[9.5px] text-slate-700">
                      <strong className="text-rose-800">Interpretasi Utama (6 Patokan Merah):</strong>{' '}
                      {student.epps.evaluation.primaryNarrative}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-700">Dimensi Kebutuhan Dominan (Top Needs):</span>
                      <span className="font-extrabold text-purple-900 bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
                        {student.epps.topNeeds.join(', ') || 'Normal'}
                      </span>
                    </div>
                    <p className="leading-relaxed">
                      {student.epps.isValid
                        ? 'Hasil pengujian EPPS menunjukkan konsistensi jawaban yang valid. Pola kebutuhan dominan mencerminkan kecenderungan gaya kerja, motivasi berprestasi, dan cara berinteraksi dalam tim.'
                        : 'Peringatan: Skor konsistensi berada di bawah batas minimal (< 9). Respon siswa terindikasi kurang cermat atau asal jawab. Disarankan untuk verifikasi via wawancara konseling.'}
                    </p>
                  </>
                )}
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 italic">Data kepribadian EPPS belum terekam.</p>
            )}
          </div>

          {/* Section 5: Pilar Minat & Rekomendasi Karir */}
          <div className="border border-slate-200 rounded-xl p-3 bg-gradient-to-br from-indigo-50/40 to-slate-50">
            <h3 className="text-[10px] font-bold text-indigo-950 uppercase tracking-wider border-b border-indigo-100 pb-1.5 mb-2">
              V. MINAT JABATAN & REKOMENDASI PENJURUSAN (CAREER MATCHING)
            </h3>
            {student.minat && student.minat.recommendedCareers.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 text-[10px]">
                <div className="p-2.5 rounded-lg bg-white border border-indigo-100">
                  <div className="font-bold text-indigo-900 mb-1 flex items-center gap-1">
                    🎯 Bidang Minat Dominan:
                  </div>
                  <div className="font-bold text-slate-800 text-[11px] mb-1.5">
                    {student.minat.topFields.join(' & ')}
                  </div>
                  <div className="font-bold text-slate-700 mb-1">Rekomendasi Karir/Profesi:</div>
                  <ul className="space-y-0.5 text-slate-600">
                    {student.minat.recommendedCareers.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-2.5 rounded-lg bg-white border border-indigo-100">
                  <div className="font-bold text-emerald-900 mb-1 flex items-center gap-1">
                    🎓 Rekomendasi Program Studi / Kuliah:
                  </div>
                  <ul className="space-y-1 text-slate-700 font-semibold pt-1">
                    {student.minat.recommendedMajors.map((m, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 italic">Data tes minat jabatan belum terekam.</p>
            )}
          </div>

          {/* Section 6: Kesimpulan & Rekomendasi Konselor */}
          <div className="border border-slate-300 rounded-xl p-3 bg-slate-50/80">
            <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-wider mb-1">
              VI. KESIMPULAN INTEGRASI PSIKOLOGIS & REKOMENDASI PEMBINAAN
            </h3>
            <p className="text-[10px] text-slate-700 leading-relaxed">
              Berdasarkan triangulasi antara kemampuan kognitif, potensi bakat umum, dinamika kepribadian, dan arah minat, siswa dianjurkan untuk diarahkan pada rumpun studi yang membutuhkan kombinasi{' '}
              <strong>{student.bakum?.topStrengths.slice(0, 2).join(' dan ') || 'penalaran logis'}</strong> serta selaras dengan preferensi minat{' '}
              <strong>{student.minat?.topFields.slice(0, 2).join(' & ') || 'karirnya'}</strong>. Pendampingan berkala diperlukan guna menjaga motivasi dan konsistensi belajar.
            </p>
          </div>
        </div>

        {/* Footer & Signature Block */}
        <div className="border-t border-slate-200 pt-4 mt-4">
          <div className="flex justify-between items-end text-[10px]">
            <div>
              <p className="text-slate-400 text-[9px]">
                Dicetak secara otomatis oleh Sistem Mascons Assessment Portal.
              </p>
              <p className="text-slate-400 text-[9px]">
                Dokumen resmi dan sah untuk keperluan bimbingan konseling dan penjurusan sekolah.
              </p>
            </div>

            <div className="text-center w-48">
              <p className="text-slate-600 text-[10px] mb-12">
                Kendal, {formattedDate}
                <br />
                <span className="font-bold text-slate-800">Konselor / Tim Asesor Mascons</span>
              </p>
              <div className="border-b border-slate-800 w-36 mx-auto mb-1"></div>
              <p className="text-[9px] text-slate-500 font-semibold">( Tim Ahli Psikotes Mascons )</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PsikogramTemplate.displayName = 'PsikogramTemplate';

export default PsikogramTemplate;
