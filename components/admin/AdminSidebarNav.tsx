'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  FileText,
  Compass,
  ChevronRight,
  Loader2,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/sessions', label: 'Sesi Tes', icon: ClipboardList, exact: false },
  { href: '/admin/participants', label: 'Partisipan', icon: Users, exact: false },
  { href: '/admin/results', label: 'Hasil Tes', icon: FileText, exact: false },
  { href: '/admin/decision-dashboard', label: 'Decision Matrix', icon: Compass, exact: false },
];

export default function AdminSidebarNav() {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  return (
    <nav className="relative z-10 flex-1 px-4 space-y-1 py-2">
      <p
        className="px-3 mb-3 text-[10px] uppercase tracking-[0.18em] font-bold"
        style={{ color: '#94a3b8' }}
      >
        Menu Utama
      </p>
      {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
        const isActive = exact ? pathname === href : pathname.startsWith(href);
        const isPending = pendingHref === href;

        return (
          <Link
            key={href}
            href={href}
            onClick={() => {
              if (pathname !== href) {
                setPendingHref(href);
              }
            }}
            className="admin-sidebar-item flex items-center px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 group"
            style={{
              background: isActive ? 'rgba(37, 99, 235, 0.08)' : undefined,
              color: isActive ? '#1d4ed8' : '#475569',
            }}
          >
            <span
              className="mr-3 transition-all duration-200 group-hover:scale-110"
              style={{ color: isActive ? '#2563eb' : '#64748b' }}
            >
              <Icon size={19} />
            </span>
            <span className="flex-1 font-semibold">{label}</span>
            {isPending ? (
              <Loader2 size={14} className="animate-spin" style={{ color: '#2563eb' }} />
            ) : (
              <ChevronRight
                size={14}
                className={`transition-all duration-200 ${
                  isActive
                    ? 'opacity-100 translate-x-0'
                    : 'opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0'
                }`}
                style={{ color: '#2563eb' }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
