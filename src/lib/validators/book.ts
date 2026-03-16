import { z } from 'zod';

export const createBookSchema = z.object({
  isbn: z.string().min(10, 'ISBN must be at least 10 characters').max(17),
  title: z.string().min(1, 'Title is required').max(300),
  author: z.string().min(1, 'Author is required').max(200),
  publisher: z.string().max(200).optional(),
  year: z.number().int().min(1000).max(2100).optional(),
  genre: z.string().max(100).optional(),
  description: z.string().max(2000).optional(),
  totalCopies: z.number().int().min(1).default(1),
  coverUrl: z.string().url().optional(),
});

export const updateBookSchema = z.object({
  isbn: z.string().min(10).max(17).optional(),
  title: z.string().min(1).max(300).optional(),
  author: z.string().min(1).max(200).optional(),
  publisher: z.string().max(200).optional(),
  year: z.number().int().min(1000).max(2100).optional(),
  genre: z.string().max(100).optional(),
  description: z.string().max(2000).optional(),
  totalCopies: z.number().int().min(1).optional(),
  coverUrl: z.string().url().optional(),
});

export const bookQuerySchema = z.object({
  search: z.string().optional(),
  genre: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
export type BookQuery = z.infer<typeof bookQuerySchema>;
