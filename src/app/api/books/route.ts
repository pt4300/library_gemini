import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { createBookSchema, bookQuerySchema } from '@/lib/validators/book';

// GET /api/books — List books with search, filter, pagination
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const parsed = bookQuerySchema.safeParse({
      search: url.searchParams.get('search') || undefined,
      genre: url.searchParams.get('genre') || undefined,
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

    const { search, genre, page, limit } = parsed.data;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
        { isbn: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (genre) {
      where.genre = { equals: genre, mode: 'insensitive' };
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.book.count({ where }),
    ]);

    return NextResponse.json({
      data: books,
      meta: { page, limit, total },
    });
  } catch (error) {
    console.error('[GET /api/books]', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } },
      { status: 500 }
    );
  }
}

// POST /api/books — Create a new book (admin/librarian only)
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user || !['ADMIN', 'LIBRARIAN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Staff access required' } },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createBookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input',
            details: parsed.error.issues,
          },
        },
        { status: 400 }
      );
    }

    const existingBook = await prisma.book.findUnique({
      where: { isbn: parsed.data.isbn },
    });
    if (existingBook) {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'A book with this ISBN already exists' } },
        { status: 409 }
      );
    }

    const book = await prisma.book.create({
      data: {
        ...parsed.data,
        availCopies: parsed.data.totalCopies,
      },
    });

    return NextResponse.json({ data: book }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/books]', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } },
      { status: 500 }
    );
  }
}
