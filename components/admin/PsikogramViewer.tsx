'use client';

import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Printer, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import PsikogramTemplate from './PsikogramTemplate';
import { StudentDecisionData } from './DecisionMatrixView';

interface PsikogramViewerProps {
  student: StudentDecisionData;
}

export default function PsikogramViewer({ student }: PsikogramViewerProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Psikogram_Lengkap_${student.userName.replace(/\s+/g, '_')}`,
    pageStyle: `
      @page { 
        size: A4 portrait; 
        margin: 10mm; 
      }
      @media print {
        body { 
          -webkit-print-color-adjust: exact; 
          print-color-adjust: exact; 
        }
      }
    `,
  });

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/decision-dashboard"
            className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Laporan Psikogram Lengkap: {student.userName}
            </h2>
            <p className="text-xs text-slate-500">
              Preview dan ekspor dokumen PDF resmi hasil asesmen psikologis terpadu
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handlePrint()}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer active:scale-95"
          >
            <Printer size={16} />
            Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {/* Document Preview Card */}
      <div className="bg-slate-200/60 p-4 sm:p-8 rounded-3xl border border-slate-300/80 overflow-x-auto flex justify-center shadow-inner">
        <div className="shadow-2xl rounded-sm overflow-hidden bg-white">
          <PsikogramTemplate ref={printRef} student={student} />
        </div>
      </div>
    </div>
  );
}
