import { describe, it, expect } from 'vitest';
import {
  loginSchema,
  registerSchema,
  createUserSchema,
  updateUserSchema,
} from '@/lib/validators/user';

describe('User Validators', () => {
  describe('loginSchema', () => {
    it('accepts valid login credentials', () => {
      const result = loginSchema.safeParse({
        email: 'admin@library.edu',
        password: 'admin123',
      });
      expect(result.success).toBe(true);
    });

    it('rejects invalid email', () => {
      const result = loginSchema.safeParse({
        email: 'not-an-email',
        password: 'admin123',
      });
      expect(result.success).toBe(false);
    });

    it('rejects empty password', () => {
      const result = loginSchema.safeParse({
        email: 'admin@library.edu',
        password: '',
      });
      expect(result.success).toBe(false);
    });

    it('rejects missing fields', () => {
      const result = loginSchema.safeParse({});
      expect(result.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    it('accepts valid registration', () => {
      const result = registerSchema.safeParse({
        name: 'Test User',
        email: 'test@library.edu',
        password: 'password123',
      });
      expect(result.success).toBe(true);
    });

    it('rejects name shorter than 2 chars', () => {
      const result = registerSchema.safeParse({
        name: 'T',
        email: 'test@library.edu',
        password: 'password123',
      });
      expect(result.success).toBe(false);
    });

    it('rejects password shorter than 6 chars', () => {
      const result = registerSchema.safeParse({
        name: 'Test User',
        email: 'test@library.edu',
        password: '12345',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('createUserSchema', () => {
    it('accepts valid user creation with role', () => {
      const result = createUserSchema.safeParse({
        name: 'New Admin',
        email: 'admin2@library.edu',
        password: 'securepass',
        role: 'ADMIN',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.role).toBe('ADMIN');
      }
    });

    it('defaults role to MEMBER', () => {
      const result = createUserSchema.safeParse({
        name: 'New Member',
        email: 'member@library.edu',
        password: 'securepass',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.role).toBe('MEMBER');
      }
    });

    it('rejects invalid role', () => {
      const result = createUserSchema.safeParse({
        name: 'User',
        email: 'user@library.edu',
        password: 'securepass',
        role: 'SUPERADMIN',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('updateUserSchema', () => {
    it('accepts partial updates', () => {
      const result = updateUserSchema.safeParse({ name: 'Updated Name' });
      expect(result.success).toBe(true);
    });

    it('accepts empty object (no updates)', () => {
      const result = updateUserSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('rejects invalid email format', () => {
      const result = updateUserSchema.safeParse({ email: 'bad-email' });
      expect(result.success).toBe(false);
    });
  });
});
