# University Library — Project Design Document

> **Owner**: Agent 1 (Software Architect)
> **Last updated**: 2026-03-16
> **Status**: Initial draft

---

## 1. Overview

A university library web application providing **User Management** and **Book Management** with role-based access control. Visual identity follows **cassette futurism** — CRT scan-lines, amber/green phosphor palettes, monospace typography, chunky geometric UI — rendered with modern performance and accessibility.

---

## 2. Technical Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15+ (App Router, TypeScript) |
| UI | React 19, Tailwind CSS 4, shadcn/ui primitives |
| Database | PostgreSQL 16 |
| ORM | Prisma 6 |
| Auth | NextAuth.js v5 (Auth.js) — Credentials provider |
| Validation | Zod |
| Unit/Integration | Vitest + React Testing Library |
| E2E | Playwright |
| Lint/Format | ESLint 9 + Prettier |
| CI | lint → typecheck → unit test → E2E smoke |

---

## 3. Architecture

### 3.1 Directory Layout

```
library_gemini/
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # Route group: login, register
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/        # Route group: authenticated pages
│   │   │   ├── layout.tsx      # Sidebar + topbar shell
│   │   │   ├── page.tsx        # Dashboard home
│   │   │   ├── books/
│   │   │   │   ├── page.tsx        # Catalog (search/filter/paginate)
│   │   │   │   └── [id]/page.tsx   # Book detail
│   │   │   ├── users/
│   │   │   │   └── page.tsx        # Admin: user management
│   │   │   ├── borrows/
│   │   │   │   └── page.tsx        # Borrow history / active borrows
│   │   │   └── profile/
│   │   │       └── page.tsx        # User profile
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── users/
│   │   │   │   ├── route.ts        # GET (list), POST (create)
│   │   │   │   └── [id]/route.ts   # GET, PATCH, DELETE
│   │   │   ├── books/
│   │   │   │   ├── route.ts        # GET (list+search), POST (create)
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts    # GET, PATCH, DELETE
│   │   │   │       └── borrow/route.ts  # POST (borrow), DELETE (return)
│   │   │   └── borrows/
│   │   │       └── route.ts        # GET (list borrows for current user / all for admin)
│   │   ├── layout.tsx          # Root layout (providers, fonts, global CSS)
│   │   └── globals.css         # Design tokens + Tailwind directives
│   ├── components/
│   │   ├── ui/                 # shadcn/ui primitives (button, card, input, etc.)
│   │   ├── layout/             # Sidebar, Topbar, Footer
│   │   ├── books/              # BookCard, BookTable, BookForm
│   │   ├── users/              # UserTable, UserForm
│   │   └── shared/             # SearchBar, Pagination, Badge, StatusIndicator
│   ├── lib/
│   │   ├── prisma.ts           # Singleton Prisma client
│   │   ├── auth.ts             # NextAuth config
│   │   ├── auth-options.ts     # Auth options (providers, callbacks)
│   │   ├── validators/         # Zod schemas (user, book, borrow)
│   │   └── utils.ts            # Shared helpers (cn, formatDate, etc.)
│   ├── hooks/                  # Custom React hooks
│   ├── types/                  # Shared TypeScript types + next-auth.d.ts
│   └── middleware.ts           # Auth + RBAC route protection
├── tests/
│   ├── unit/                   # Vitest unit tests
│   ├── integration/            # Vitest integration tests
│   └── e2e/                    # Playwright specs
├── public/
│   └── fonts/                  # Self-hosted monospace fonts
├── .env.example
├── tailwind.config.ts
├── next.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── tsconfig.json
├── .eslintrc.cjs
├── .prettierrc
└── project_design.md           # This file
```

### 3.2 Module Boundaries

| Module | Responsibility | Public Surface |
|---|---|---|
| `prisma/` | Schema, migrations, seed data | Prisma client via `lib/prisma.ts` |
| `app/api/` | REST route handlers | JSON responses, HTTP status codes |
| `app/(auth)/` | Login and registration UI | Pages only |
| `app/(dashboard)/` | Authenticated UI pages | Pages only |
| `components/ui/` | Design-system primitives | Exported React components |
| `components/layout/` | Page chrome (sidebar, topbar) | Exported React components |
| `components/{books,users,shared}/` | Feature components | Exported React components |
| `lib/` | Shared utilities, auth config, validators | Named exports |
| `middleware.ts` | Route-level auth & RBAC gating | Next.js middleware |

