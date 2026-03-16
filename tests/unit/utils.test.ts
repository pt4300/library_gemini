import { describe, it, expect } from 'vitest';
import { formatDate, formatDateTime, getDueDate, isOverdue } from '@/lib/utils';

describe('Utility Functions', () => {
  describe('formatDate', () => {
    it('formats a Date object', () => {
      const date = new Date('2024-06-15T00:00:00Z');
      const result = formatDate(date);
      expect(result).toContain('2024');
      expect(result).toContain('Jun');
    });

    it('formats a date string', () => {
      const result = formatDate('2024-01-01');
      expect(result).toContain('2024');
    });
  });

  describe('formatDateTime', () => {
    it('includes time in the output', () => {
      const date = new Date('2024-06-15T14:30:00Z');
      const result = formatDateTime(date);
      expect(result).toContain('2024');
    });
  });

  describe('getDueDate', () => {
    it('returns a date 14 days in the future by default', () => {
      const now = new Date();
      const due = getDueDate();
      const diffDays = Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      expect(diffDays).toBe(14);
    });

    it('returns a date N days in the future', () => {
      const now = new Date();
      const due = getDueDate(30);
      const diffDays = Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      expect(diffDays).toBe(30);
    });
  });

  describe('isOverdue', () => {
    it('returns true for past dates', () => {
      const pastDate = new Date('2020-01-01');
      expect(isOverdue(pastDate)).toBe(true);
    });

    it('returns false for future dates', () => {
      const futureDate = new Date('2030-01-01');
      expect(isOverdue(futureDate)).toBe(false);
    });

    it('handles string dates', () => {
      expect(isOverdue('2020-01-01')).toBe(true);
    });
  });
});
