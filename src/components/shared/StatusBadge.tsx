interface StatusBadgeProps {
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE' | string;
  className?: string;
}

const statusConfig: Record<string, { color: string; glow: string; bg: string; border: string }> = {
  ACTIVE: {
    color: 'var(--cf-green)',
    glow: 'var(--cf-glow-green)',
    bg: 'var(--cf-green-glow)',
    border: 'var(--cf-green-dim)',
  },
  RETURNED: {
    color: 'var(--cf-amber-dim)',
    glow: 'none',
    bg: 'var(--cf-amber-glow)',
    border: 'var(--cf-amber-dim)',
  },
  OVERDUE: {
    color: 'var(--cf-red)',
    glow: 'var(--cf-glow-red)',
    bg: 'var(--cf-red-glow)',
    border: 'var(--cf-red-dim)',
  },
};

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.ACTIVE;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${className}`}
      style={{
        color: config.color,
        background: config.bg,
        border: `1px solid ${config.border}`,
        borderRadius: '9999px',
        boxShadow: config.glow,
        fontSize: '0.65rem',
        letterSpacing: '0.1em',
      }}
    >
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ background: config.color }}
      />
      {status}
    </span>
  );
}
