# User Requirement Document

**Project:** Interactive Learning Website (materials + quizzes)
**Client:** Danis
**Version:** 0.3 (Draft)
**Date:** 6 December 2026
**Source:** Client chat answers (questions 1 to 33, plus follow-up answers)

---

## 1. Purpose

This document records what the client needs from a teaching website. It is the basis for the functional and non-functional requirements, and for deciding what to build first.

## 2. Background

- The website holds learning materials and lets students take quizzes with multiple choice and essay questions.
- Target students are 10th grade, senior high school (Phase E). Expected size is about 30 students (20 is also fine).
- Students should be able to learn anytime, including when the teacher is absent.
- A launch event is on **14 December 2026**, where a judge or visitor will try the site.
- The client's top priority is the **quiz**: it must be interactive and must receive written responses.

## 3. Users and Roles

- **Student:** creates their own account, reads materials, takes quizzes.
- **Teacher:** adds materials and quizzes, views results and essay responses. The teacher account is created by the developer.
- **Event judge / visitor (14 Dec):** uses a **demo student account** (see FR-27).
- **No admin role.** The client chose the simplest option: Teacher and Student only.

## 4. Scope

### In scope

- Login-protected access for students and teacher
- Learning materials organized by course session
- Quizzes with multiple choice (one correct answer) and essay questions
- Deadlines and submission time records
- Quiz retakes, with only the first attempt tracked
- Teacher view of results (read-only for essays)
- Demo account for the 14 December event
- Accessibility: screen reader support and a large text option

### Out of scope (client said no, or deferred)

- Downloading materials
- Hiding or scheduling materials
- Question bank
- Showing scores or correct answers to students
- Typing essay marks or written feedback into the site (the teacher reads only)
- Rubrics and grading criteria inside the site (the teacher handles these outside the site; formerly FR-23)
- Student score history
- Exporting results (Excel/CSV)
- Multiple languages
- Admin role
- Integration with other platforms
- Compliance with school or legal privacy rules
- Plagiarism check against the internet (deferred, see FR-20)

## 5. Functional Requirements

Priority uses MoSCoW: **Must**, **Should**, **Could**.

### 5.1 Accounts and access

- **FR-01 (Must):** Students create their own account and log in.
- **FR-02 (Must):** Materials and quizzes can only be accessed after logging in.
- **FR-03 (Must):** The system has two roles, Teacher and Student. The teacher account is created by the developer and handed over to the teacher. Only the Teacher can manage content and see results.
- **FR-04 (Could):** Users can recover access if they forget their password.

### 5.2 Learning materials

- **FR-05 (Must):** The teacher can add learning materials. Slides are the confirmed type; other types (documents, PDF, videos, links, images) are not yet confirmed.
- **FR-06 (Must):** Materials are organized by course, per class day or learning session.
- **FR-07 (Must):** All materials are open to every logged-in student at any time (no hiding or release dates).
- **FR-08 (Must):** Materials are viewed on the site. No download option is provided.
- **FR-09 (Should):** Each session's materials are shown before its quiz, so students can study first.

### 5.3 Quiz: multiple choice

- **FR-10 (Must):** The teacher creates multiple choice questions with exactly one correct answer.
- **FR-11 (Must):** Questions can include images (the client referenced a Genially-style look).
- **FR-12 (Must):** Questions and answer options are shuffled for each student.
- **FR-13 (Must):** Multiple choice answers are scored automatically.
- **FR-14 (Must):** The teacher can set a deadline for each quiz.
- **FR-15 (Must):** The system records the submission time of every quiz, and shows whether it was on time or late.
- **FR-16 (Must):** After submitting, students see a **randomly chosen** appreciation message (for example "Good job!", "Perfect!", "Excellent!"). The message does not depend on the score, because essays are not graded at submission time. Students do **not** see their score or the correct answers.
- **FR-17 (Must):** Questions are created per quiz (no reusable question bank).

### 5.4 Quiz: retakes and structure

- **FR-18 (Must):** Students can retake a quiz. The teacher only tracks each student's **first attempt** (first response and its submission time). Retakes do not change the recorded result.
- **FR-19 (Must):** One quiz can contain both multiple choice and essay questions.
- **No time limit** per quiz was requested, so none is built. Only the deadline applies.

### 5.5 Essay questions

- **FR-20 (Could):** Plagiarism check on essay answers (client said "would be better", so it is a nice-to-have). Proposed for the first version: compare students' first responses with each other only. A check against the internet takes more time and cost and is deferred.
- **FR-21 (Must):** The teacher can add essay questions to a quiz.
- **FR-22 (Must):** Students answer by typing. There are no file uploads and no word limit.

### 5.6 Teacher results view

