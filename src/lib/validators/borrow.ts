import { z } from 'zod';

export const borrowBookSchema = z.object({
  bookId: z.string().min(1, 'Book ID is required'),
  userId: z.string().min(1, 'User ID is required').optional(),
  durationDays: z.number().int().min(1).max(90).default(14),
});

export const returnBookSchema = z.object({
  borrowId: z.string().min(1, 'Borrow record ID is required'),
});

export const borrowQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'RETURNED', 'OVERDUE']).optional(),
  userId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type BorrowBookInput = z.infer<typeof borrowBookSchema>;
export type ReturnBookInput = z.infer<typeof returnBookSchema>;
export type BorrowQuery = z.infer<typeof borrowQuerySchema>;
