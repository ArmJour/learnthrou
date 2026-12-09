-- Teacher results count Students only.
-- The teacher can take a Quiz to try it out; those submissions are not results.
-- Same view as before, now also joined on role = 'student'. The Demo account
-- stays excluded, and the existing grants carry over with create or replace.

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
join public.profiles p on p.id = s.student_id and p.role = 'student' and not p.is_demo
left join public.submission_answers a on a.submission_id = s.id
left join public.answer_keys k on k.question_id = a.question_id
where (select public.is_teacher())
group by s.quiz_id, s.id, s.student_id, p.display_name, s.submitted_at, s.is_late;
