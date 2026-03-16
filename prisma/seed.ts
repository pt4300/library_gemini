import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.borrowRecord.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const adminHash = await bcrypt.hash('admin123', 12);
  const libHash = await bcrypt.hash('lib123', 12);
  const studentHash = await bcrypt.hash('student123', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@library.edu',
      name: 'System Administrator',
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  });

  const librarian = await prisma.user.create({
    data: {
      email: 'librarian@library.edu',
      name: 'Jane Librarian',
      passwordHash: libHash,
      role: 'LIBRARIAN',
    },
  });

  const student = await prisma.user.create({
    data: {
      email: 'student@library.edu',
      name: 'Alex Student',
      passwordHash: studentHash,
      role: 'MEMBER',
    },
  });

  console.log('✅ Users created');

  // Create books
  const books = await Promise.all([
    prisma.book.create({
      data: {
        isbn: '978-0-441-17271-9',
        title: 'Neuromancer',
        author: 'William Gibson',
        publisher: 'Ace Books',
        year: 1984,
        genre: 'Science Fiction',
        description:
          'A washed-up computer hacker is hired for one last job, which brings him up against a powerful artificial intelligence.',
        totalCopies: 3,
        availCopies: 3,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-14-028329-7',
        title: '1984',
        author: 'George Orwell',
        publisher: 'Penguin Books',
        year: 1949,
        genre: 'Dystopian Fiction',
        description:
          'A masterpiece of rebellion and entrapment, where war is peace, freedom is slavery, and Big Brother is watching.',
        totalCopies: 5,
        availCopies: 5,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-201-63361-0',
        title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
        author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
        publisher: 'Addison-Wesley',
        year: 1994,
        genre: 'Computer Science',
        description:
          'The definitive guide to software design patterns — widely regarded as a foundational text in software engineering.',
        totalCopies: 2,
        availCopies: 2,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-596-51774-8',
        title: 'JavaScript: The Good Parts',
        author: 'Douglas Crockford',
        publisher: "O'Reilly Media",
        year: 2008,
        genre: 'Computer Science',
        description:
          'A deep dive into the beautiful features of JavaScript, extracting a reliable subset for building robust applications.',
        totalCopies: 4,
        availCopies: 4,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-06-112008-4',
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        publisher: 'HarperCollins',
        year: 1960,
        genre: 'Literature',
        description:
          'A gripping, heart-wrenching tale of racial injustice in the Deep South, seen through the eyes of a young girl.',
        totalCopies: 3,
        availCopies: 3,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-553-21311-7',
        title: 'Do Androids Dream of Electric Sheep?',
        author: 'Philip K. Dick',
        publisher: 'Ballantine Books',
        year: 1968,
        genre: 'Science Fiction',
        description:
          'In a post-apocalyptic near future, a bounty hunter must track down and "retire" six androids who have escaped to Earth.',
        totalCopies: 2,
        availCopies: 2,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-13-468599-1',
        title: 'The Pragmatic Programmer',
        author: 'David Thomas, Andrew Hunt',
        publisher: 'Addison-Wesley',
        year: 2019,
        genre: 'Computer Science',
        description:
          'Your journey to mastery. Examines the core process of software development and offers practical advice.',
        totalCopies: 3,
        availCopies: 3,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-14-044913-6',
        title: 'Crime and Punishment',
        author: 'Fyodor Dostoevsky',
        publisher: 'Penguin Classics',
        year: 1866,
        genre: 'Literature',
        description:
          'A murder mystery, a psychological thriller, a philosophical treatise — one of the greatest novels in world literature.',
        totalCopies: 2,
        availCopies: 2,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-316-76948-0',
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        publisher: 'Little, Brown and Company',
        year: 1951,
        genre: 'Literature',
        description: 'The voice of adolescent rebellion and angst — one of the most translated and taught novels.',
        totalCopies: 4,
        availCopies: 4,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-06-093546-7',
        title: 'To the Lighthouse',
        author: 'Virginia Woolf',
        publisher: 'Harcourt',
        year: 1927,
        genre: 'Literature',
        description:
          'A landmark novel that revolutionized the form of fiction, exploring the nature of time, memory, and consciousness.',
        totalCopies: 2,
        availCopies: 2,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-262-03384-8',
        title: 'Introduction to Algorithms',
        author: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein',
        publisher: 'MIT Press',
        year: 2009,
        genre: 'Computer Science',
        description:
          'The comprehensive introduction to the field of algorithms — a must-read for any computer science student.',
        totalCopies: 3,
        availCopies: 3,
      },
    }),
    prisma.book.create({
      data: {
        isbn: '978-0-7432-7356-5',
        title: '1776',
        author: 'David McCullough',
        publisher: 'Simon & Schuster',
        year: 2005,
        genre: 'History',
        description:
          'The riveting story of the year that saw the birth of the United States of America.',
        totalCopies: 2,
        availCopies: 2,
      },
    }),
  ]);

  console.log(`✅ ${books.length} books created`);

  // Create borrow records
  const now = new Date();
  const twoWeeksFromNow = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const threeWeeksAgo = new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

  // Active borrow
  await prisma.borrowRecord.create({
    data: {
      userId: student.id,
      bookId: books[0].id,
      status: 'ACTIVE',
      borrowedAt: oneWeekAgo,
      dueAt: twoWeeksFromNow,
    },
  });
  await prisma.book.update({
    where: { id: books[0].id },
    data: { availCopies: { decrement: 1 } },
  });

  // Returned borrow
  await prisma.borrowRecord.create({
    data: {
      userId: student.id,
      bookId: books[4].id,
      status: 'RETURNED',
      borrowedAt: threeWeeksAgo,
      dueAt: oneWeekAgo,
      returnedAt: twoDaysAgo,
    },
  });

  // Overdue borrow
  await prisma.borrowRecord.create({
    data: {
      userId: librarian.id,
      bookId: books[2].id,
      status: 'OVERDUE',
      borrowedAt: threeWeeksAgo,
      dueAt: oneWeekAgo,
    },
  });
  await prisma.book.update({
    where: { id: books[2].id },
    data: { availCopies: { decrement: 1 } },
  });

  // Another active borrow
  await prisma.borrowRecord.create({
    data: {
      userId: admin.id,
      bookId: books[6].id,
      status: 'ACTIVE',
      borrowedAt: twoDaysAgo,
      dueAt: twoWeeksFromNow,
    },
  });
  await prisma.book.update({
    where: { id: books[6].id },
    data: { availCopies: { decrement: 1 } },
  });

  console.log('✅ Borrow records created');
  console.log('🎉 Seeding complete!');
  console.log('\nTest accounts:');
  console.log('  admin@library.edu / admin123 (ADMIN)');
  console.log('  librarian@library.edu / lib123 (LIBRARIAN)');
  console.log('  student@library.edu / student123 (MEMBER)');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
