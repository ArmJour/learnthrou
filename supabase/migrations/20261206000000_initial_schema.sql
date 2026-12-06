-- learnthrou initial schema. Terms follow GLOSSARY.md.
--
-- Access rules (enforced here, not in the app):
--   * Everything requires login (FR-02).
--   * Only the Teacher creates or changes content and sees results (FR-03).
--   * Students never see correct answers (FR-16) or each other's submissions (NFR-06).
--   * Only the First attempt is stored; Retakes leave no record (FR-18).
--   * Submission time comes from the database clock (decision 6 Dec 2026).

-- ─── People ───────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'teacher')),
  display_name text not null check (char_length(display_name) between 1 and 80),
  created_at timestamptz not null default now()
);

comment on table public.profiles is
  'One row per account. The developer sets role = teacher by hand for the one Teacher.';

-- Every new sign-up becomes a Student. The name comes from sign-up metadata.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Used by every policy below. security definer so it can read profiles
-- without recursing into the profiles policies.
create function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'teacher'
  );
$$;

-- ─── Content ──────────────────────────────────────────────────────────────

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  created_at timestamptz not null default now()
);

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  position int not null,
  title text not null,
  summary text,
  created_at timestamptz not null default now(),
  unique (course_id, position)
);

create table public.materials (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  position int not null,
  kind text not null default 'slides' check (kind in ('slides')),
  title text not null,
  -- An embeddable viewer URL (for example Google Slides "publish to web").
  url text not null,
  created_at timestamptz not null default now(),
  unique (session_id, position)
);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.sessions (id) on delete cascade, -- at most one per Session
  title text not null,
  deadline timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  position int not null,
  kind text not null check (kind in ('mc', 'essay')),
  prompt text not null,
  passage text,
  hint text,
  image_path text, -- object path in the question-images bucket
  image_alt text,
  created_at timestamptz not null default now(),
  unique (quiz_id, position),
  -- NFR-04: every image needs a description.
  constraint image_needs_alt check (image_path is null or nullif(trim(image_alt), '') is not null)
);

create table public.options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  position int not null,
  text text not null,
  unique (question_id, position),
  unique (id, question_id) -- lets answer_keys insist the option belongs to its question
);

-- The correct option lives apart from options so students can read options
-- but never the key (FR-16). One row per Multiple choice question (FR-10).
create table public.answer_keys (
  question_id uuid primary key references public.questions (id) on delete cascade,
  option_id uuid not null,
  foreign key (option_id, question_id) references public.options (id, question_id) on delete cascade
);

-- ─── Answering ────────────────────────────────────────────────────────────

-- Only the First attempt is ever stored: one row per Student per Quiz.
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  submitted_at timestamptz not null default now(),
  is_late boolean not null,
  unique (quiz_id, student_id)
);

create table public.submission_answers (
  submission_id uuid not null references public.submissions (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  option_id uuid references public.options (id) on delete set null,
  essay_text text,
  primary key (submission_id, question_id)
);

create index on public.sessions (course_id);
create index on public.materials (session_id);
create index on public.questions (quiz_id);
create index on public.options (question_id);
create index on public.submissions (student_id);
create index on public.submission_answers (question_id);

-- ─── Table privileges ─────────────────────────────────────────────────────
-- The project does not grant API access to new tables automatically, so each
-- grant is explicit. anon (not logged in) gets nothing (FR-02). Row level
-- security below narrows these grants row by row.

revoke all on all tables in schema public from anon, authenticated;

grant select on
  public.profiles, public.courses, public.sessions, public.materials, public.quizzes,
  public.questions, public.options, public.answer_keys, public.submissions,
  public.submission_answers
to authenticated;

-- Content writes are allowed by privilege; policies limit them to the Teacher.
grant insert, update, delete on
  public.courses, public.sessions, public.materials, public.quizzes,
  public.questions, public.options, public.answer_keys
to authenticated;

-- Students may change their own name only, never their role.
grant update (display_name) on public.profiles to authenticated;

-- submissions and submission_answers get no write privileges: all writes go
-- through submit_quiz().

grant execute on function public.is_teacher() to authenticated;
revoke execute on function public.is_teacher() from public, anon;

-- ─── Row level security ───────────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.sessions enable row level security;
alter table public.materials enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.options enable row level security;
alter table public.answer_keys enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_answers enable row level security;

-- Profiles: read your own; the Teacher reads all. Students may change their
-- name only, never their role.
create policy "read own profile or teacher reads all" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_teacher()));

