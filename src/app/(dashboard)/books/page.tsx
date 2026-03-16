'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { SearchBar } from '@/components/shared/SearchBar';
import { Pagination } from '@/components/shared/Pagination';
import { useSession } from 'next-auth/react';

interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  genre: string | null;
  year: number | null;
  availCopies: number;
  totalCopies: number;
}

interface BookResponse {
  data: Book[];
  meta: { page: number; limit: number; total: number };
}

export default function BooksPage() {
  const { data: session } = useSession();
  const [books, setBooks] = useState<Book[]>([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0 });
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [loading, setLoading] = useState(true);

  const isStaff = session?.user?.role === 'ADMIN' || session?.user?.role === 'LIBRARIAN';

  const fetchBooks = useCallback(async (page: number, searchQuery: string, genreFilter: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', '20');
      if (searchQuery) params.set('search', searchQuery);
      if (genreFilter) params.set('genre', genreFilter);

      const res = await fetch(`/api/books?${params}`);
      const data: BookResponse = await res.json();
      setBooks(data.data);
      setMeta(data.meta);
    } catch (error) {
      console.error('Failed to fetch books:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks(1, search, genre);
  }, [fetchBooks, search, genre]);

  const handleSearch = (query: string) => {
    setSearch(query);
  };

  const handlePageChange = (page: number) => {
    fetchBooks(page, search, genre);
  };

  const genres = [
    'Science Fiction',
    'Dystopian Fiction',
    'Computer Science',
    'Literature',
    'History',
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="cf-heading text-2xl font-bold" style={{ color: 'var(--cf-amber)' }}>
            ▤ Book Catalog
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--cf-text-secondary)' }}>
            {meta.total} books in the system
          </p>
        </div>
        {isStaff && (
          <Link
            href="/books/new"
            className="px-5 py-2.5 text-xs font-bold uppercase tracking-widest transition-all"
            style={{
              background: 'var(--cf-amber)',
              color: 'var(--cf-bg-primary)',
              border: '2px solid var(--cf-amber)',
              borderRadius: 'var(--cf-radius-sm)',
            }}
          >
            + Add Book
          </Link>
        )}
      </div>

      {/* Search + Filter */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row">
        <div className="flex-1">
          <SearchBar
            placeholder="Search by title, author, or ISBN..."
            onSearch={handleSearch}
          />
        </div>
        <div>
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="h-full w-full px-4 py-2.5 text-sm md:w-48"
            style={{
              background: 'var(--cf-bg-tertiary)',
              border: '1px solid var(--cf-border)',
              borderRadius: 'var(--cf-radius-sm)',
              color: 'var(--cf-text-primary)',
            }}
          >
            <option value="">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Book grid */}
      {loading ? (
        <div className="py-20 text-center">
          <span className="text-lg" style={{ color: 'var(--cf-amber)' }}>
            ◌ Loading...
          </span>
        </div>
      ) : books.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-sm" style={{ color: 'var(--cf-text-disabled)' }}>
            No books found. Try adjusting your search.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {books.map((book) => (
            <Link
              key={book.id}
              href={`/books/${book.id}`}
              className="group block p-4 transition-all"
              style={{
                background: 'var(--cf-bg-tertiary)',
                border: '1px solid var(--cf-border)',
                borderRadius: 'var(--cf-radius-sm)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--cf-amber-dim)';
                e.currentTarget.style.boxShadow = 'var(--cf-glow-amber)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--cf-border)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {/* Cover placeholder */}
              <div
                className="mb-3 flex h-32 items-center justify-center text-3xl"
                style={{
                  background: 'var(--cf-bg-secondary)',
                  borderRadius: 'var(--cf-radius-sm)',
                  color: 'var(--cf-border)',
                }}
              >
                ▤
              </div>

              {/* Book info */}
              <h3
                className="mb-1 text-sm font-bold leading-tight"
                style={{ color: 'var(--cf-text-primary)' }}
              >
                {book.title}
              </h3>
              <p
                className="mb-2 text-xs"
                style={{ color: 'var(--cf-text-secondary)' }}
              >
                {book.author}
              </p>

              <div className="flex items-center justify-between">
                {book.genre && (
                  <span
                    className="px-2 py-0.5 text-xs uppercase"
                    style={{
                      background: 'var(--cf-bg-hover)',
                      color: 'var(--cf-text-secondary)',
                      borderRadius: 'var(--cf-radius-sm)',
                      fontSize: '0.65rem',
                    }}
                  >
                    {book.genre}
                  </span>
                )}
                <span
                  className="text-xs font-bold"
                  style={{
                    color:
                      book.availCopies > 0
                        ? 'var(--cf-green)'
                        : 'var(--cf-red)',
                  }}
                >
                  {book.availCopies}/{book.totalCopies}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      <Pagination
        page={meta.page}
        limit={meta.limit}
        total={meta.total}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