### 3.3 Data Flow

```
Client → middleware.ts (auth gate)
       → app/(dashboard)/page.tsx (RSC, fetches data via server action or API)
       → API route handler → Zod validation → Prisma → PostgreSQL
       → JSON response → Client-side state
```

---

## 4. Database Schema

### 4.1 Entity-Relationship

```
User (1) ──< BorrowRecord >── (1) Book
```

### 4.2 Prisma Models

```prisma
enum Role {
  ADMIN
  LIBRARIAN
  MEMBER
}

enum BorrowStatus {
  ACTIVE
  RETURNED
  OVERDUE
}

model User {
  id            String         @id @default(cuid())
  email         String         @unique
  passwordHash  String
  name          String
  role          Role           @default(MEMBER)
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  borrows       BorrowRecord[]
}

model Book {
  id            String         @id @default(cuid())
  isbn          String         @unique
  title         String
  author        String
  publisher     String?
  year          Int?
  genre         String?
  description   String?
  totalCopies   Int            @default(1)
  availCopies   Int            @default(1)
  coverUrl      String?
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt
  borrows       BorrowRecord[]

  @@index([title])
  @@index([author])
}

model BorrowRecord {
  id         String       @id @default(cuid())
  userId     String
  bookId     String
  status     BorrowStatus @default(ACTIVE)
  borrowedAt DateTime     @default(now())
  dueAt      DateTime
  returnedAt DateTime?
  user       User         @relation(fields: [userId], references: [id])
  book       Book         @relation(fields: [bookId], references: [id])

  @@index([userId])
  @@index([bookId])
}
```

---

## 5. RBAC Model

### 5.1 Roles

| Role | Description |
|---|---|
| ADMIN | Full system access. Manage users, books, all borrows. |
| LIBRARIAN | Manage books, process borrows/returns for any user. |
| MEMBER | Browse catalog, borrow/return own books, view own profile. |

### 5.2 Permission Matrix

| Action | ADMIN | LIBRARIAN | MEMBER |
|---|---|---|---|
| View dashboard | ✅ | ✅ | ✅ |
| Search/browse books | ✅ | ✅ | ✅ |
| View book details | ✅ | ✅ | ✅ |
| Create/edit/delete book | ✅ | ✅ | ❌ |
| Borrow book (self) | ✅ | ✅ | ✅ |
| Return book (self) | ✅ | ✅ | ✅ |
| Manage borrows (all) | ✅ | ✅ | ❌ |
| View own profile | ✅ | ✅ | ✅ |
| Edit own profile | ✅ | ✅ | ✅ |
| View all users | ✅ | ❌ | ❌ |
| Create/edit/delete users | ✅ | ❌ | ❌ |

### 5.3 Middleware Enforcement

```typescript
// middleware.ts pseudo-logic
const publicRoutes = ["/login", "/register"];
const adminRoutes  = ["/users", "/api/users"];
const staffRoutes  = ["/api/books POST|PATCH|DELETE"];

// 1. Allow public routes without auth
// 2. Redirect unauthenticated users to /login
// 3. Check role for admin/staff routes → 403 if insufficient
```

---

## 6. API Conventions

### 6.1 Endpoint Pattern

```
GET    /api/{resource}         → list (paginated, filterable)
POST   /api/{resource}         → create
GET    /api/{resource}/[id]    → read one
PATCH  /api/{resource}/[id]    → partial update
DELETE /api/{resource}/[id]    → delete
```

### 6.2 Response Envelope

```json
// Success
{ "data": <T>, "meta": { "page": 1, "limit": 20, "total": 142 } }

// Error
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }
```

### 6.3 Status Codes

| Code | Usage |
|---|---|
| 200 | Success (GET, PATCH) |
| 201 | Created (POST) |
| 204 | No content (DELETE) |
| 400 | Validation error |
| 401 | Not authenticated |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict (duplicate ISBN, book unavailable) |
| 500 | Internal server error |

### 6.4 Validation

Every route handler must:
1. Parse the request body with the appropriate Zod schema
2. Return 400 with structured errors on failure
3. Use type-safe parsed output for all downstream logic

---

## 7. Design System — Cassette Futurism

### 7.1 Philosophy

Inspired by 1970s–1980s retrofuturism: CRT monitors, early computer terminals, space-age consoles. Modern in performance, retro in aesthetics. Key attributes: **monospace type**, **phosphor glow**, **scan-line textures**, **chunky borders**, **geometric layouts**.

