export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{
        background: `
          radial-gradient(ellipse at 20% 50%, rgba(245, 166, 35, 0.05) 0%, transparent 50%),
          radial-gradient(ellipse at 80% 50%, rgba(57, 255, 20, 0.03) 0%, transparent 50%),
          var(--cf-bg-primary)
        `,
      }}
    >
      <div className="w-full max-w-md">
        {/* Logo header */}
        <div className="mb-8 text-center">
          <div
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center text-2xl font-bold"
            style={{
              background: 'var(--cf-amber)',
              color: 'var(--cf-bg-primary)',
              borderRadius: 'var(--cf-radius-md)',
              boxShadow: '0 0 30px var(--cf-amber-glow)',
            }}
          >
            N
          </div>
          <h1
            className="cf-heading text-2xl font-bold"
            style={{ color: 'var(--cf-amber)' }}
          >
            NEXUS Library
          </h1>
          <p
            className="mt-1 text-xs uppercase tracking-widest"
            style={{ color: 'var(--cf-text-secondary)' }}
          >
            University Library Management System
          </p>
        </div>

        {/* Content */}
        {children}
      </div>
    </div>
  );
}
