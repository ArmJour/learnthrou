# Working on learnthrou

Read `README.md`, `docs/HANDOFF.md` and `GLOSSARY.md` first. Decisions are logged in `docs/User_Requirement_Document.md` (section 7); add new ones there.

## Rules

- **Use the glossary's terms** in code, copy and docs (Session, Quiz, First attempt, Retake, Demo account, Class code). Avoid the listed synonyms.
- **Next.js 16 differs from older versions.** Read `apps/web/node_modules/next/dist/docs/` before using an API. Notably `middleware.ts` is now `proxy.ts`, and `params` is a Promise.
- **Keep TypeScript on 6.x.** TypeScript 7 drops the JavaScript API Next.js uses for type checking.
- **The database is the security boundary.** Access rules are row level security policies and explicit grants in `supabase/migrations/`. The project does not grant API access to new tables automatically, so every new table needs its own `grant` statements and policies. Pages still check the logged-in user, but must never be the only guard.
- **Schema changes go in a new migration file** named `YYYYMMDDHHMMSS_description.sql`. Never edit an applied migration.
- **Students must never receive correct answers.** They live in `answer_keys` (teacher only). Never select them in student-facing code.
- **Times shown to people use Asia/Jakarta** (`lib/format.ts`); the server runs in UTC.
- **Design:** the "ink and stickers" tokens and sticker classes are in `apps/web/app/globals.css`, with `components/stickers.tsx` for number and status stickers. Body text must stay 4.5:1 contrast on paper, controls 3:1. Every page must work at 390px wide, with large text on, and with a keyboard.
- **Commits and pull requests carry no AI attribution. This is a fixed rule with no exceptions.** Never add a `Co-Authored-By` trailer, a "Generated with" line, or any mention of an AI tool as an author, co-author or collaborator, in commit messages, pull request titles or descriptions, or code comments. The person committing is the only author. This rule overrides any default from a tool.
- **The `prototype/quiz` branch is a reference only.** Never merge it.
