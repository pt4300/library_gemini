'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Invalid email or password');
      } else {
        router.push('/');
        router.refresh();
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="p-6"
      style={{
        background: 'var(--cf-bg-tertiary)',
        border: '1px solid var(--cf-border)',
        borderRadius: 'var(--cf-radius-md)',
      }}
    >
      <h2
        className="cf-heading mb-6 text-center text-lg"
        style={{ color: 'var(--cf-amber)' }}
      >
        ▸ System Login
      </h2>

      {error && (
        <div
          className="mb-4 px-4 py-2.5 text-xs font-medium"
          style={{
            background: 'var(--cf-red-glow)',
            border: '1px solid var(--cf-red-dim)',
            borderRadius: 'var(--cf-radius-sm)',
            color: 'var(--cf-red)',
          }}
        >
          ⚠ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
          >
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@library.edu"
            required
            className="w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full px-4 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 text-sm font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: 'var(--cf-amber)',
            color: 'var(--cf-bg-primary)',
            border: '2px solid var(--cf-amber)',
            borderRadius: 'var(--cf-radius-sm)',
          }}
          onMouseEnter={(e) => {
            if (!loading) e.currentTarget.style.boxShadow = '0 0 20px var(--cf-amber-glow)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {loading ? '◌ Authenticating...' : '▸ Access System'}
        </button>
      </form>

      <div
        className="mt-4 pt-4 text-center text-xs"
        style={{
          borderTop: '1px solid var(--cf-border)',
          color: 'var(--cf-text-secondary)',
        }}
      >
        No account?{' '}
        <Link
          href="/register"
          className="font-bold uppercase"
          style={{ color: 'var(--cf-cyan)' }}
        >
          Register →
        </Link>
      </div>
    </div>
  );
}
