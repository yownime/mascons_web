'use client';

import { useActionState } from 'react';
import { login } from './actions';
import { Loader2, ArrowRight } from "lucide-react";

type LoginState = {
  error: string | null;
};

async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const result = await login(formData);
  return { error: result?.error ?? null };
}

export default function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, { error: null });

  return (
    <form action={formAction} className="p-8 pt-0 space-y-5 relative">
      {isPending && (
        <div
          className="absolute top-0 left-8 right-8 h-1 rounded-full overflow-hidden"
          style={{ background: 'rgba(29,78,216,0.1)' }}
          aria-hidden="true"
        >
          <div
            className="h-full w-1/2 rounded-full animate-[indeterminate-bar_1.2s_ease-in-out_infinite]"
            style={{ background: 'linear-gradient(90deg, #1d4ed8, #0ea5e9)' }}
          />
        </div>
      )}

      {state.error && !isPending && (
        <div
          className="p-3 text-sm rounded-xl text-center"
          style={{
            background: 'rgba(239,68,68,0.06)',
            border: '1px solid rgba(239,68,68,0.15)',
            color: '#ef4444',
          }}
        >
          {state.error}
        </div>
      )}

      {isPending && (
        <div
          role="status"
          aria-live="polite"
          className="p-3 text-sm rounded-xl flex items-center justify-center gap-2 font-medium"
          style={{
            background: 'rgba(37,99,235,0.06)',
            border: '1px solid rgba(37,99,235,0.15)',
            color: '#1d4ed8',
          }}
        >
          <Loader2 size={16} className="animate-spin flex-shrink-0" />
          <span>Memverifikasi akun &amp; menyiapkan dasbor...</span>
        </div>
      )}

      <div className={`space-y-2 transition-opacity duration-200 ${isPending ? 'opacity-60 pointer-events-none' : ''}`}>
        <label className="text-sm font-semibold ml-1" style={{ color: '#0a1628' }}>
          Alamat Email
        </label>
        <input 
          name="email"
          type="email" 
          placeholder="admin@mascons.com"
          required
          readOnly={isPending}
          className="w-full px-4 py-3 rounded-xl text-sm transition-all duration-200"
          style={{
            background: 'rgba(29,78,216,0.03)',
            border: '1px solid rgba(29,78,216,0.1)',
            color: '#0a1628',
            outline: 'none',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'rgba(37,99,235,0.3)';
            e.currentTarget.style.boxShadow = '0 0 0 4px rgba(37,99,235,0.08)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'rgba(29,78,216,0.1)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      </div>
      <div className={`space-y-2 transition-opacity duration-200 ${isPending ? 'opacity-60 pointer-events-none' : ''}`}>
        <label className="text-sm font-semibold ml-1" style={{ color: '#0a1628' }}>
          Kata Sandi
        </label>
        <input 
          name="password"
          type="password" 
          placeholder="••••••••"
          required
          readOnly={isPending}
          className="w-full px-4 py-3 rounded-xl text-sm transition-all duration-200"
          style={{
            background: 'rgba(29,78,216,0.03)',
            border: '1px solid rgba(29,78,216,0.1)',
            color: '#0a1628',
            outline: 'none',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'rgba(37,99,235,0.3)';
            e.currentTarget.style.boxShadow = '0 0 0 4px rgba(37,99,235,0.08)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'rgba(29,78,216,0.1)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      </div>
      <button 
        type="submit"
        disabled={isPending}
        aria-busy={isPending}
        className="w-full py-4 rounded-xl font-bold text-base text-white transition-all duration-200 mt-6 flex items-center justify-center gap-2.5 hover:-translate-y-0.5 disabled:opacity-80 disabled:hover:translate-y-0 cursor-pointer disabled:cursor-wait"
        style={{
          background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)',
          boxShadow: '0 8px 25px rgba(29,78,216,0.3)',
        }}
      >
        {isPending ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            <span>Sedang Masuk...</span>
          </>
        ) : (
          <>
            <span>Masuk</span>
            <ArrowRight size={18} />
          </>
        )}
      </button>
    </form>
  );
}
