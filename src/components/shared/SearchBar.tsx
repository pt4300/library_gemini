'use client';

import { useState } from 'react';

interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  defaultValue?: string;
}

export function SearchBar({ placeholder = 'Search...', onSearch, defaultValue = '' }: SearchBarProps) {
  const [value, setValue] = useState(defaultValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <div className="relative flex-1">
        <span
          className="absolute left-3 top-1/2 -translate-y-1/2 text-sm"
          style={{ color: 'var(--cf-text-disabled)' }}
        >
          ⌕
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="w-full py-2.5 pl-9 pr-4 text-sm"
          style={{
            background: 'var(--cf-bg-tertiary)',
            border: '1px solid var(--cf-border)',
            borderRadius: 'var(--cf-radius-sm)',
            color: 'var(--cf-text-primary)',
          }}
        />
      </div>
      <button
        type="submit"
        className="px-5 py-2.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
        style={{
          background: 'var(--cf-amber)',
          color: 'var(--cf-bg-primary)',
          border: '2px solid var(--cf-amber)',
          borderRadius: 'var(--cf-radius-sm)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = 'var(--cf-glow-amber)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        Search
      </button>
    </form>
  );
}
