# Handoff: where learnthrou stands (6 December 2026)

**Deadline:** first version ready by 12–13 December, launch event on **14 December 2026**. The client's top priority is the quiz; everything else is secondary if time runs short.

## Getting access (project owner does this)

1. Add the new developer as a collaborator on the GitHub repository.
2. Invite them to the Supabase organization (Organization settings, Team, Invite).
3. Send the four `.env.local` values privately (see `README.md`). Never in git or a public chat.

## Done

| Area | What works | Where |
|---|---|---|
| Database | Tables, row level security, explicit grants, `submit_quiz()` (stores only the First attempt, server time, late flag), `quiz_results` view, image bucket | `supabase/migrations/` |
| Accounts | Sign-up with name, email, password and Class code (enforced by the database); log in; log out; invited accounts skip the code and get their role | `apps/web/app/(auth)/` |
| Demo account | "Try as a demo student" on the login page; hidden from teacher results; cannot rename itself; every visit starts a fresh quiz | `(auth)/actions.ts`, second migration |
| Sessions list | Sessions with quiz deadline and submitted state | `apps/web/app/(app)/sessions/page.tsx` |
| Session page | Embedded slides first, then the quiz | `(app)/sessions/[id]/page.tsx` |
| Worksheet quiz | All questions on one page, own shuffled order per student, highlighter selection, ruled essay boxes, unsent answers saved on the device, blank-question check before submit, random appreciation note, practice retakes | `(app)/sessions/[id]/quiz/` |
| Large text | Toggle in the header (and pinned on the quiz), remembered per device | `components/large-text.tsx` |

All of this was checked against the hosted Supabase project in a 390px-wide browser. There are no automated tests yet.

## Next, in priority order

### 1. Teacher results (Must: FR-24, FR-25, FR-26)

Today the teacher can only see results through SQL. Build, under `/teacher` (decided page structure):

- `/teacher` (or `/teacher/quizzes/[id]`): one row per student's First attempt with name, submission time (Asia/Jakarta), on time or late, and multiple choice score. Read from the `quiz_results` view; it already excludes the Demo account and returns nothing to students.
- Selecting a student shows their answers question by question, read-only, like Google Forms responses: chosen option for multiple choice, full text for essays. Read `submission_answers` joined to `questions` and `options`.
- Guard every `/teacher` page: check `profiles.role = 'teacher'` and `notFound()` otherwise. The database already refuses students, but the page should not render for them.
- Add a "Teacher" link in the header only for the teacher.

### 2. Teacher content editing (Must: FR-05, FR-06, FR-10, FR-14, FR-17, FR-21, NFR-03)

The teacher must add content without code; today it only exists through `supabase/seed.sql`.

- Create and edit a Session (title, summary, position).
- Add slides: a title and an embeddable URL. For Google Slides, *File, Share, Publish to web, Embed* gives the URL.
- Create the Session's Quiz (title, deadline) and its questions: multiple choice with exactly one correct option (write the correct one to `answer_keys`), essay with an optional hint, optional passage, optional image uploaded to the `question-images` bucket with **required** alt text (the database enforces this).
- Change the Class code (`class_settings`).
- The policies already allow all of this for the teacher only. Use Server Functions and re-check the role inside each one.

### 3. Deploy to Vercel

- Import the repo in Vercel and set **Root Directory** to `apps/web`.
- Add the four environment variables from `.env.local`.
- In Supabase, *Authentication, URL Configuration*: set Site URL to the Vercel address.
- Test on real phones over mobile data, not only Wi-Fi.

### 4. Polish pass (decided, after 1–3)

- Login on wide screens: a small live worksheet preview beside the form, drawing the highlighter stroke once.
- Sessions page: greet the student by name, an "Up next" block for the soonest unsubmitted quiz, a progress line per session.
- Optional cover picture per Session, with a drawn pattern when there is none.

Follow the design rules in `CLAUDE.md`. The direction is deliberately quiet with one bold element (the highlighter); do not add generic decoration.

### 5. Before the event

- Real content from the teacher (Danis): actual slides links and quizzes. Replace or extend the seed session.
- Accessibility pass (NFR-04, WCAG 2.1 AA): screen reader run-through of sign-up and the quiz, keyboard only, large text on.
- Trial run with the teacher on 12–13 December, including the demo button.
- Open the site in the days before 14 December: the free Supabase plan pauses a project after 7 days without activity.

### Could, if time remains

- Plagiarism check comparing students' first essay answers with each other (FR-20).
- Self-service password reset (FR-04). For now, reset passwords in the Supabase dashboard.

## Known caveats

- **Shared demo device:** unsent demo answers are saved in that browser, so on a shared event phone the next visitor may see the previous visitor's unsent answers. Clearing drafts when the demo button is used would fix it.
- **Image questions:** the seed has none (the prototype's lake picture was dropped until image upload exists).
- **Phone testing in dev:** `allowedDevOrigins` in `next.config.ts` holds one LAN address; add your own.
- **Build warning** "Failed to find font override values for Atkinson Hyperlegible Next" is harmless.
- **Test accounts:** delete any `rls-check-…`, `ui-check-…` or `quiz-check-…@example.com` users in Supabase.
- **`prototype/quiz` branch:** the three original quiz layouts, kept for reference. Never merge.

## Creating the teacher or demo account again

```sql
-- 1. Invite first (lowercase email):
insert into public.account_invites (email, role, is_demo, note)
values (lower('person@example.com'), 'teacher', false, 'Teacher');
-- use role 'student', is_demo true for the demo account
```

2. Then Supabase, Authentication, Users, Add user, Create new user, tick Auto Confirm User.

Creating the user before the invite fails, because the database requires a Class code from everyone not invited.
