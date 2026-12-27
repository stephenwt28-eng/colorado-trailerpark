# 211 Monroe

A public website and manager portal for 211 Monroe, a mobile home park in Leadville, Colorado. Built with Next.js, Supabase (database, auth, storage), and Resend (email).

**This repo currently runs as a portfolio demo.** The lease, rules and regulations, and historical photo captions are clearly-labeled sample content, not real documents from the park.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions, Turbopack)
- [Supabase](https://supabase.com) — Postgres database, authentication, and private file storage
- [Resend](https://resend.com) — group email to tenants
- [Tailwind CSS v4](https://tailwindcss.com)

## What's here

- **Public site** (`src/app/(public)`): home page, announcements, lease & rules, Colorado state notices
- **Manager portal** (`src/app/admin`, behind login): dashboard, tenants (with vehicles, pets, and a rule-violation/notice log), available lots, and group messaging
- **Database schema** (`supabase/migrations/`): tables, row-level security policies, and a private storage bucket for pet photos, tracked as [Supabase CLI migrations](https://supabase.com/docs/guides/local-development/overview#database-migrations)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Create a new project at [supabase.com](https://supabase.com) (Free plan is fine).
2. In **Authentication**, turn off **Allow new users to sign up** — accounts are created by hand, not through public sign-up.
3. In **Project Settings → API Keys**, copy the **Project URL** and the **publishable key** (starts with `sb_publishable_`).

### 3. Set environment variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
RESEND_API_KEY=re_YOUR_KEY
EMAIL_FROM="211 Monroe <onboarding@resend.dev>"
EMAIL_REPLY_TO=your-email@example.com
```

- The `NEXT_PUBLIC_SUPABASE_*` values come from Supabase (step 2).
- `RESEND_API_KEY` comes from an API key with **Sending access** at [resend.com](https://resend.com).
- Until a sending domain is verified in Resend, email only works from `onboarding@resend.dev` and only *to* the address on your Resend account.
- Never commit `.env.local` — it's already in `.gitignore`.

### 4. Run the database migrations

```bash
npx supabase login
npx supabase link --project-ref YOUR-PROJECT-REF
npx supabase db push
```

This creates every table, the row-level security policies, and the private `pet-photos` storage bucket by applying `supabase/migrations/` in order. `login` and `link` only need to be done once per machine.

### 5. Create a manager account

In Supabase, go to **Authentication → Users → Add user**, create an account, tick **Auto Confirm User**, then run in the SQL Editor:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'your-email@example.com';
```

Only emails in `public.admins` can sign in to `/admin`.

### 6. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public site, or [http://localhost:3000/admin](http://localhost:3000/admin) to sign in to the manager portal.

## Database migrations

Schema changes live in `supabase/migrations/` as timestamped SQL files, not as hand-edited one-off scripts. To make a schema change:

```bash
npx supabase migration new describe_the_change
# edit the generated file in supabase/migrations/
npx supabase db push
```

`supabase migration new` and `supabase db push` don't need the local Docker stack — they talk directly to the linked remote project.

`20261227002428_initial_schema.sql` is a baseline: it captures the schema as it was already applied by hand (SQL Editor, one-time run) before migrations were set up. If you link the CLI to that same already-running project, mark the baseline as already applied instead of re-running it, or `db push` will fail with "relation already exists":

```bash
npx supabase migration repair --status applied 20261227002428
```

A brand-new, empty Supabase project doesn't need that step — `db push` just applies the baseline normally.

## Other commands

```bash
npm run lint    # ESLint
npm run build   # Production build
npm run start   # Serve the production build
```
