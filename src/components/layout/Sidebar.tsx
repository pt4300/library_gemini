'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: '◈', roles: ['ADMIN', 'LIBRARIAN', 'MEMBER'] },
  { href: '/books', label: 'Catalog', icon: '▤', roles: ['ADMIN', 'LIBRARIAN', 'MEMBER'] },
  { href: '/borrows', label: 'Borrows', icon: '⇄', roles: ['ADMIN', 'LIBRARIAN', 'MEMBER'] },
  { href: '/users', label: 'Users', icon: '⊕', roles: ['ADMIN'] },
  { href: '/profile', label: 'Profile', icon: '◉', roles: ['ADMIN', 'LIBRARIAN', 'MEMBER'] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = session?.user?.role || 'MEMBER';

  const visibleItems = navItems.filter((item) => item.roles.includes(userRole));

  return (
    <aside
      className="fixed left-0 top-0 bottom-0 z-40 flex w-60 flex-col border-r"
      style={{
        background: 'var(--cf-bg-secondary)',
        borderColor: 'var(--cf-border)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 border-b px-4"
        style={{
          borderColor: 'var(--cf-border)',
          height: '64px',
        }}
      >
        <div
          className="flex h-8 w-8 items-center justify-center text-lg font-bold"
          style={{
            background: 'var(--cf-amber)',
            color: 'var(--cf-bg-primary)',
            borderRadius: 'var(--cf-radius-sm)',
          }}
        >
          N
        </div>
        <span
          className="text-sm font-bold tracking-widest uppercase"
          style={{
            fontFamily: 'var(--font-orbitron), Orbitron, monospace',
            color: 'var(--cf-amber)',
          }}
        >
          NEXUS LIB
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-2">
          {visibleItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-all"
                  style={{
                    borderRadius: 'var(--cf-radius-sm)',
                    color: isActive ? 'var(--cf-amber)' : 'var(--cf-text-secondary)',
                    background: isActive ? 'var(--cf-bg-hover)' : 'transparent',
                    borderLeft: isActive ? '3px solid var(--cf-amber)' : '3px solid transparent',
                    boxShadow: isActive ? 'var(--cf-glow-amber)' : 'none',
                  }}
                >
                  <span className="text-base" style={{ width: '20px', textAlign: 'center' }}>
                    {item.icon}
                  </span>
                  <span className="tracking-wide uppercase" style={{ fontSize: '0.8rem' }}>
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User info + logout */}
      <div
        className="border-t p-4"
        style={{ borderColor: 'var(--cf-border)' }}
      >
        <div className="mb-3">
          <p
            className="text-xs font-medium truncate"
            style={{ color: 'var(--cf-text-primary)' }}
          >
            {session?.user?.name || 'Unknown'}
          </p>
          <p
            className="text-xs truncate"
            style={{ color: 'var(--cf-text-secondary)' }}
          >
            {session?.user?.email || ''}
          </p>
          <span
            className="mt-1 inline-block px-2 py-0.5 text-xs font-bold uppercase"
            style={{
              background: 'var(--cf-amber-glow)',
              color: 'var(--cf-amber)',
              borderRadius: 'var(--cf-radius-sm)',
              border: '1px solid var(--cf-amber-dim)',
              fontSize: '0.65rem',
              letterSpacing: '0.08em',
            }}
          >
            {userRole}
          </span>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
          style={{
            color: 'var(--cf-red)',
            background: 'var(--cf-bg-tertiary)',
            border: '1px solid var(--cf-border)',
            borderRadius: 'var(--cf-radius-sm)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--cf-red-glow)';
            e.currentTarget.style.borderColor = 'var(--cf-red-dim)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--cf-bg-tertiary)';
            e.currentTarget.style.borderColor = 'var(--cf-border)';
          }}
        >
          ⏻ Sign Out
        </button>
      </div>
    </aside>
  );
}
