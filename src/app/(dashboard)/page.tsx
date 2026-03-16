import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';

interface BorrowWithRelations {
  id: string;
  status: string;
  borrowedAt: Date;
  dueAt: Date;
  returnedAt: Date | null;
  book: { title: string; author: string };
  user: { name: string };
}

async function getStats(role: string, userId: string) {
  const [totalBooks, totalUsers, activeBorrows, overdueBorrows] = await Promise.all([
    prisma.book.count(),
    role === 'ADMIN' ? prisma.user.count() : Promise.resolve(0),
    role === 'MEMBER'
      ? prisma.borrowRecord.count({ where: { userId, status: 'ACTIVE' } })
      : prisma.borrowRecord.count({ where: { status: 'ACTIVE' } }),
    role === 'MEMBER'
      ? prisma.borrowRecord.count({ where: { userId, status: 'OVERDUE' } })
      : prisma.borrowRecord.count({ where: { status: 'OVERDUE' } }),
  ]);

  const availableBooks = await prisma.book.count({ where: { availCopies: { gt: 0 } } });

  return { totalBooks, availableBooks, totalUsers, activeBorrows, overdueBorrows };
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const role = session.user.role;
  const stats = await getStats(role, session.user.id);

  const recentBorrows: BorrowWithRelations[] = await prisma.borrowRecord.findMany({
    where: role === 'MEMBER' ? { userId: session.user.id } : {},
    include: {
      book: { select: { title: true, author: true } },
      user: { select: { name: true } },
    },
    orderBy: { borrowedAt: 'desc' },
    take: 5,
  });

  const statCards = [
    { label: 'Total Books', value: stats.totalBooks, icon: '▤', colorClass: 'amber' },
    { label: 'Available', value: stats.availableBooks, icon: '◎', colorClass: 'green' },
    { label: 'Active Borrows', value: stats.activeBorrows, icon: '⇄', colorClass: 'cyan' },
    { label: 'Overdue', value: stats.overdueBorrows, icon: '⚠', colorClass: 'red' },
  ];

  if (role === 'ADMIN') {
    statCards.push({ label: 'Total Users', value: stats.totalUsers, icon: '⊕', colorClass: 'amber' });
  }

  const colorMap: Record<string, string> = {
    amber: 'var(--cf-amber)',
    green: 'var(--cf-green)',
    cyan: 'var(--cf-cyan)',
    red: 'var(--cf-red)',
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="cf-heading text-2xl font-bold" style={{ color: 'var(--cf-amber)' }}>
          ◈ Dashboard
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--cf-text-secondary)' }}>
          Welcome back, {session.user.name}. System operational.
        </p>
      </div>

      {/* Stat cards — using CSS hover instead of JS event handlers for server component */}
      <style>{`
        .stat-card { transition: box-shadow 150ms ease-in-out, border-color 150ms ease-in-out; }
        .stat-card:hover { box-shadow: 0 0 12px rgba(245, 166, 35, 0.15); border-color: var(--cf-amber-dim) !important; }
      `}</style>
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="stat-card p-4"
            style={{
              background: 'var(--cf-bg-tertiary)',
              border: '1px solid var(--cf-border)',
              borderRadius: 'var(--cf-radius-sm)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl">{stat.icon}</span>
              <span
                className="text-2xl font-bold"
                style={{ color: colorMap[stat.colorClass], fontFamily: 'var(--font-orbitron), Orbitron, monospace' }}
              >
                {stat.value}
              </span>
            </div>
            <p
              className="mt-2 text-xs font-bold uppercase tracking-wider"
              style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
            >
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div
        className="p-6"
        style={{
          background: 'var(--cf-bg-tertiary)',
          border: '1px solid var(--cf-border)',
          borderRadius: 'var(--cf-radius-sm)',
        }}
      >
        <h2
          className="cf-heading mb-4 text-sm font-bold"
          style={{ color: 'var(--cf-amber)' }}
        >
          ▸ Recent Activity
        </h2>

        {recentBorrows.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--cf-text-disabled)' }}>
            No recent activity to display.
          </p>
        ) : (
          <div className="space-y-3">
            {recentBorrows.map((borrow: BorrowWithRelations) => (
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
                    {role !== 'MEMBER' && ` — ${borrow.user.name}`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-bold uppercase"
                    style={{
                      fontSize: '0.65rem',
                      borderRadius: '9999px',
                      border: `1px solid ${
                        borrow.status === 'ACTIVE'
                          ? 'var(--cf-green-dim)'
                          : borrow.status === 'OVERDUE'
                          ? 'var(--cf-red-dim)'
                          : 'var(--cf-amber-dim)'
                      }`,
                      color:
                        borrow.status === 'ACTIVE'
                          ? 'var(--cf-green)'
                          : borrow.status === 'OVERDUE'
                          ? 'var(--cf-red)'
                          : 'var(--cf-amber-dim)',
                      background:
                        borrow.status === 'ACTIVE'
                          ? 'var(--cf-green-glow)'
                          : borrow.status === 'OVERDUE'
                          ? 'var(--cf-red-glow)'
                          : 'var(--cf-amber-glow)',
                    }}
                  >
                    {borrow.status}
                  </span>
                  <span
                    className="text-xs"
                    style={{ color: 'var(--cf-text-disabled)' }}
                  >
                    {new Date(borrow.borrowedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
