import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen" style={{ background: 'var(--cf-bg-primary)' }}>
      <Sidebar />
      <Topbar />
      <main
        className="pt-16 pl-60"
        style={{ minHeight: '100vh' }}
      >
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
