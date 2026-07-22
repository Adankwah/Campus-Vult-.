# Campus Vault

A secure, centralized virtual file storage and sharing platform for a class — built with Next.js 14, TypeScript, Prisma/PostgreSQL, NextAuth.js, and Vercel Blob Storage.

## Features implemented

**Authentication & Security**
- Email/password registration and login (NextAuth.js Credentials provider)
- Passwords hashed with bcrypt (12 salt rounds)
- Forgot / reset password flow with expiring single-use tokens
- JWT session management (8-hour sessions), logout
- Route-level RBAC middleware (`src/middleware.ts`) protecting all app routes and admin-only routes
- Zod input validation on every mutating API route
- File type allow-list + 50MB size cap enforced server-side (`src/lib/blob.ts`)
- Per-user storage quota enforcement
- Prisma parameterizes all queries (SQL injection protection); React escapes all output (XSS protection); NextAuth issues same-site cookies (CSRF protection); security headers set in `vercel.json`

**Roles**
- **Student**: register, upload, download, rename/edit, delete own files, share with classmates, view upload history & activity
- **Admin**: manage users (activate/deactivate, promote), approve/reject/delete any file, create categories, view platform-wide storage & upload statistics

**Dashboard** — total files, storage used (with quota bar), files shared with you, total downloads, recent uploads, category breakdown, recent activity feed. Admins get a parallel `/admin` dashboard with a bar chart of files-by-category.

**File management** — drag-and-drop upload, download, preview (PDF/image/text via Blob's public URL), delete, rename, folder creation (course-based), category tagging, free-text tagging, search (name/description/tags), sort (name/date/type/size), pagination.

**Sharing** — share directly with a classmate by email (with an email notification), or generate an expiring public share link (`/share/[token]`) with configurable permission (view/download/edit) and one-click revoke.

**Storage (Vercel Blob)** — all files stored in Vercel Blob (`src/lib/blob.ts`); file size/date shown throughout the UI; blob objects are deleted alongside DB records so storage never orphans.

**UI/UX** — responsive Tailwind layout (desktop/tablet/mobile), dark/light mode with system-preference detection, toast notifications for all async actions, drag-and-drop, animated transitions.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React, TypeScript, Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL via Prisma ORM |
| Auth | NextAuth.js (Credentials provider + JWT) |
| File storage | Vercel Blob |
| Email | Nodemailer (SMTP) |
| Deployment | Vercel |

## Project structure

```
prisma/schema.prisma        Database schema (Users, Files, Folders, SharedFiles, ActivityLogs, Categories, ...)
prisma/seed.ts               Seeds an admin account + default categories
src/lib/                     auth.ts, prisma.ts, blob.ts, mail.ts, activity.ts, utils.ts
src/middleware.ts            Route protection + RBAC
src/app/(auth)/...           login, register, forgot-password, reset-password
src/app/(app)/...            dashboard, files, shared, profile, admin/* (protected route group)
src/app/share/[token]/       Public shareable-link viewer (no login required)
src/app/api/...              All REST API routes
src/components/              Reusable UI: Navbar, Sidebar, FileCard, UploadDropzone, ShareModal, StatCard
```

## Local setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables** — copy `.env.example` to `.env` and fill in:
   - `DATABASE_URL` — a PostgreSQL connection string (e.g. from [Neon](https://neon.tech), [Supabase](https://supabase.com), or Vercel Postgres)
   - `NEXTAUTH_SECRET` — generate with `openssl rand -base64 32`
   - `NEXTAUTH_URL` — `http://localhost:3000` locally
   - `BLOB_READ_WRITE_TOKEN` — from Vercel Blob (see below)
   - `SMTP_*` — any SMTP provider (optional locally; emails log to console if omitted)

3. **Set up the database**
   ```bash
   npm run db:push      # push schema to your database
   npm run db:seed      # create default admin + categories
   ```
   Default admin login after seeding: `admin@campusvault.edu` / `Admin@12345` — **change this password immediately in production.**

4. **Run the dev server**
   ```bash
   npm run dev
   ```
   App runs at `http://localhost:3000`.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repo in the [Vercel dashboard](https://vercel.com/new).
3. In your Vercel project, go to **Storage → Create → Blob** to provision Vercel Blob storage. This automatically sets `BLOB_READ_WRITE_TOKEN` for you.
4. Add a Postgres database (Vercel Postgres, Neon, or Supabase) and set `DATABASE_URL`.
5. Add the remaining environment variables from `.env.example` in **Project Settings → Environment Variables** (`NEXTAUTH_SECRET`, `NEXTAUTH_URL` = your production URL, `SMTP_*`).
6. Deploy. The build command (`prisma generate && next build`, set in `vercel.json`) will run automatically.
7. After the first deploy, run migrations against production, e.g. via Vercel's CLI:
   ```bash
   npx vercel env pull .env.production.local
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

## Database design

See the ERD rendered above. Key relationships:
- A **User** uploads many **Files**, owns many **Folders**, and is the actor in many **ActivityLogs**.
- A **File** belongs to one uploader, optionally one **Folder** and one **Category**, and can have many **SharedFile** records (one per recipient, or one with a public `shareToken`) and **FileVersion** records.
- A **SharedFile** links a **File** to a recipient **User** (or is anonymous via `shareToken`), carries a `permission` (VIEW/DOWNLOAD/EDIT), an optional expiry, and a `revoked` flag.
- **Folders** self-reference (`parentId`) to support nested, course-based folder trees.

## Notes on scope

This is a complete, deployable full-stack implementation of the required feature set. A few "nice-to-have" items from the spec (file version *upload* UI, favorites/recently-viewed UI, tag-based filter chips) have their database models and API-ready groundwork in place (`FileVersion`, `Favorite`, `RecentlyViewed` in the schema) but would need a small amount of additional UI wiring — a good next step for extending the project.
