'use client';

import { useActionState } from 'react';
import { registerAdmin } from './actions';
import { Loader2 } from "lucide-react";

type RegisterState = {
  error: string | null;
};

async function registerAction(_prevState: RegisterState, formData: FormData): Promise<RegisterState> {
  const result = await registerAdmin(formData);
  return { error: result?.error ?? null };
}

export default function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, { error: null });

  return (
    <form action={formAction} className="p-8 pt-0 space-y-4 relative">
      {isPending && (
        <div
          className="absolute top-0 left-8 right-8 h-1 rounded-full overflow-hidden"
          style={{ background: 'rgba(126,34,206,0.12)' }}
          aria-hidden="true"
        >
          <div
            className="h-full w-1/2 rounded-full animate-[indeterminate-bar_1.2s_ease-in-out_infinite]"
            style={{ background: 'linear-gradient(90deg, #7e22ce, #a855f7)' }}
          />
        </div>
      )}

      {state.error && !isPending && (
        <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl text-center">
          {state.error}
        </div>
      )}

      {isPending && (
        <div
          role="status"
          aria-live="polite"
          className="p-3 text-sm rounded-xl flex items-center justify-center gap-2 font-medium bg-purple-50 border border-purple-200 text-purple-700"
        >
          <Loader2 size={16} className="animate-spin flex-shrink-0" />
          <span>Mendaftarkan akun admin...</span>
        </div>
      )}
      
      <div className={`space-y-2 transition-opacity duration-200 ${isPending ? 'opacity-60 pointer-events-none' : ''}`}>
        <label className="text-sm font-semibold text-purple-900 ml-1">Nama Lengkap</label>
        <input 
          name="fullName"
          type="text" 
          placeholder="John Doe"
          required
          readOnly={isPending}
          className="w-full px-4 py-3 rounded-xl border border-purple-100 bg-purple-50/30 focus:bg-white focus:border-purple-300 focus:ring-4 focus:ring-purple-100 outline-none transition-all text-purple-900 placeholder:text-purple-300"
        />
      </div>

      <div className={`space-y-2 transition-opacity duration-200 ${isPending ? 'opacity-60 pointer-events-none' : ''}`}>
        <label className="text-sm font-semibold text-purple-900 ml-1">Alamat Email</label>
        <input 
          name="email"
          type="email" 
          placeholder="admin@mascons.com"
          required
          readOnly={isPending}
          className="w-full px-4 py-3 rounded-xl border border-purple-100 bg-purple-50/30 focus:bg-white focus:border-purple-300 focus:ring-4 focus:ring-purple-100 outline-none transition-all text-purple-900 placeholder:text-purple-300"
        />
      </div>

      <div className={`space-y-2 transition-opacity duration-200 ${isPending ? 'opacity-60 pointer-events-none' : ''}`}>
        <label className="text-sm font-semibold text-purple-900 ml-1">Kata Sandi</label>
        <input 
          name="password"
          type="password" 
          placeholder="••••••••"
          required
          minLength={6}
          readOnly={isPending}
          className="w-full px-4 py-3 rounded-xl border border-purple-100 bg-purple-50/30 focus:bg-white focus:border-purple-300 focus:ring-4 focus:ring-purple-100 outline-none transition-all text-purple-900 placeholder:text-purple-300"
        />
      </div>

      <div className={`space-y-2 transition-opacity duration-200 ${isPending ? 'opacity-60 pointer-events-none' : ''}`}>
        <label className="text-sm font-semibold text-red-600 ml-1">Kode Rahasia (Secret Code)</label>
        <input 
          name="secretCode"
          type="password" 
          placeholder="Masukkan kode rahasia..."
          required
          readOnly={isPending}
          className="w-full px-4 py-3 rounded-xl border border-red-200 bg-red-50/50 focus:ring-2 focus:ring-red-500 outline-none transition-all text-red-900 placeholder:text-red-300"
        />
        <p className="text-xs text-purple-500 ml-1">Diperlukan untuk mengotorisasi pendaftaran peran admin Anda.</p>
      </div>

      <button 
        type="submit"
        disabled={isPending}
        aria-busy={isPending}
        className="w-full py-4 bg-purple-700 hover:bg-purple-800 disabled:opacity-80 text-white rounded-xl font-bold text-lg shadow-lg shadow-purple-200 transition-all mt-6 flex items-center justify-center gap-2.5 hover:-translate-y-0.5 disabled:hover:translate-y-0 cursor-pointer disabled:cursor-wait"
      >
        {isPending ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            <span>Mendaftarkan...</span>
          </>
        ) : (
          "Daftar sebagai Admin"
        )}
      </button>
    </form>
  );
}
