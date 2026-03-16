import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { updateBookSchema } from '@/lib/validators/book';

type Params = { params: Promise<{ id: string }> };

// GET /api/books/[id] — Get a single book
export async function GET(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const book = await prisma.book.findUnique({
      where: { id },
      include: {
        borrows: {
          select: {
            id: true,
            status: true,
            borrowedAt: true,
            dueAt: true,
            returnedAt: true,
            user: { select: { id: true, name: true, email: true } },
          },
          orderBy: { borrowedAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!book) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Book not found' } },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: book });
  } catch (error) {
    console.error('[GET /api/books/[id]]', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } },
      { status: 500 }
    );
  }
}

// PATCH /api/books/[id] — Update a book
export async function PATCH(req: Request, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user || !['ADMIN', 'LIBRARIAN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Staff access required' } },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = updateBookSchema.safeParse(body);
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

    const existing = await prisma.book.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Book not found' } },
        { status: 404 }
      );
    }

    // If totalCopies changes, adjust availCopies accordingly
    const updateData = { ...parsed.data } as Record<string, unknown>;
    if (parsed.data.totalCopies !== undefined) {
      const borrowedCopies = existing.totalCopies - existing.availCopies;
      const newAvail = Math.max(0, parsed.data.totalCopies - borrowedCopies);
      updateData.availCopies = newAvail;
    }

    const book = await prisma.book.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ data: book });
  } catch (error) {
    console.error('[PATCH /api/books/[id]]', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } },
      { status: 500 }
    );
  }
}

// DELETE /api/books/[id] — Delete a book
export async function DELETE(req: Request, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user || !['ADMIN', 'LIBRARIAN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Staff access required' } },
        { status: 403 }
      );
    }

    const { id } = await params;
    const existing = await prisma.book.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Book not found' } },
        { status: 404 }
      );
    }

    // Check for active borrows
    const activeBorrows = await prisma.borrowRecord.count({
      where: { bookId: id, status: 'ACTIVE' },
    });
    if (activeBorrows > 0) {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'Cannot delete a book with active borrows' } },
        { status: 409 }
      );
    }

    await prisma.book.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('[DELETE /api/books/[id]]', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } },
      { status: 500 }
    );
  }
}
