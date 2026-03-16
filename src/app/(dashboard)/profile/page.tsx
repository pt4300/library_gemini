import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate } from '@/lib/utils';

interface BorrowRecord {
  id: string;
  status: string;
  borrowedAt: Date;
  dueAt: Date;
  returnedAt: Date | null;
  book: { title: string; author: string };
}

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      borrows: {
        include: { book: { select: { title: true, author: true } } },
        orderBy: { borrowedAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!user) redirect('/login');

  const activeBorrows = user.borrows.filter((b: BorrowRecord) => b.status === 'ACTIVE').length;
  const overdueBorrows = user.borrows.filter((b: BorrowRecord) => b.status === 'OVERDUE').length;

  return (
    <div>
      <h1 className="cf-heading mb-6 text-2xl font-bold" style={{ color: 'var(--cf-amber)' }}>
        ◉ Profile
      </h1>

      {/* Profile card */}
      <div
        className="mb-8 p-6"
        style={{
          background: 'var(--cf-bg-tertiary)',
          border: '1px solid var(--cf-border)',
          borderRadius: 'var(--cf-radius-sm)',
        }}
      >
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <div
            className="flex h-16 w-16 items-center justify-center text-2xl font-bold"
            style={{
              background: 'var(--cf-bg-hover)',
              color: 'var(--cf-amber)',
              border: '2px solid var(--cf-amber-dim)',
              borderRadius: 'var(--cf-radius-sm)',
            }}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>

          {/* Info */}
          <div className="flex-1">
            <h2
              className="text-xl font-bold"
              style={{ color: 'var(--cf-text-primary)' }}
            >
              {user.name}
            </h2>
            <p className="text-sm" style={{ color: 'var(--cf-text-secondary)' }}>
              {user.email}
            </p>
            <div className="mt-2 flex items-center gap-3">
              <span
                className="px-2.5 py-0.5 text-xs font-bold uppercase"
                style={{
                  color: 'var(--cf-amber)',
                  background: 'var(--cf-amber-glow)',
                  border: '1px solid var(--cf-amber-dim)',
                  borderRadius: '9999px',
                  fontSize: '0.65rem',
                  letterSpacing: '0.08em',
                }}
              >
                {user.role}
              </span>
              <span
                className="text-xs"
                style={{ color: 'var(--cf-text-disabled)' }}
              >
                Member since {formatDate(user.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div
            className="p-3 text-center"
            style={{
              background: 'var(--cf-bg-secondary)',
              borderRadius: 'var(--cf-radius-sm)',
            }}
          >
            <p
              className="text-xl font-bold"
              style={{ color: 'var(--cf-cyan)', fontFamily: 'var(--font-orbitron), Orbitron, monospace' }}
            >
              {user.borrows.length}
            </p>
            <p
              className="text-xs uppercase tracking-wider"
              style={{ color: 'var(--cf-text-disabled)', fontSize: '0.65rem' }}
            >
              Total Borrows
            </p>
          </div>
          <div
            className="p-3 text-center"
            style={{
              background: 'var(--cf-bg-secondary)',
              borderRadius: 'var(--cf-radius-sm)',
            }}
          >
            <p
              className="text-xl font-bold"
              style={{ color: 'var(--cf-green)', fontFamily: 'var(--font-orbitron), Orbitron, monospace' }}
            >
              {activeBorrows}
            </p>
            <p
              className="text-xs uppercase tracking-wider"
              style={{ color: 'var(--cf-text-disabled)', fontSize: '0.65rem' }}
            >
              Active
            </p>
          </div>
          <div
            className="p-3 text-center"
            style={{
              background: 'var(--cf-bg-secondary)',
              borderRadius: 'var(--cf-radius-sm)',
            }}
          >
            <p
              className="text-xl font-bold"
              style={{ color: overdueBorrows > 0 ? 'var(--cf-red)' : 'var(--cf-text-disabled)', fontFamily: 'var(--font-orbitron), Orbitron, monospace' }}
            >
              {overdueBorrows}
            </p>
            <p
              className="text-xs uppercase tracking-wider"
              style={{ color: 'var(--cf-text-disabled)', fontSize: '0.65rem' }}
            >
              Overdue
            </p>
          </div>
        </div>
      </div>

      {/* Recent borrows */}
      {user.borrows.length > 0 && (
        <div
          className="p-6"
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
            ▸ Recent Borrows
          </h2>
          <div className="space-y-3">
            {user.borrows.map((borrow: BorrowRecord) => (
              <div
                key={borrow.id}
                className="flex items-center justify-between py-2"
                style={{ borderBottom: '1px solid var(--cf-border)' }}
              >
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--cf-text-primary)' }}>
                    {borrow.book.title}
                  </p>
                  <p className="text-xs" style={{ color: 'var(--cf-text-secondary)' }}>
                    {borrow.book.author}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={borrow.status} />
                  <span className="text-xs" style={{ color: 'var(--cf-text-disabled)' }}>
                    Due: {formatDate(borrow.dueAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
