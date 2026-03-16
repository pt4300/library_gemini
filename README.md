# University Library — Cassette Futurism

A university library web application with **User Management**, **Book Management**, and role-based access control, styled in a **cassette futurism** aesthetic.

Built with **Next.js 16**, **React 19**, **Prisma 7**, **PostgreSQL**, and **NextAuth.js v5**.

---

## Prerequisites

- **Node.js** ≥ 20
- **npm** ≥ 10
- **Docker** (for running PostgreSQL locally)

---

## 1. Clone & Install Dependencies

```bash
git clone <your-repo-url> library_gemini
cd library_gemini
npm install
```

---

## 2. Set Up PostgreSQL with Docker

### 2.1 Start a PostgreSQL Container

Run the following command to start a PostgreSQL 16 instance in Docker:

```bash
docker run -d \
  --name library-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=library_gemini \
  -p 5432:5432 \
  postgres:16-alpine
```

This will:
- Create a container named `library-postgres`
- Set up a database called `library_gemini`
- Expose PostgreSQL on `localhost:5432`
- Use `postgres` / `postgres` as the default credentials

### 2.2 Verify the Container is Running

```bash
docker ps
```

You should see `library-postgres` listed with status `Up`.

### 2.3 Useful Docker Commands

| Command | Description |
|---|---|
| `docker start library-postgres` | Start the container (if stopped) |
| `docker stop library-postgres` | Stop the container |
| `docker rm library-postgres` | Remove the container entirely |
| `docker logs library-postgres` | View container logs |
| `docker exec -it library-postgres psql -U postgres -d library_gemini` | Open a `psql` shell inside the container |

---

## 3. Configure Environment Variables

Create a `.env` file in the project root:

```bash
cp .env.example .env  # or create manually
```

Add the following variables to your `.env` file:

```env
# Database connection string
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/library_gemini"

# NextAuth.js
AUTH_SECRET="your-random-secret-here"
AUTH_URL="http://localhost:3999"
```

> **Tip:** Generate a secure `AUTH_SECRET` with:
> ```bash
> openssl rand -base64 32
> ```

---

## 4. Build the Database

### 4.1 Generate the Prisma Client

This generates the typed Prisma client into `src/generated/prisma/`:

```bash
npm run db:generate
```

### 4.2 Apply Database Migrations

Push the schema to the database. If you have existing migrations in `prisma/migrations/`, run:

```bash
npm run db:migrate
```

If this is a fresh setup without migrations, you can use `db:push` to sync the schema directly:

```bash
npm run db:push
```

> **Note:** `db:push` is ideal for prototyping. `db:migrate` creates versioned migration files and is the recommended approach for production workflows.

### 4.3 Verify the Schema

Open Prisma Studio to visually inspect your database tables:

```bash
npm run db:studio
```

This opens a web UI at `http://localhost:5555` where you can browse Users, Books, and BorrowRecords.

---

## 5. Seed the Database

Seed the database with test users, sample books, and borrow records:

```bash
npm run db:seed
```

On success, you'll see output like:

```
🌱 Seeding database...
✅ Users created
✅ 12 books created
✅ Borrow records created
🎉 Seeding complete!
```

### Seed Accounts

The following test accounts are created:

| Email | Password | Role | Permissions |
|---|---|---|---|
| `admin@library.edu` | `admin123` | **ADMIN** | Full system access — manage users, books, and all borrows |
| `librarian@library.edu` | `lib123` | **LIBRARIAN** | Manage books, process borrows/returns for any user |
| `student@library.edu` | `student123` | **MEMBER** | Browse catalog, borrow/return own books, view own profile |

### Seed Data Summary

- **3 users** — one per role (Admin, Librarian, Member)
- **12 books** — across Sci-Fi, Computer Science, Literature, and History genres
- **4 borrow records** — with mixed statuses: ACTIVE, RETURNED, and OVERDUE

> **Note:** Running `npm run db:seed` again will **clear all existing data** and re-seed from scratch.

---

## 6. Run the Development Server

```bash
npm run dev
```

The app will be available at **[http://localhost:3999](http://localhost:3999)**.

---

## 7. Available Scripts

| Script | Command | Description |
|---|---|---|
| **Dev server** | `npm run dev` | Start Next.js with Turbopack on port 3999 |
| **Build** | `npm run build` | Create production build |
| **Start** | `npm run start` | Start production server on port 3999 |
| **Lint** | `npm run lint` | Run ESLint with zero-warning policy |
| **Format** | `npm run format` | Format code with Prettier |
| **Type check** | `npm run typecheck` | Run TypeScript compiler checks |
| **Unit tests** | `npm run test` | Run Vitest tests |
| **E2E tests** | `npm run test:e2e` | Run Playwright tests (Chromium) |
| **DB generate** | `npm run db:generate` | Generate Prisma client |
| **DB migrate** | `npm run db:migrate` | Run Prisma migrations |
| **DB push** | `npm run db:push` | Push schema directly to DB |
| **DB seed** | `npm run db:seed` | Seed database with test data |
| **DB studio** | `npm run db:studio` | Open Prisma Studio GUI |

---

## Quick Start (TL;DR)

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL in Docker
docker run -d \
  --name library-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=library_gemini \
  -p 5432:5432 \
  postgres:16-alpine

# 3. Create .env file
cat <<EOF > .env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/library_gemini"
AUTH_SECRET="$(openssl rand -base64 32)"
AUTH_URL="http://localhost:3999"
EOF

# 4. Set up database
npm run db:generate
npm run db:push
npm run db:seed

# 5. Run the app
npm run dev
```

Then open [http://localhost:3999](http://localhost:3999) and log in with `admin@library.edu` / `admin123`.
