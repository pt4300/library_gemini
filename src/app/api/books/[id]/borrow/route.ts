import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { getDueDate } from '@/lib/utils';

type Params = { params: Promise<{ id: string }> };

// POST /api/books/[id]/borrow — Borrow a book
export async function POST(req: Request, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { id: bookId } = await params;

    // Parse optional body for duration and userId (staff can borrow for others)
    let userId = session.user.id;
    let durationDays = 14;

    try {
      const body = await req.json();
      if (body.durationDays) durationDays = Math.min(90, Math.max(1, Number(body.durationDays)));
      if (body.userId && ['ADMIN', 'LIBRARIAN'].includes(session.user.role)) {
        userId = body.userId;
      }
    } catch {
      // No body is fine, use defaults
    }

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Book not found' } },
        { status: 404 }
      );
    }

    if (book.availCopies <= 0) {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'No copies available for borrowing' } },
        { status: 409 }
      );
    }

    // Check if user already has an active borrow for this book
    const existingBorrow = await prisma.borrowRecord.findFirst({
      where: { userId, bookId, status: 'ACTIVE' },
    });
    if (existingBorrow) {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'You already have an active borrow for this book' } },
        { status: 409 }
      );
    }

    // Create borrow record and decrement available copies atomically
    const [borrowRecord] = await prisma.$transaction([
      prisma.borrowRecord.create({
        data: {
          userId,
          bookId,
          dueAt: getDueDate(durationDays),
        },
        include: {
          book: { select: { title: true, isbn: true } },
          user: { select: { name: true, email: true } },
        },
      }),
      prisma.book.update({
        where: { id: bookId },
        data: { availCopies: { decrement: 1 } },
      }),
    ]);

    return NextResponse.json({ data: borrowRecord }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/books/[id]/borrow]', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } },
      { status: 500 }
    );
  }
}

// DELETE /api/books/[id]/borrow — Return a book
export async function DELETE(req: Request, { params }: Params) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { id: bookId } = await params;

    // Find the active borrow – for members, only their own; for staff, try body.borrowId first
    let borrowRecord;

    try {
      const body = await req.json();
      if (body.borrowId && ['ADMIN', 'LIBRARIAN'].includes(session.user.role)) {
        borrowRecord = await prisma.borrowRecord.findUnique({
          where: { id: body.borrowId },
        });
      }
    } catch {
      // No body
    }

    if (!borrowRecord) {
      borrowRecord = await prisma.borrowRecord.findFirst({
        where: { bookId, userId: session.user.id, status: 'ACTIVE' },
      });
    }

    if (!borrowRecord || borrowRecord.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'No active borrow found for this book' } },
        { status: 404 }
      );
    }

    // Update borrow record and increment available copies atomically
    const [updatedRecord] = await prisma.$transaction([
      prisma.borrowRecord.update({
        where: { id: borrowRecord.id },
        data: { status: 'RETURNED', returnedAt: new Date() },
        include: {
          book: { select: { title: true } },
        },
      }),
      prisma.book.update({
        where: { id: bookId },
        data: { availCopies: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ data: updatedRecord });
  } catch (error) {
    console.error('[DELETE /api/books/[id]/borrow]', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } },
      { status: 500 }
    );
  }
}
