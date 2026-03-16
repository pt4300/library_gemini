'use client';

import { useState, useEffect, useCallback } from 'react';
import { Pagination } from '@/components/shared/Pagination';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
  _count: { borrows: number };
}

interface UserResponse {
  data: User[];
  meta: { page: number; limit: number; total: number };
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'MEMBER',
  });
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchUsers = useCallback(async (page: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/users?page=${page}&limit=20`);
      const data: UserResponse = await res.json();
      setUsers(data.data);
      setMeta(data.meta);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers(1);
  }, [fetchUsers]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error?.message || 'Failed to create user');
        return;
      }
      setShowForm(false);
      setFormData({ name: '', email: '', password: '', role: 'MEMBER' });
      fetchUsers(meta.page);
    } catch {
      setFormError('Something went wrong');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error?.message || 'Failed to delete user');
        return;
      }
      fetchUsers(meta.page);
    } catch {
      alert('Something went wrong');
    }
  };

  const roleColors: Record<string, string> = {
    ADMIN: 'var(--cf-red)',
    LIBRARIAN: 'var(--cf-cyan)',
    MEMBER: 'var(--cf-green)',
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="cf-heading text-2xl font-bold" style={{ color: 'var(--cf-amber)' }}>
            ⊕ User Management
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--cf-text-secondary)' }}>
            {meta.total} registered users
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
          style={{
            background: showForm ? 'var(--cf-bg-tertiary)' : 'var(--cf-amber)',
            color: showForm ? 'var(--cf-text-primary)' : 'var(--cf-bg-primary)',
            border: `2px solid ${showForm ? 'var(--cf-border)' : 'var(--cf-amber)'}`,
            borderRadius: 'var(--cf-radius-sm)',
          }}
        >
          {showForm ? '✕ Cancel' : '+ New User'}
        </button>
      </div>

      {/* Create user form */}
      {showForm && (
        <div
          className="mb-6 p-6"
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
            ▸ Create New User
          </h2>

          {formError && (
            <div
              className="mb-4 px-4 py-2.5 text-xs font-medium"
              style={{
                background: 'var(--cf-red-glow)',
                border: '1px solid var(--cf-red-dim)',
                borderRadius: 'var(--cf-radius-sm)',
                color: 'var(--cf-red)',
              }}
            >
              ⚠ {formError}
            </div>
          )}

          <form onSubmit={handleCreateUser} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
              >
                Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                minLength={2}
                className="w-full px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
              >
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
              >
                Password
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                className="w-full px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
              >
                Role
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-2.5 text-sm"
              >
                <option value="MEMBER">Member</option>
                <option value="LIBRARIAN">Librarian</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={formLoading}
                className="px-6 py-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
                style={{
                  background: 'var(--cf-amber)',
                  color: 'var(--cf-bg-primary)',
                  border: '2px solid var(--cf-amber)',
                  borderRadius: 'var(--cf-radius-sm)',
                }}
              >
                {formLoading ? '◌ Creating...' : '▸ Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* User table */}
      {loading ? (
        <div className="py-20 text-center">
          <span className="text-lg" style={{ color: 'var(--cf-amber)' }}>
            ◌ Loading...
          </span>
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
                {['Name', 'Email', 'Role', 'Borrows', 'Created', 'Actions'].map((header) => (
                  <th
                    key={header}
                    className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--cf-text-secondary)', fontSize: '0.7rem' }}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user, idx) => (
                <tr
                  key={user.id}
                  style={{
                    borderBottom: '1px solid var(--cf-border)',
                    background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)',
                  }}
                >
                  <td className="px-4 py-3 font-medium" style={{ color: 'var(--cf-text-primary)' }}>
                    {user.name}
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--cf-text-secondary)' }}>
                    {user.email}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="px-2 py-0.5 text-xs font-bold uppercase"
                      style={{
                        color: roleColors[user.role] || 'var(--cf-text-primary)',
                        fontSize: '0.65rem',
                        letterSpacing: '0.08em',
                      }}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--cf-text-secondary)' }}>
                    {user._count.borrows}
                  </td>
                  <td className="px-4 py-3" style={{ color: 'var(--cf-text-disabled)' }}>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDeleteUser(user.id, user.name)}
                      className="text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                      style={{ color: 'var(--cf-red-dim)' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = 'var(--cf-red)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = 'var(--cf-red-dim)';
                      }}
                    >
                      Delete
                    </button>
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
        onPageChange={(page) => fetchUsers(page)}
      />
    </div>
  );
}
