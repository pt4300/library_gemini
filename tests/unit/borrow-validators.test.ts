import { describe, it, expect } from 'vitest';
import {
  borrowBookSchema,
  borrowQuerySchema,
} from '@/lib/validators/borrow';

describe('Borrow Validators', () => {
  describe('borrowBookSchema', () => {
    it('accepts valid borrow request', () => {
      const result = borrowBookSchema.safeParse({
        bookId: 'clx1234567',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.durationDays).toBe(14);
      }
    });

    it('requires bookId', () => {
      const result = borrowBookSchema.safeParse({});
      expect(result.success).toBe(false);
    });

    it('defaults durationDays to 14', () => {
      const result = borrowBookSchema.safeParse({
        bookId: 'clx1234567',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.durationDays).toBe(14);
      }
    });

    it('caps durationDays at 90', () => {
      const result = borrowBookSchema.safeParse({
        bookId: 'clx1234567',
        durationDays: 100,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('borrowQuerySchema', () => {
    it('accepts valid status filter', () => {
      const result = borrowQuerySchema.safeParse({ status: 'ACTIVE' });
      expect(result.success).toBe(true);
    });

    it('rejects invalid status', () => {
      const result = borrowQuerySchema.safeParse({ status: 'UNKNOWN' });
      expect(result.success).toBe(false);
    });

    it('provides defaults for pagination', () => {
      const result = borrowQuerySchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(20);
      }
    });
  });
});
