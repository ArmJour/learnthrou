# learnthrou

A mobile-first website where one teacher publishes lessons and quizzes for a Grade 10 English class. Students sign up with a class code, read each session's slides and take worksheet-style quizzes with multiple choice and essay questions. The teacher reads every student's first attempt.

- What the client asked for and every decision since: [`docs/User_Requirement_Document.md`](docs/User_Requirement_Document.md)
- Words we use and what they mean: [`GLOSSARY.md`](GLOSSARY.md)
- Where things stand and what to do next: [`docs/HANDOFF.md`](docs/HANDOFF.md)

## Stack

pnpm workspaces + Turborepo. `apps/web` is Next.js 16 (App Router), React 19, TypeScript 6, Tailwind CSS v4 and `motion`. Supabase provides login, the Postgres database and image storage ([ADR 0001](docs/adr/0001-supabase-and-vercel.md)).

## Run it locally

You need Node 24 and pnpm 12 (`npm install -g pnpm`).

1. `pnpm install`
2. Create `apps/web/.env.local` (never commit it):
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   DEMO_EMAIL=<demo account email>
   DEMO_PASSWORD=<demo account password>
   ```
   Ask the project owner for these values privately.
3. `pnpm dev` and open http://localhost:3000

To try it on a phone on the same Wi-Fi, add your computer's LAN address to `allowedDevOrigins` in `apps/web/next.config.ts` and restart. Next.js blocks its dev scripts on any other address, which leaves every button dead on the phone.

Other commands: `pnpm typecheck`, `pnpm build`.

## Database

Schema, access rules and functions live in `supabase/migrations/`, applied in filename order. `supabase/seed.sql` adds the course and the demo session. Every change goes in a new migration file; never edit one that has already been applied.

There is no local Supabase stack yet: migrations are run in the hosted project's SQL Editor.

## Accounts

- **Students** sign up themselves with the class code (currently `ENG10-2026`).
- **Teacher and demo account** are created by the developer: add the email to `public.account_invites` first, then create the user in Supabase (Authentication, Add user, Auto Confirm). See `docs/HANDOFF.md`.

## Commits and pull requests

The person committing is the only author. Commit messages and pull requests never carry AI attribution: no `Co-Authored-By` trailer for an AI tool, no "Generated with" line, no AI tool named as an author or collaborator. This is a fixed rule; if you use an AI coding tool, turn its attribution off. The full project rules are in `CLAUDE.md`.