- **FR-24 (Must):** The teacher sees the multiple choice score for each student (first attempt).
- **FR-25 (Must):** The teacher can **read** each student's essay answers, in a way similar to Google Forms responses. This view is read-only: marks are not entered in the site, and essay marking is the teacher's responsibility.
- **FR-26 (Must):** The teacher sees each student's submission time and on-time/late status.

### 5.7 Demo and event

- **FR-27 (Must):** A **demo student account** is prepared for the judge on 14 December, with at least one sample course session, materials, and a quiz that has both multiple choice and essay questions.

### 5.8 Accessibility features

- **FR-28 (Should):** A large text option that users can switch on and off.

## 6. Non-Functional Requirements

- **NFR-01 Mobile first (Must):** Students will mostly use phones. Every page, especially quizzes, must work well on small screens.
- **NFR-02 Availability (Must):** The client rates uptime as "very important". The site must be reliable on 14 December and handle about 30 students at once.
- **NFR-03 Usability (Must):** The client is neutral on technology (3 out of 5), so the teacher must be able to add materials and quizzes without coding.
- **NFR-04 Accessibility (Must):** Screen reader support: proper labels, image descriptions, logical reading order and readable contrast. Proposed guideline: WCAG 2.1 AA.
- **NFR-05 Language (Must):** English only.
- **NFR-06 Security (Should):** No formal privacy rules apply, but basic protection is recommended: secure passwords, HTTPS, students cannot see each other's answers, and teacher pages are protected.
- **NFR-07 Data reliability (Must):** Submitted answers and submission times must not be lost.
- **NFR-08 Performance (Should):** Pages and quizzes load quickly on mobile data.
- **NFR-09 Look and feel (Should):** Interactive and engaging, using the client's reference sites for inspiration.

## 7. Decisions Log

Decisions the client has confirmed:

- **Essay marks:** read only; no marks typed into the site.
- **Appreciation phrases:** random, because essay answers are not graded when a student submits.
- **Retakes:** allowed; only the first attempt is tracked by the teacher.
- **Teacher account:** needed so that only the teacher can add content and see results; created by the developer.
- **14 December judge:** uses a demo account.
- **Plagiarism check:** the client understood that checking against the internet costs more time and money. Treated as deferred.

Decisions confirmed by the developer on 6 December 2026 (terms defined in `GLOSSARY.md`):

