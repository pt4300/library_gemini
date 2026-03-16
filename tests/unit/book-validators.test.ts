import { describe, it, expect } from 'vitest';
import {
  createBookSchema,
  updateBookSchema,
  bookQuerySchema,
} from '@/lib/validators/book';

describe('Book Validators', () => {
  describe('createBookSchema', () => {
    it('accepts valid book creation', () => {
      const result = createBookSchema.safeParse({
        isbn: '978-0-441-17271-9',
        title: 'Neuromancer',
        author: 'William Gibson',
        publisher: 'Ace Books',
        year: 1984,
        genre: 'Science Fiction',
        totalCopies: 3,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.totalCopies).toBe(3);
      }
    });

    it('requires isbn, title, and author', () => {
      const result = createBookSchema.safeParse({});
      expect(result.success).toBe(false);
    });

    it('rejects ISBN shorter than 10 chars', () => {
      const result = createBookSchema.safeParse({
        isbn: '123',
        title: 'Test',
        author: 'Author',
      });
      expect(result.success).toBe(false);
    });

    it('defaults totalCopies to 1', () => {
      const result = createBookSchema.safeParse({
        isbn: '978-0-441-17271-9',
        title: 'Test Book',
        author: 'Test Author',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.totalCopies).toBe(1);
      }
    });

    it('rejects year outside valid range', () => {
      const result = createBookSchema.safeParse({
        isbn: '978-0-441-17271-9',
        title: 'Test',
        author: 'Author',
        year: 3000,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('updateBookSchema', () => {
    it('accepts partial updates', () => {
      const result = updateBookSchema.safeParse({ title: 'Updated Title' });
      expect(result.success).toBe(true);
    });

    it('accepts empty object', () => {
      const result = updateBookSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });

  describe('bookQuerySchema', () => {
    it('accepts search query with defaults', () => {
      const result = bookQuerySchema.safeParse({ search: 'neuromancer' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(20);
      }
    });

    it('coerces string page/limit to numbers', () => {
      const result = bookQuerySchema.safeParse({
        page: '3',
        limit: '50',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(3);
        expect(result.data.limit).toBe(50);
      }
    });

    it('caps limit at 100', () => {
      const result = bookQuerySchema.safeParse({ limit: '200' });
      expect(result.success).toBe(false);
    });
  });
});