### 7.2 Color Palette

```css
:root {
  /* Base */
  --cf-bg-primary:      #0a0a0f;      /* Near-black, deep space */
  --cf-bg-secondary:    #12121a;      /* Slightly lighter panel */
  --cf-bg-tertiary:     #1a1a28;      /* Card / elevated surface */
  --cf-bg-hover:        #222236;      /* Hover state */

  /* Phosphor Accents */
  --cf-amber:           #f5a623;      /* Primary accent — amber phosphor */
  --cf-amber-dim:       #c47d15;      /* Amber muted */
  --cf-amber-glow:      rgba(245, 166, 35, 0.15); /* Glow effect */
  --cf-green:           #39ff14;      /* Secondary accent — green phosphor */
  --cf-green-dim:       #2ecc0f;      /* Green muted */
  --cf-green-glow:      rgba(57, 255, 20, 0.12);  /* Glow effect */
  --cf-cyan:            #00e5ff;      /* Tertiary — info / links */
  --cf-red:             #ff3d3d;      /* Destructive / error */
  --cf-red-glow:        rgba(255, 61, 61, 0.15);

  /* Text */
  --cf-text-primary:    #e0dcd0;      /* Warm off-white */
  --cf-text-secondary:  #8a8578;      /* Muted, label text */
  --cf-text-disabled:   #4a4740;      /* Disabled */

  /* Borders */
  --cf-border:          #2a2a3a;      /* Default border */
  --cf-border-focus:    #f5a623;      /* Focus ring color */
}
```

### 7.3 Typography

| Token | Value |
|---|---|
| `--cf-font-mono` | `'IBM Plex Mono', 'Courier New', monospace` |
| `--cf-font-display` | `'Orbitron', 'IBM Plex Mono', monospace` |
| `--cf-text-xs` | `0.75rem / 1rem` |
| `--cf-text-sm` | `0.875rem / 1.25rem` |
| `--cf-text-base` | `1rem / 1.5rem` |
| `--cf-text-lg` | `1.125rem / 1.75rem` |
| `--cf-text-xl` | `1.25rem / 1.75rem` |
| `--cf-text-2xl` | `1.5rem / 2rem` |
| `--cf-text-3xl` | `2rem / 2.5rem` |

**Rules**:
- Body text: `--cf-font-mono` at `--cf-text-base`
- Headings: `--cf-font-display` (Orbitron), uppercase, letter-spacing `0.05em`
- All components use these tokens — no ad-hoc font declarations

### 7.4 Spacing & Layout

```css
:root {
  --cf-space-1: 0.25rem;   /* 4px */
  --cf-space-2: 0.5rem;    /* 8px */
  --cf-space-3: 0.75rem;   /* 12px */
  --cf-space-4: 1rem;      /* 16px */
  --cf-space-6: 1.5rem;    /* 24px */
  --cf-space-8: 2rem;      /* 32px */
  --cf-space-12: 3rem;     /* 48px */

  --cf-radius-sm: 2px;     /* Minimal rounding — cassette-era feel */
  --cf-radius-md: 4px;
  --cf-radius-lg: 6px;
}
```

### 7.5 Effects & Motion

| Token | Value | Usage |
|---|---|---|
| `--cf-glow-amber` | `0 0 12px var(--cf-amber-glow)` | Button hover, active nav |
| `--cf-glow-green` | `0 0 12px var(--cf-green-glow)` | Success states |
| `--cf-glow-red` | `0 0 12px var(--cf-red-glow)` | Error states |
| `--cf-scanline` | Repeating-gradient overlay (2px lines) | Background texture |
| `--cf-transition` | `150ms ease-in-out` | Default transition |
| `--cf-transition-slow` | `300ms ease-in-out` | Page transitions |

**Animation rules**:
- Use `prefers-reduced-motion` to disable animationsfor accessibility
- Scan-line overlays via CSS `::after` pseudo-elements, `pointer-events: none`
- CRT flicker effect (subtle `opacity` animation) on page load only

### 7.6 Component Design Rules