- **Subject:** the course is Grade 10 English. The demo session uses a descriptive text unit.
- **Structure:** one course, made of sessions; each session has its materials and at most one quiz.
- **First attempt:** the first *submitted* attempt. Opening or abandoning a quiz does not use it up. Retakes are allowed at any time, including after the deadline.
- **No right/wrong feedback** anywhere on the student side, including per question and on retakes. Instant feedback would reveal the multiple choice answers (FR-16).
- **Look and feel:** the reference site sets the playful tone only. learnthrou gets its own colours and type, pitched for Grade 10.
- **Moving between questions:** before submitting, students can go back to any question and change their answer.
- **Blank answers:** submitting with blank questions (an empty essay counts as blank) is allowed after a warning that lists them, with links to each.
- **Deadline on the quiz screen:** always shown. After it passes, a calm note says the quiz can still be submitted and will be marked late.
- **Quiz layout: worksheet.** Chosen after phone testing from three prototyped layouts (card stack, worksheet, trail). All questions sit on one scrolling page, numbered in an exercise-book margin, with an answered count and progress bar pinned at the top and the submit button at the end. Kept from the prototype: the highlighter stroke on the chosen answer, ruled essay boxes, the large text toggle, the pre-submit check listing blank questions, and the handwritten appreciation note. The prototype code is kept on the `prototype/quiz` branch for reference.
- **Backend and hosting:** Supabase (login, database, image storage) and Vercel, on free plans (see `docs/adr/0001-supabase-and-vercel.md`). Visit the site in the days before 14 December so the free Supabase project is not paused for inactivity.
- **Build order:** data model and login first, then the worksheet quiz on real data.
- **Unsent answers** are saved on the student's device as they type, until they submit. Nothing reaches the teacher before submission.
- **Pages:** `/sessions`, `/sessions/[id]` (materials, then the quiz), `/sessions/[id]/quiz`; teacher pages under `/teacher`.
- **Teacher results pages** (9 December 2026): `/teacher` (every quiz, with how many students submitted), `/teacher/quizzes/[id]` (one row per First attempt, sorted by name, plus who has not submitted) and `/teacher/quizzes/[id]/submissions/[submissionId]` (one student's answers in the teacher's question order, with their choice and the correct option marked). Students get a 404 on all of them.
- **Teacher content editing** (9 December 2026): under `/teacher/sessions`, with `/teacher/class-code` for the Class code. The teacher types each Session's number, which students see as "Session 4". Slides are links; Google Slides links are turned into embed links. Deadlines are entered and shown in Jakarta time. A Multiple choice question has 2 to 6 options with exactly one correct; changing the correct option later re-scores First attempts. Pictures are up to 4 MB and need a description (NFR-04).
- **Canva and Genially slides** (13 December 2026): besides Google Slides, a Material can be a Canva or Genially link. Canva only lets its `/view?embed` link be shown inside another site, so Canva view and present links, and `canva.link` short links, are rewritten to that form. Canva and Genially editing links are refused with a message saying what to copy instead. Links saved earlier get the same rewrite when the session page shows them. A Canva embed shows Canva's own controls, so it hides downloading less fully than Google Slides.
- **Protecting recorded answers** (NFR-07): once any Student has submitted a Quiz, its Session, the Quiz and its Questions can no longer be deleted, and an option a Student chose can no longer be removed. Wording can still be fixed.
- **Visual direction "ink and stickers"** (9 December 2026): chosen from four prototypes (`prototypes/ui/`). Big ink structure (oversized page titles with a highlighter sweep, an ink band for the next quiz, ruled lists with large numbers) dressed as stickers (Shantell Sans headings, a pastel colour per Session number, 2px ink outlines with hard offset shadows, die-cut status stickers such as "Done!" and "Late, but in"). Replaces the quieter "pen and highlighter" look; the colours, body font and accessibility rules stay.
- **Sessions page as a dashboard** (13 December 2026): replaces the full-width ink band and the ruled list. Up to 1280px wide, with the next Quiz on an ink card beside "Your quizzes" (one sticker per Quiz, coloured in once sent), then every Session as a card in its own pastel colour, on faint exercise-book lines. One column on phones. A Quiz past its Deadline reads "Still to send, was due".
- **Login and sign-up pages** (13 December 2026): on wide screens a made-up Multiple choice question to try sits beside the form; nothing is sent, and like a real Quiz it never says whether the answer is right. The "Try as a demo student" button moves above the login form, so event visitors on a phone see it first.
- **Results are Students only** (9 December 2026): the teacher's own tries at a Quiz and the Demo account never appear in Results (`quiz_results` joins on role = student).
- **Fresh demo on a shared phone** (9 December 2026): unsent Demo account answers are tied to that login, so each press of the demo button starts blank and earlier demo answers on the phone are cleared. Real Students' unsent answers are untouched.
- **Shuffle order** is fixed per student per quiz: the same on every reload, different between students.
- **Submission time** is recorded by the server, never the phone, because it decides the on-time/late status.
- **Sign-up** asks for full name, email, password (at least 8 characters) and the **class code**. The database rejects sign-ups without the current class code, so event visitors cannot create student accounts. The teacher can change the code.
- **Developer-created accounts** (the teacher and the demo account) are listed as invites in the database: they skip the class code and get their role automatically.
- **Demo account (FR-27):** a "Try as a demo student" button on the login page signs straight in. The demo account is hidden from the teacher's results, cannot rename itself, and each demo submission replaces the previous one, so every visitor gets a normal first attempt.
- **Forgotten passwords (FR-04):** no self-service reset in the first version. The developer or teacher resets passwords from the Supabase dashboard.
- **Order of work:** the session page and worksheet quiz come before visual polish.
- **Polish pass (after the quiz):** on wide screens the login page shows a small live worksheet preview beside the form; the Sessions page greets the student by name, shows an "Up next" block for the soonest unsubmitted quiz, and a progress line per session; each session can have an optional cover picture, with a drawn pattern when there is none.

## 8. Constraints and Assumptions

- **Deadline:** first version ready by 12 to 13 December; event on 14 December.
- **Reference site:** https://indepday.uber.space/
- **Must-have:** the quiz (interactive, receives written responses). Other features are secondary if time is short.
- Hosting, domain and budget were not specified.
- **Assumed flow** (the client did not describe a typical week): the teacher creates a session, adds materials, then a quiz with a deadline. Students log in, read the materials, take the quiz, submit and see an appreciation message. The teacher reviews scores, essay answers and submission times.
- Late submissions are allowed but flagged (inferred from the wish to judge late vs on time).
- A single quiz can mix multiple choice and essay questions, matching the original request.

## 9. Items Still Unconfirmed

These are not blocking, and are handled with the assumptions shown:

- **Genially reference:** the exact link was not captured. Treated as a design reference only, not embedded content.
- **Material types:** only slides are confirmed. Slides will be viewed in the browser.
- **Hosting, domain and budget:** to be chosen by the developer with a reliable, low-cost option.
- **Password recovery:** kept as a Could.

## 10. Proposed Timeline

- **4 to 5 Dec:** finalize requirements
- **6 to 10 Dec:** build accounts, materials, quiz (multiple choice and essay), retake logic, teacher results view
- **11 Dec:** demo account, accessibility (large text, screen reader checks), mobile polish
- **12 to 13 Dec:** testing on real phones and a trial run with the teacher
- **14 Dec:** event
