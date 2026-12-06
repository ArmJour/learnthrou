# Supabase for login and data, Vercel for hosting

One developer has about five days before the 14 December 2026 event, so we use Supabase (login, Postgres, image storage) and host the Next.js app on Vercel, both on free plans. Supabase gives sign-up and login without writing an auth system, and its row-level security enforces "students cannot see each other's answers" and "only the Teacher manages content" in the database itself rather than in every page. Swapping either later means rewriting login, data access and access rules, so this is hard to reverse.

## Consequences

- The free Supabase plan pauses a project after 7 days without activity. Daily class use prevents this, but someone must visit the site in the days before an event, or the project must move to the paid plan.
- Access rules live in SQL policies next to the schema, not in the app. A page that forgets a check still cannot leak another student's answers.