1. **Buttons**: Chunky borders (2px solid), uppercase text, amber glow on hover. Variants: `primary` (amber), `secondary` (ghost + border), `destructive` (red).
2. **Cards**: `--cf-bg-tertiary` background, 1px border, subtle scan-line overlay. No rounded corners beyond `--cf-radius-sm`.
3. **Forms**: Dark inputs with amber focus ring, monospace placeholder text. Labels always uppercase and small.
4. **Tables**: Alternating row opacity, amber header underline. Compact row height.
5. **Badges/Status**: Pill-shaped with glow effect matching color. ACTIVE=green, OVERDUE=red, RETURNED=amber-dim.
6. **Navigation**: Vertical sidebar with icon + label. Active item has amber left border + glow. Topbar with system status indicators (retro LCD style).

### 7.7 Design Consistency Enforcement

- **All** color values in components must reference CSS variables — never raw hex.
- **All** spacing must use `--cf-space-*` tokens.
- **All** font sizing must use `--cf-text-*` tokens.
- Shadow / glow must use `--cf-glow-*` tokens.
- No inline styles except for dynamic values (e.g., progress bars).
- shadcn/ui components are restyled via the design tokens in `globals.css` — do not override individual component files with raw hex.

---

## 8. Coding Patterns

### 8.1 Server Components vs Client Components

- **Default to Server Components** (RSC). Fetch data on the server.
- Use `"use client"` only when: user interaction (forms, modals), browser APIs, React hooks (`useState`, `useEffect`), or client-side libraries.
- Extract interactive parts into small client components; keep parent RSC.

### 8.2 Error Handling

```typescript
// API routes — structured try/catch
export async function GET(req: Request) {
  try {
    // ... logic
    return NextResponse.json({ data: result });
  } catch (error) {
    console.error("[GET /api/resource]", error);
    return NextResponse.json(
      { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } },
      { status: 500 }
    );
  }
}
```

### 8.3 Type Safety

- Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- Zod `.parse()` at API boundaries — output type flows to business logic
- Prisma-generated types for DB operations
- `next-auth.d.ts` module augmentation to include `role` in session

### 8.4 Import Conventions

- Use `@/` path alias mapping to `src/`
- Group imports: 1) External, 2) Internal (`@/`), 3) Relative, 4) Types
- No circular imports between modules

---

## 9. Testing Strategy

### 9.1 Unit Tests (Vitest)

- **Scope**: Zod schemas, utility functions, isolated business logic
- **Location**: `tests/unit/`
- **Naming**: `{feature}.test.ts`
- **Run**: `npx vitest run`

### 9.2 Integration Tests (Vitest)

- **Scope**: API route handlers with mocked Prisma client
- **Location**: `tests/integration/`
- **Naming**: `{feature}.integration.test.ts`
- **Run**: `npx vitest run`

### 9.3 Component Tests (Vitest + RTL)

- **Scope**: React component rendering, user interactions
- **Location**: `tests/unit/components/`
- **Run**: `npx vitest run`

### 9.4 E2E Tests (Playwright)

- **Scope**: Critical user flows — login, browse catalog, borrow book
- **Location**: `tests/e2e/`
- **Naming**: `{flow}.spec.ts`
- **Run**: `npx playwright test`

### 9.5 CI Pipeline

```yaml
steps:
  1. npm ci
  2. npx eslint . --max-warnings 0
  3. npx tsc --noEmit
  4. npx vitest run
  5. npx playwright test --project=chromium
```

---

## 10. Seed Data

### Users
| Email | Password | Role |
|---|---|---|
| admin@library.edu | admin123 | ADMIN |
| librarian@library.edu | lib123 | LIBRARIAN |
| student@library.edu | student123 | MEMBER |

### Books
At least 10 sample books across multiple genres (Sci-Fi, Computer Science, Literature, History) with realistic ISBNs, authors, and descriptions.

### Borrow Records
Mixed statuses (ACTIVE, RETURNED, OVERDUE) across users.

---

## 11. Acceptance Criteria

- [ ] Users can register and login with email/password
- [ ] RBAC enforced on all routes and API endpoints
- [ ] Admin can CRUD users with role assignment
- [ ] Librarian/Admin can CRUD books
- [ ] Members can browse, search, filter the book catalog (paginated)
- [ ] Members can borrow an available book and return it
- [ ] Overdue detection on borrow records
- [ ] Dashboard shows role-appropriate statistics
- [ ] All pages follow the cassette-futurism design system consistently
- [ ] No raw hex colors, ad-hoc fonts, or unstyled components
- [ ] Unit, integration, and E2E smoke tests pass
- [ ] Lint + typecheck pass with zero warnings
