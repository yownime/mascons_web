'use client';

import React, { useState } from 'react';
import { Plus, Loader2, Package, Check } from 'lucide-react';
import { createSession } from '@/app/admin/sessions/actions';
import PendingButton from '@/components/ui/PendingButton';
import { PACKAGE_INFO, PackageType, TEST_CATALOG, TestCode } from '@/app/lib/sessionPackages';

const IQ_OPTIONS = TEST_CATALOG.filter((t) => t.group === 'IQ');
const BAKAT_OPTIONS = TEST_CATALOG.filter((t) => t.group === 'Bakat');
const MINAT_OPTIONS = TEST_CATALOG.filter((t) => t.group === 'Minat');
const KEPRIBADIAN_OPTIONS = TEST_CATALOG.filter((t) => t.group === 'Kepribadian');

const DEFAULT_SELECTED_BY_PACKAGE: Record<PackageType, TestCode[]> = {
  IQ: ['cfit_skala2'],
  IQ_BAKAT_MINAT: ['cfit_skala2', 'bakum', 'minat_jabatan'],
  IQ_BAKAT_MINAT_KEPRIBADIAN: ['cfit_skala2', 'bakum', 'minat_jabatan', 'epps'],
  SINGLE: ['cfit_skala2'],
};

export default function CreateSessionForm() {
  const [packageType, setPackageType] = useState<PackageType>('IQ_BAKAT_MINAT_KEPRIBADIAN');
  const [selectedTests, setSelectedTests] = useState<TestCode[]>(
    DEFAULT_SELECTED_BY_PACKAGE.IQ_BAKAT_MINAT_KEPRIBADIAN
  );
  const [singleTestType, setSingleTestType] = useState<string>('cfit_skala2');

  function handleSelectPackage(nextPkg: PackageType) {
    setPackageType(nextPkg);
    setSelectedTests(DEFAULT_SELECTED_BY_PACKAGE[nextPkg]);
  }

  function toggleTest(code: TestCode) {
    setSelectedTests((prev) => {
      if (prev.includes(code)) {
        // Keep at least 1 test selected
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== code);
      }
      return [...prev, code];
    });
  }

  const showIq = packageType !== 'SINGLE';
  const showBakat = packageType === 'IQ_BAKAT_MINAT' || packageType === 'IQ_BAKAT_MINAT_KEPRIBADIAN';
  const showMinat = packageType === 'IQ_BAKAT_MINAT' || packageType === 'IQ_BAKAT_MINAT_KEPRIBADIAN';
  const showKepribadian = packageType === 'IQ_BAKAT_MINAT_KEPRIBADIAN';

  return (
    <form action={createSession} className="space-y-5">
      <input type="hidden" name="packageType" value={packageType} />
      {packageType !== 'SINGLE' &&
        selectedTests.map((code) => (
          <input key={code} type="hidden" name="allowedTests" value={code} />
        ))}

      {/* Row 1: Title & Access Code */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-1">
            Nama Sesi / Sekolah / Instansi
          </label>
          <input
            name="title"
            placeholder="Contoh: SMK Al Musyaffa Kendal · Batch 1"
            className="w-full px-4 py-2.5 rounded-xl text-sm transition-all duration-200"
            style={{
              background: 'rgba(29,78,216,0.03)',
              border: '1px solid rgba(29,78,216,0.12)',
              color: '#0a1628',
              outline: 'none',
            }}
            required
          />
        </div>
        <div className="md:col-span-5">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-1">
            Kode Akses Sesi (Opsional)
          </label>
          <input
            name="accessCode"
            placeholder="Contoh: MUSYAFFA-01 (kosong = otomatis)"
            className="w-full px-4 py-2.5 rounded-xl text-sm uppercase transition-all duration-200"
            style={{
              background: 'rgba(29,78,216,0.03)',
              border: '1px solid rgba(29,78,216,0.12)',
              color: '#0a1628',
              outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Row 2: Pilih Paket Bundling */}
      <div>
        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 ml-1">
          Pilih Paket Bundling Sesi
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {(['IQ', 'IQ_BAKAT_MINAT', 'IQ_BAKAT_MINAT_KEPRIBADIAN', 'SINGLE'] as PackageType[]).map(
            (pkgKey) => {
              const info = PACKAGE_INFO[pkgKey];
              const active = packageType === pkgKey;
              return (
                <button
                  key={pkgKey}
                  type="button"
                  onClick={() => handleSelectPackage(pkgKey)}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-blue-50/80 border-blue-500 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-xs font-extrabold ${
                        active ? 'text-blue-700' : 'text-slate-800'
                      }`}
                    >
                      {info.title}
                    </span>
                    <Package size={14} className={active ? 'text-blue-600' : 'text-slate-400'} />
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug">{info.description}</p>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Row 3: Pilihan Tes di Dalam Paket */}
      {packageType === 'SINGLE' ? (
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 ml-1">
            Pilih Tes Satuan
          </label>
          <select
            name="testType"
            value={singleTestType}
            onChange={(e) => setSingleTestType(e.target.value)}
            className="w-full sm:w-80 px-4 py-2.5 rounded-xl text-sm transition-all duration-200"
            style={{
              background: 'rgba(29,78,216,0.03)',
              border: '1px solid rgba(29,78,216,0.12)',
              color: '#0a1628',
              outline: 'none',
            }}
            required
          >
            <option value="all">Semua Tes (Multi-Test Bebas)</option>
            <option value="cpm">CPM (IQ)</option>
            <option value="cfit_skala2">CFIT Skala 2 (Test 1–4)</option>
            <option value="cfit_skala3">CFIT Skala 3 (Test 5–8)</option>
            <option value="tiu">TIU / Inteligensi Umum</option>
            <option value="bakum">BAKUM (Bakat)</option>
            <option value="minat_jabatan">Minat Jabatan (Minat)</option>
            <option value="epps">EPPS (Kepribadian)</option>
            <option value="kraepelin">Kraepelin</option>
          </select>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">
              Komposisi Tes dalam Bundling ({selectedTests.length} tes dipilih):
            </span>
            <span className="text-[11px] text-slate-500">
              Peserta cukup memasukkan 1 kode akses untuk mengerjakan seluruh tes yang dipilih di bawah ini.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {showIq && (
              <div className="p-3 rounded-xl bg-white border border-blue-100 space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
                  1. Pilihan Tes IQ
                </div>
                <div className="space-y-1.5">
                  {IQ_OPTIONS.map((t) => {
                    const checked = selectedTests.includes(t.code);
                    return (
                      <button
                        key={t.code}
                        type="button"
                        onClick={() => toggleTest(t.code)}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-left border transition-all cursor-pointer ${
                          checked
                            ? 'bg-blue-50 border-blue-300 text-blue-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                            checked ? 'bg-blue-600 text-white' : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check size={11} />}
                        </span>
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {showBakat && (
              <div className="p-3 rounded-xl bg-white border border-rose-100 space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
                  2. Pilihan Tes Bakat
                </div>
                <div className="space-y-1.5">
                  {BAKAT_OPTIONS.map((t) => {
                    const checked = selectedTests.includes(t.code);
                    return (
                      <button
                        key={t.code}
                        type="button"
                        onClick={() => toggleTest(t.code)}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-left border transition-all cursor-pointer ${
                          checked
                            ? 'bg-rose-50 border-rose-300 text-rose-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                            checked ? 'bg-rose-600 text-white' : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check size={11} />}
                        </span>
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {showMinat && (
              <div className="p-3 rounded-xl bg-white border border-amber-100 space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                  3. Pilihan Tes Minat
                </div>
                <div className="space-y-1.5">
                  {MINAT_OPTIONS.map((t) => {
                    const checked = selectedTests.includes(t.code);
                    return (
                      <button
                        key={t.code}
                        type="button"
                        onClick={() => toggleTest(t.code)}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-left border transition-all cursor-pointer ${
                          checked
                            ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                            checked ? 'bg-amber-600 text-white' : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check size={11} />}
                        </span>
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {showKepribadian && (
              <div className="p-3 rounded-xl bg-white border border-purple-100 space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-purple-700">
                  4. Pilihan Kepribadian
                </div>
                <div className="space-y-1.5">
                  {KEPRIBADIAN_OPTIONS.map((t) => {
                    const checked = selectedTests.includes(t.code);
                    return (
                      <button
                        key={t.code}
                        type="button"
                        onClick={() => toggleTest(t.code)}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-left border transition-all cursor-pointer ${
                          checked
                            ? 'bg-purple-50 border-purple-300 text-purple-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 ${
                            checked ? 'bg-purple-600 text-white' : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check size={11} />}
                        </span>
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <PendingButton
          pendingContent={
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>Membuat Sesi Paket...</span>
            </>
          }
          className="px-6 py-2.5 rounded-xl font-semibold text-sm text-white transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)',
            boxShadow: '0 4px 15px rgba(29,78,216,0.3)',
          }}
        >
          <Plus size={16} />
          Buat Sesi Paket
        </PendingButton>
      </div>
    </form>
  );
}
