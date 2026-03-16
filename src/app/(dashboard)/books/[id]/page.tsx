import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { notFound } from 'next/navigation';
import { BorrowButton } from './BorrowButton';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate } from '@/lib/utils';

interface BorrowRecord {
  id: string;
  userId: string;
  status: string;
  borrowedAt: Date;
  dueAt: Date;
  returnedAt: Date | null;
  user: { name: string; email: string };
}

type Params = { params: Promise<{ id: string }> };

export default async function BookDetailPage({ params }: Params) {
  const { id } = await params;
  const session = await auth();

  const book = await prisma.book.findUnique({
    where: { id },
    include: {
      borrows: {
        include: { user: { select: { name: true, email: true } } },
        orderBy: { borrowedAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!book) notFound();

  const userRole = session?.user?.role || 'MEMBER';
  const userId = session?.user?.id || '';
  const isStaff = userRole === 'ADMIN' || userRole === 'LIBRARIAN';

  // Check if current user has an active borrow for this book
  const hasActiveBorrow = book.borrows.some(
    (b: BorrowRecord) => b.userId === userId && b.status === 'ACTIVE'
  );

  return (
    <div>
      {/* Back link */}
      <a
        href="/books"
        className="mb-6 inline-block text-xs font-bold uppercase tracking-wider"
        style={{ color: 'var(--cf-cyan)' }}
      >
        ← Back to Catalog
      </a>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: Cover */}
        <div
          className="flex h-64 items-center justify-center text-6xl lg:h-96"
          style={{
            background: 'var(--cf-bg-secondary)',
            border: '1px solid var(--cf-border)',
            borderRadius: 'var(--cf-radius-sm)',
            color: 'var(--cf-border)',
          }}
        >
          ▤
        </div>

        {/* Right: Details */}
        <div className="lg:col-span-2">
          <h1
            className="cf-heading mb-2 text-2xl font-bold"
            style={{ color: 'var(--cf-amber)' }}
          >
            {book.title}
          </h1>
          <p className="mb-4 text-lg" style={{ color: 'var(--cf-text-secondary)' }}>
            {book.author}
          </p>

          {/* Metadata grid */}
          <div
            className="mb-6 grid grid-cols-2 gap-4 p-4"
            style={{
              background: 'var(--cf-bg-tertiary)',
              border: '1px solid var(--cf-border)',
              borderRadius: 'var(--cf-radius-sm)',
            }}
          >
            <div>
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--cf-text-disabled)', fontSize: '0.65rem' }}
              >
                ISBN
              </span>
              <p className="text-sm" style={{ color: 'var(--cf-text-primary)' }}>
                {book.isbn}
              </p>
            </div>
            {book.publisher && (
              <div>
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--cf-text-disabled)', fontSize: '0.65rem' }}
                >
                  Publisher
                </span>
                <p className="text-sm" style={{ color: 'var(--cf-text-primary)' }}>
                  {book.publisher}
                </p>
              </div>
            )}
            {book.year && (
              <div>
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--cf-text-disabled)', fontSize: '0.65rem' }}
                >
                  Year
                </span>
                <p className="text-sm" style={{ color: 'var(--cf-text-primary)' }}>
                  {book.year}
                </p>
              </div>
            )}
            {book.genre && (
              <div>
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--cf-text-disabled)', fontSize: '0.65rem' }}
                >
                  Genre
                </span>
                <p className="text-sm" style={{ color: 'var(--cf-text-primary)' }}>
                  {book.genre}
                </p>
              </div>
            )}
            <div>
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--cf-text-disabled)', fontSize: '0.65rem' }}
              >
                Availability
              </span>
              <p
                className="text-sm font-bold"
                style={{
                  color: book.availCopies > 0 ? 'var(--cf-green)' : 'var(--cf-red)',
                }}
              >
                {book.availCopies} / {book.totalCopies} copies available
              </p>
            </div>
          </div>

          {/* Description */}
          {book.description && (
            <div className="mb-6">
              <h2
                className="cf-heading mb-2 text-sm"
                style={{ color: 'var(--cf-amber)' }}
              >
                ▸ Description
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--cf-text-secondary)' }}>
                {book.description}
              </p>
            </div>
          )}

          {/* Borrow button */}
          <BorrowButton
            bookId={book.id}
            available={book.availCopies > 0}
            hasActiveBorrow={hasActiveBorrow}
          />
        </div>
      </div>

      {/* Borrow history (staff only) */}
      {isStaff && book.borrows.length > 0 && (
        <div
          className="mt-8 p-6"
          style={{
            background: 'var(--cf-bg-tertiary)',
            border: '1px solid var(--cf-border)',
            borderRadius: 'var(--cf-radius-sm)',
          }}
        >
          <h2
            className="cf-heading mb-4 text-sm"
            style={{ color: 'var(--cf-amber)' }}
          >
            ▸ Borrow History
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr
                  style={{
                    borderBottom: '2px solid var(--cf-amber-dim)',
                  }}
                >
                  <th
                    className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                  >
                    User
                  </th>
                  <th
                    className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                  >
                    Status
                  </th>
                  <th
                    className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                  >
                    Borrowed
                  </th>
                  <th
                    className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                  >
                    Due
                  </th>
                  <th
                    className="px-3 py-2 text-left text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                  >
                    Returned
                  </th>
                </tr>
              </thead>
              <tbody>
                {book.borrows.map((borrow: BorrowRecord, idx: number) => (
                  <tr
                    key={borrow.id}
                    style={{
                      borderBottom: '1px solid var(--cf-border)',
                      background:
                        idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                    }}
                  >
                    <td className="px-3 py-2" style={{ color: 'var(--cf-text-primary)' }}>
                      {borrow.user.name}
                    </td>
                    <td className="px-3 py-2">
                      <StatusBadge status={borrow.status} />
                    </td>
                    <td className="px-3 py-2" style={{ color: 'var(--cf-text-secondary)' }}>
                      {formatDate(borrow.borrowedAt)}
                    </td>
                    <td className="px-3 py-2" style={{ color: 'var(--cf-text-secondary)' }}>
                      {formatDate(borrow.dueAt)}
                    </td>
                    <td className="px-3 py-2" style={{ color: 'var(--cf-text-secondary)' }}>
                      {borrow.returnedAt ? formatDate(borrow.returnedAt) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
