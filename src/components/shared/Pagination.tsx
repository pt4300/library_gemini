'use client';

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, limit, total, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) return null;

  const pages: (number | string)[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div className="flex items-center justify-between py-4">
      <span
        className="text-xs uppercase tracking-wider"
        style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
      >
        {total} records — page {page} of {totalPages}
      </span>
      <div className="flex gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:cursor-not-allowed"
          style={{
            background: 'var(--cf-bg-tertiary)',
            color: page <= 1 ? 'var(--cf-text-disabled)' : 'var(--cf-text-primary)',
            border: '1px solid var(--cf-border)',
            borderRadius: 'var(--cf-radius-sm)',
          }}
        >
          ◀ Prev
        </button>
        {pages.map((p, i) =>
          typeof p === 'string' ? (
            <span
              key={`ellipsis-${i}`}
              className="px-2 py-1.5 text-xs"
              style={{ color: 'var(--cf-text-disabled)' }}
            >
              ···
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className="px-3 py-1.5 text-xs font-bold transition-all cursor-pointer"
              style={{
                background: p === page ? 'var(--cf-amber)' : 'var(--cf-bg-tertiary)',
                color: p === page ? 'var(--cf-bg-primary)' : 'var(--cf-text-secondary)',
                border: `1px solid ${p === page ? 'var(--cf-amber)' : 'var(--cf-border)'}`,
                borderRadius: 'var(--cf-radius-sm)',
                boxShadow: p === page ? 'var(--cf-glow-amber)' : 'none',
              }}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:cursor-not-allowed"
          style={{
            background: 'var(--cf-bg-tertiary)',
            color: page >= totalPages ? 'var(--cf-text-disabled)' : 'var(--cf-text-primary)',
            border: '1px solid var(--cf-border)',
            borderRadius: 'var(--cf-radius-sm)',
          }}
        >
          Next ▶
        </button>
      </div>
    </div>
  );
}
