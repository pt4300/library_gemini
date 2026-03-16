'use client';

import { useState, useEffect, useCallback } from 'react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Pagination } from '@/components/shared/Pagination';
import { useSession } from 'next-auth/react';

interface Borrow {
  id: string;
  status: string;
  borrowedAt: string;
  dueAt: string;
  returnedAt: string | null;
  book: { id: string; title: string; author: string; isbn: string };
  user: { id: string; name: string; email: string };
}

interface BorrowResponse {
  data: Borrow[];
  meta: { page: number; limit: number; total: number };
}

export default function BorrowsPage() {
  const { data: session } = useSession();
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const isStaff = session?.user?.role === 'ADMIN' || session?.user?.role === 'LIBRARIAN';

  const fetchBorrows = useCallback(async (page: number, status: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '20');
      if (status) params.set('status', status);

      const res = await fetch(`/api/borrows?${params}`);
      const data: BorrowResponse = await res.json();
      setBorrows(data.data);
      setMeta(data.meta);
    } catch (error) {
      console.error('Failed to fetch borrows:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBorrows(1, statusFilter);
  }, [fetchBorrows, statusFilter]);

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="cf-heading text-2xl font-bold" style={{ color: 'var(--cf-amber)' }}>
            ⇄ {isStaff ? 'All Borrows' : 'My Borrows'}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--cf-text-secondary)' }}>
            {meta.total} records found
          </p>
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 text-sm"
          style={{
            background: 'var(--cf-bg-tertiary)',
            border: '1px solid var(--cf-border)',
            borderRadius: 'var(--cf-radius-sm)',
            color: 'var(--cf-text-primary)',
          }}
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="RETURNED">Returned</option>
          <option value="OVERDUE">Overdue</option>
        </select>
      </div>

      {/* Borrows table */}
      {loading ? (
        <div className="py-20 text-center">
          <span className="text-lg" style={{ color: 'var(--cf-amber)' }}>
            ◌ Loading...
          </span>
        </div>
      ) : borrows.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-sm" style={{ color: 'var(--cf-text-disabled)' }}>
            No borrow records found.
          </p>
        </div>
      ) : (
        <div
          className="overflow-x-auto"
          style={{
            background: 'var(--cf-bg-tertiary)',
            border: '1px solid var(--cf-border)',
            borderRadius: 'var(--cf-radius-sm)',
          }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '2px solid var(--cf-amber-dim)' }}>
                <th
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                >
                  Book
                </th>
                {isStaff && (
                  <th
                    className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                  >
                    User
                  </th>
                )}
                <th
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                >
                  Status
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                >
                  Borrowed
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                >
                  Due
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                >
                  Returned
                </th>
              </tr>
            </thead>
            <tbody>
              {borrows.map((borrow, idx) => (
                <tr
                  key={borrow.id}
                  style={{
                    borderBottom: '1px solid var(--cf-border)',
                    background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                  }}
                >
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium" style={{ color: 'var(--cf-text-primary)' }}>
                        {borrow.book.title}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--cf-text-disabled)' }}>
                        {borrow.book.author}
                      </p>
                    </div>
                  </td>
                  {isStaff && (
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium" style={{ color: 'var(--cf-text-primary)' }}>
                          {borrow.user.name}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--cf-text-disabled)' }}>
                          {borrow.user.email}
                        </p>
                      </div>
                    </td>
                  )}
                  <td className="px-4 py-3">
                    <StatusBadge status={borrow.status} />
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--cf-text-secondary)' }}>
                    {new Date(borrow.borrowedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--cf-text-secondary)' }}>
                    {new Date(borrow.dueAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--cf-text-secondary)' }}>
                    {borrow.returnedAt
                      ? new Date(borrow.returnedAt).toLocaleDateString()
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={meta.page}
        limit={meta.limit}
        total={meta.total}
        onPageChange={(page) => fetchBorrows(page, statusFilter)}
      />
    </div>
  );
}
