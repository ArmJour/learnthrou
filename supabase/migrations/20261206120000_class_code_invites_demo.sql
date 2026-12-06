-- Round 4 decisions (6 Dec 2026):
--   * Sign-up requires the Class code, checked here so it cannot be bypassed.
--   * Accounts the developer creates (Teacher, Demo account) are listed in
--     account_invites: they skip the Class code and get their role from it.
--   * The Demo account is hidden from Teacher results, cannot rename itself,
--     and every Demo submission replaces the previous one.

-- ─── Class code ───────────────────────────────────────────────────────────

create table public.class_settings (
  id boolean primary key default true check (id), -- exactly one row
  class_code text not null check (char_length(trim(class_code)) between 4 and 40),
  updated_at timestamptz not null default now()
);

insert into public.class_settings (class_code) values ('ENG10-2026');

alter table public.class_settings enable row level security;
revoke all on public.class_settings from anon, authenticated;
grant select, update (class_code, updated_at) on public.class_settings to authenticated;

create policy "teacher reads class code" on public.class_settings
  for select to authenticated using ((select public.is_teacher()));

create policy "teacher changes class code" on public.class_settings
  for update to authenticated
  using ((select public.is_teacher())) with check ((select public.is_teacher()));

-- Lets the sign-up page say "wrong class code" clearly, because Supabase
-- reports any error raised during sign-up as a generic database error.
-- Reveals nothing but yes/no; the sign-up trigger still enforces the code.
create function public.class_code_matches(p_code text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.class_settings
    where upper(trim(class_code)) = upper(trim(coalesce(p_code, '')))
  );
$$;

revoke execute on function public.class_code_matches(text) from public;
grant execute on function public.class_code_matches(text) to anon, authenticated;

-- ─── Invites for developer-created accounts ───────────────────────────────

-- Edited only from the SQL editor (no API access at all).
create table public.account_invites (
  email text primary key check (email = lower(trim(email))),
  role text not null default 'student' check (role in ('student', 'teacher')),
  is_demo boolean not null default false,
  note text,
  check (not (is_demo and role = 'teacher'))
);

alter table public.account_invites enable row level security;
revoke all on public.account_invites from anon, authenticated;

-- ─── Demo flag on profiles ────────────────────────────────────────────────

alter table public.profiles add column is_demo boolean not null default false;

-- The Demo account is shared by every visitor, so it may not rename itself.
drop policy "update own profile" on public.profiles;
create policy "update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) and not is_demo)
  with check (id = (select auth.uid()) and not is_demo);

-- ─── Sign-up rule ─────────────────────────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invite public.account_invites;
  v_code text;
begin
  select * into v_invite from public.account_invites where email = lower(trim(new.email));

  if not found then
    select class_code into v_code from public.class_settings;
    if upper(trim(coalesce(new.raw_user_meta_data ->> 'class_code', ''))) <> upper(trim(v_code)) then
      raise exception 'The class code is not right. Ask your teacher for the code.'
        using errcode = 'P0001';
    end if;
  end if;

  insert into public.profiles (id, display_name, role, is_demo)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1)),
    coalesce(v_invite.role, 'student'),
    coalesce(v_invite.is_demo, false)
  );
  return new;
end;
$$;

-- ─── Demo submissions replace the previous one ────────────────────────────

create or replace function public.submit_quiz(p_quiz_id uuid, p_answers jsonb)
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

  -- Every visitor on the shared Demo account gets a fresh First attempt.
  if exists (select 1 from public.profiles p where p.id = v_student and p.is_demo) then
    delete from public.submissions s where s.quiz_id = p_quiz_id and s.student_id = v_student;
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

-- ─── Teacher results leave out the Demo account ───────────────────────────

create or replace view public.quiz_results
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
join public.profiles p on p.id = s.student_id and not p.is_demo
left join public.submission_answers a on a.submission_id = s.id
left join public.answer_keys k on k.question_id = a.question_id
where (select public.is_teacher())
group by s.quiz_id, s.id, s.student_id, p.display_name, s.submitted_at, s.is_late;
