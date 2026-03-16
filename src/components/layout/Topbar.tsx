'use client';

import { useSession } from 'next-auth/react';

export function Topbar() {
  const { data: session } = useSession();

  return (
    <header
      className="fixed top-0 right-0 z-30 flex items-center justify-between border-b px-6"
      style={{
        left: '240px',
        height: '64px',
        background: 'var(--cf-bg-secondary)',
        borderColor: 'var(--cf-border)',
      }}
    >
      {/* System status indicators */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{
              background: 'var(--cf-green)',
              boxShadow: 'var(--cf-glow-green)',
            }}
          />
          <span
            className="text-xs uppercase tracking-wider"
            style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
          >
            System Online
          </span>
        </div>
        <div
          className="h-4 w-px"
          style={{ background: 'var(--cf-border)' }}
        />
        <span
          className="text-xs uppercase tracking-wider"
          style={{ color: 'var(--cf-text-disabled)', fontSize: '0.7rem' }}
        >
          NEXUS v1.0
        </span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <span
          className="text-xs"
          style={{ color: 'var(--cf-text-secondary)' }}
        >
          {session?.user?.name}
        </span>
        <div
          className="flex h-8 w-8 items-center justify-center text-xs font-bold uppercase"
          style={{
            background: 'var(--cf-bg-tertiary)',
            color: 'var(--cf-amber)',
            border: '1px solid var(--cf-border)',
            borderRadius: 'var(--cf-radius-sm)',
          }}
        >
          {session?.user?.name?.charAt(0) || '?'}
        </div>
      </div>
    </header>
  );
}
