'use client';

import { useRef, useState } from 'react';
import { LogOut, Loader2 } from 'lucide-react';
import ConfirmModal from '@/components/ui/ConfirmModal';

export default function LogoutButton() {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function handleConfirmLogout() {
    setLoading(true);
    formRef.current?.submit();
  }

  return (
    <>
      <form ref={formRef} action="/api/auth/logout" method="POST" className="w-full">
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={loading}
          aria-busy={loading}
          className="w-full flex items-center justify-center px-4 py-3 text-sm font-bold text-red-600 bg-red-50/80 hover:bg-red-600 hover:text-white disabled:opacity-75 border border-red-200/80 hover:border-red-600 rounded-xl transition-all duration-200 shadow-sm hover:shadow-lg hover:shadow-red-500/20 group cursor-pointer disabled:cursor-wait"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="mr-2 animate-spin" />
              <span>Keluar...</span>
            </>
          ) : (
            <>
              <LogOut size={18} className="mr-2 text-red-500 group-hover:text-white transition-colors duration-200" />
              <span>Keluar Akun</span>
            </>
          )}
        </button>
      </form>

      <ConfirmModal
        open={confirmOpen}
        title="Keluar dari Akun Admin?"
        description="Sesi login Anda akan diakhiri dan Anda harus masuk kembali untuk mengakses Dasbor Admin."
        confirmText="Ya, Keluar"
        cancelText="Batal"
        variant="danger"
        loading={loading}
        onConfirm={handleConfirmLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