create policy "update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Content: any logged-in user reads (FR-07); only the Teacher writes.
do $$
declare t text;
begin
  foreach t in array array['courses', 'sessions', 'materials', 'quizzes', 'questions', 'options'] loop
    execute format(
      'create policy "logged in users read" on public.%I for select to authenticated using (true)', t);
    execute format(
      'create policy "teacher writes" on public.%I for all to authenticated
         using ((select public.is_teacher())) with check ((select public.is_teacher()))', t);
  end loop;
end;
$$;

-- Answer keys: Teacher only.
create policy "teacher only" on public.answer_keys
  for all to authenticated
  using ((select public.is_teacher()))
  with check ((select public.is_teacher()));

-- Submissions: read your own; the Teacher reads all. No one writes directly:
-- all writes go through submit_quiz() below.
create policy "read own submissions or teacher reads all" on public.submissions
  for select to authenticated
  using (student_id = (select auth.uid()) or (select public.is_teacher()));

create policy "read own answers or teacher reads all" on public.submission_answers
  for select to authenticated
  using (
    (select public.is_teacher())
    or exists (
      select 1 from public.submissions s
      where s.id = submission_id and s.student_id = (select auth.uid())
    )
  );

-- ─── Submitting ───────────────────────────────────────────────────────────

-- Submit an Attempt. answers is a JSON object keyed by question id:
--   { "<question id>": { "option_id": "<uuid>" } | { "essay_text": "..." } }
-- The first call stores the Submission with the database clock (FR-15) and
-- returns first = true. Later calls are Retakes: nothing is stored and the
-- original record is returned with first = false (FR-18).
create function public.submit_quiz(p_quiz_id uuid, p_answers jsonb)
returns table (first boolean, submitted_at timestamptz, is_late boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_student uuid := auth.uid();
  v_deadline timestamptz;
  v_submission uuid;
begin
  if v_student is null then
    raise exception 'Not logged in' using errcode = '42501';
  end if;

  select q.deadline into v_deadline from public.quizzes q where q.id = p_quiz_id;
  if not found then
    raise exception 'Quiz not found' using errcode = 'P0002';
  end if;

  insert into public.submissions (quiz_id, student_id, is_late)
  values (p_quiz_id, v_student, now() > v_deadline)
  on conflict (quiz_id, student_id) do nothing
  returning id into v_submission;

  if v_submission is null then
    return query
      select false, s.submitted_at, s.is_late
      from public.submissions s
      where s.quiz_id = p_quiz_id and s.student_id = v_student;
    return;
  end if;

  -- Store one row per question of this quiz; unanswered questions are stored
  -- empty. Options must belong to their question.
  insert into public.submission_answers (submission_id, question_id, option_id, essay_text)
  select
    v_submission,
    q.id,
    case when q.kind = 'mc' then o.id end,
    case when q.kind = 'essay' then nullif(p_answers -> q.id::text ->> 'essay_text', '') end
  from public.questions q
  left join public.options o
    on q.kind = 'mc'
   and o.question_id = q.id
   and o.id::text = p_answers -> q.id::text ->> 'option_id'
  where q.quiz_id = p_quiz_id;

  return query
    select true, s.submitted_at, s.is_late from public.submissions s where s.id = v_submission;
end;
$$;

revoke execute on function public.submit_quiz(uuid, jsonb) from public, anon;
grant execute on function public.submit_quiz(uuid, jsonb) to authenticated;

-- ─── Teacher results (FR-24, FR-26) ───────────────────────────────────────

-- One row per First attempt with its Multiple choice score. security_invoker
-- makes the caller's policies apply, and the is_teacher() filter keeps the
-- view empty for students even though they can read their own submissions.
create view public.quiz_results
with (security_invoker = true)
as
select
  s.quiz_id,
  s.id as submission_id,
  s.student_id,
  p.display_name,
  s.submitted_at,
  s.is_late,
  count(k.question_id) filter (where a.option_id = k.option_id) as mc_correct,
  count(k.question_id) as mc_total
from public.submissions s
join public.profiles p on p.id = s.student_id
left join public.submission_answers a on a.submission_id = s.id
left join public.answer_keys k on k.question_id = a.question_id
where (select public.is_teacher())
group by s.quiz_id, s.id, s.student_id, p.display_name, s.submitted_at, s.is_late;

revoke all on public.quiz_results from anon, authenticated;
grant select on public.quiz_results to authenticated;

-- ─── Storage: question images (FR-11) ─────────────────────────────────────

insert into storage.buckets (id, name, public)
values ('question-images', 'question-images', false)
on conflict (id) do nothing;

create policy "logged in users read question images" on storage.objects
  for select to authenticated
  using (bucket_id = 'question-images');

create policy "teacher uploads question images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'question-images' and (select public.is_teacher()));

create policy "teacher changes question images" on storage.objects
  for update to authenticated
  using (bucket_id = 'question-images' and (select public.is_teacher()));

create policy "teacher deletes question images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'question-images' and (select public.is_teacher()));
