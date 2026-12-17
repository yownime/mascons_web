import Image from 'next/image';
import { Loader2 } from 'lucide-react';

export default function RootLoading() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{ background: '#f0f6ff' }}
    >
      {/* Top shimmer bar */}
      <div
        className="fixed top-0 left-0 right-0 h-1 overflow-hidden z-50"
        style={{ background: 'rgba(29,78,216,0.1)' }}
      >
        <div
          className="h-full w-1/2 animate-[indeterminate-bar_1.2s_ease-in-out_infinite]"
          style={{ background: 'linear-gradient(90deg, #1d4ed8, #0ea5e9)' }}
        />
      </div>

      {/* Decorative background glow */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: '420px',
          height: '420px',
          background: 'radial-gradient(circle, rgba(37,99,235,0.1) 0%, transparent 70%)',
        }}
      />

      <div
        className="relative z-10 flex flex-col items-center px-10 py-8 rounded-3xl text-center"
        style={{
          background: 'rgba(255,255,255,0.88)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(29,78,216,0.1)',
          boxShadow: '0 20px 60px rgba(29,78,216,0.1)',
        }}
      >
        <div className="relative mb-5">
          <div
            className="w-16 h-16 rounded-2xl overflow-hidden flex items-center justify-center"
            style={{
              boxShadow: '0 8px 25px rgba(29,78,216,0.2)',
              border: '1px solid rgba(29,78,216,0.12)',
            }}
          >
            <Image
              src="/logo.jpeg"
              alt="Logo Mascons"
              width={64}
              height={64}
              className="object-cover w-full h-full"
            />
          </div>
          <div
            className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-white"
            style={{
              background: 'linear-gradient(135deg, #1d4ed8, #0ea5e9)',
              boxShadow: '0 4px 12px rgba(29,78,216,0.35)',
            }}
          >
            <Loader2 size={15} className="animate-spin" />
          </div>
        </div>

        <h2 className="text-lg font-extrabold tracking-tight" style={{ color: '#0a1628' }}>
          Mascons
        </h2>
        <p className="text-sm mt-1 font-medium" style={{ color: '#64748b' }}>
          Memuat halaman...
        </p>
      </div>
    </div>
  );
}
