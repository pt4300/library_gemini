import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { borrowQuerySchema } from '@/lib/validators/borrow';

// GET /api/borrows — List borrows (own for member, all for staff)
export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const url = new URL(req.url);
    const parsed = borrowQuerySchema.safeParse({
      status: url.searchParams.get('status') || undefined,
      userId: url.searchParams.get('userId') || undefined,
      page: url.searchParams.get('page') || '1',
      limit: url.searchParams.get('limit') || '20',
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid query parameters',
            details: parsed.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const { status, userId, page, limit } = parsed.data;
    const skip = (page - 1) * limit;
    const isStaff = ['ADMIN', 'LIBRARIAN'].includes(session.user.role);

    const where: Record<string, unknown> = {};

    // Members can only see their own borrows
    if (!isStaff) {
      where.userId = session.user.id;
    } else if (userId) {
      where.userId = userId;
    }

    if (status) {
      where.status = status;
    }

    const [borrows, total] = await Promise.all([
      prisma.borrowRecord.findMany({
        where,
        include: {
          book: {
            select: { id: true, title: true, author: true, isbn: true, coverUrl: true },
          },
          user: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { borrowedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.borrowRecord.count({ where }),
    ]);

    return NextResponse.json({
      data: borrows,
      meta: { page, limit, total },
    });
  } catch (error) {
    console.error('[GET /api/borrows]', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } },
      { status: 500 }
    );
  }
}
