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
| Teacher results | `/teacher` lists quizzes with how many students submitted; `/teacher/quizzes/[id]` lists each First attempt (name, time, on time or late, multiple choice score) and who has not submitted; selecting a student shows their answers read-only, with the correct option marked and previous/next student links. "Results" link in the header for the teacher only. Every page calls `requireTeacher()`. Checked against the hosted project on 9 December | `(app)/teacher/`, `lib/teacher.ts` |
| Teacher content editing | `/teacher/sessions`: create, edit and delete Sessions (number, title, summary); add, reorder and remove slides (Google Slides links are turned into embed links); create a Session's Quiz with a deadline in Jakarta time; add, edit, reorder and delete multiple choice questions (2 to 6 options, one correct) and essay questions (optional hint), each with an optional passage and an optional picture (up to 4 MB, alt text required). `/teacher/class-code` changes the Class code. Teacher sub-navigation: Results, Sessions, Class code | `(app)/teacher/`, `teacher/actions.ts`, migration `20261209120000_teacher_content_editing.sql` (applied to the hosted project). Checked as the teacher on 9 December, at 390px with large text |

All of this was checked against the hosted Supabase project in a 390px-wide browser. There are no automated tests yet.

## Next, in priority order

### 1. Deploy to Vercel

- Import the repo in Vercel and set **Root Directory** to `apps/web`.
- Add the four environment variables from `.env.local`.
- In Supabase, *Authentication, URL Configuration*: set Site URL to the Vercel address.
- Test on real phones over mobile data, not only Wi-Fi.

### 2. Polish pass (decided, after deploying)

- Login on wide screens: a small live worksheet preview beside the form, drawing the highlighter stroke once.
- Optional cover picture per Session, with a drawn pattern when there is none.

Follow the design rules in `CLAUDE.md`. The direction is "ink and stickers": big ink structure, sticker details (see `globals.css` and the decision log). Reuse `NumSticker`, `StatusSticker`, `.pop` and `.sweep` rather than inventing new decoration; keep `.sweep` to page titles.

### 3. Before the event

- Real content from the teacher (Danis): actual slides links and quizzes. Replace or extend the seed session.
- Accessibility pass (NFR-04, WCAG 2.1 AA): screen reader run-through of sign-up and the quiz, keyboard only, large text on.
- Trial run with the teacher on 12–13 December, including the demo button.
- Open the site in the days before 14 December: the free Supabase plan pauses a project after 7 days without activity.

### Could, if time remains

- Plagiarism check comparing students' first essay answers with each other (FR-20).
- Self-service password reset (FR-04). For now, reset passwords in the Supabase dashboard.

## Known caveats

- **The teacher's own quiz submissions count as results.** `quiz_results` leaves out only the Demo account, so if the teacher submits a quiz to try it, they appear in Results. Preview quizzes from the student view without submitting, or use the demo button.
- **Deleted pictures can linger briefly.** Supabase's CDN may keep serving a deleted question picture for a few minutes.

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
