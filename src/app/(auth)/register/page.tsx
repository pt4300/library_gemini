'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error?.message || 'Registration failed');
        return;
      }

      router.push('/login');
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
        ▸ New Registration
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
            htmlFor="name"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
          >
            Full Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Student"
            required
            minLength={2}
            className="w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
          >
            Email Address
          </label>
          <input
            id="register-email"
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
            htmlFor="register-password"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
          >
            Password
          </label>
          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 6 characters"
            required
            minLength={6}
            className="w-full px-4 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 text-sm font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: 'var(--cf-green)',
            color: 'var(--cf-bg-primary)',
            border: '2px solid var(--cf-green)',
            borderRadius: 'var(--cf-radius-sm)',
          }}
          onMouseEnter={(e) => {
            if (!loading) e.currentTarget.style.boxShadow = '0 0 20px var(--cf-green-glow)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {loading ? '◌ Creating Account...' : '▸ Create Account'}
        </button>
      </form>

      <div
        className="mt-4 pt-4 text-center text-xs"
        style={{
          borderTop: '1px solid var(--cf-border)',
          color: 'var(--cf-text-secondary)',
        }}
      >
        Already registered?{' '}
        <Link
          href="/login"
          className="font-bold uppercase"
          style={{ color: 'var(--cf-cyan)' }}
        >
          Login →
        </Link>
      </div>
    </div>
  );
}
