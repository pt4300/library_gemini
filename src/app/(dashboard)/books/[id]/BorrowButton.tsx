'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface BorrowButtonProps {
  bookId: string;
  available: boolean;
  hasActiveBorrow: boolean;
}

export function BorrowButton({ bookId, available, hasActiveBorrow }: BorrowButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleBorrow = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch(`/api/books/${bookId}/borrow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error?.message || 'Failed to borrow');
        return;
      }
      setMessage('Book borrowed successfully!');
      router.refresh();
    } catch {
      setMessage('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch(`/api/books/${bookId}/borrow`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error?.message || 'Failed to return');
        return;
      }
      setMessage('Book returned successfully!');
      router.refresh();
    } catch {
      setMessage('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex gap-3">
        {hasActiveBorrow ? (
          <button
            onClick={handleReturn}
            disabled={loading}
            className="px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
            style={{
              background: 'var(--cf-cyan)',
              color: 'var(--cf-bg-primary)',
              border: '2px solid var(--cf-cyan)',
              borderRadius: 'var(--cf-radius-sm)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 0 20px var(--cf-cyan-glow)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {loading ? '◌ Returning...' : '⇄ Return Book'}
          </button>
        ) : (
          <button
            onClick={handleBorrow}
            disabled={loading || !available}
            className="px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: available ? 'var(--cf-green)' : 'var(--cf-bg-hover)',
              color: available ? 'var(--cf-bg-primary)' : 'var(--cf-text-disabled)',
              border: `2px solid ${available ? 'var(--cf-green)' : 'var(--cf-border)'}`,
              borderRadius: 'var(--cf-radius-sm)',
            }}
            onMouseEnter={(e) => {
              if (available) e.currentTarget.style.boxShadow = '0 0 20px var(--cf-green-glow)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            {loading
              ? '◌ Processing...'
              : !available
              ? '✗ No Copies Available'
              : '▸ Borrow Book'}
          </button>
        )}
      </div>

      {message && (
        <p
          className="mt-3 text-xs font-medium"
          style={{
            color: message.includes('successfully') ? 'var(--cf-green)' : 'var(--cf-red)',
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}
