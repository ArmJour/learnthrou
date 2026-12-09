-- Teacher content editing (FR-05, FR-06, FR-10, FR-14, FR-17, FR-21, NFR-03).
--
-- Both functions are security invoker: they run with the caller's own rights,
-- so the existing "teacher writes" policies decide what they may change. The
-- explicit is_teacher() check only turns a silent no-op into a clear error.

-- ─── Saving a Question in one step ────────────────────────────────────────

-- Creates or updates a Question with its options and, for Multiple choice,
-- its answer key, so a question can never be left half-saved without a key.
--   p_question_id null  → new Question at the end of the Quiz
--   p_options           → [{ "id": "<uuid or null>", "text": "..." }, ...] in display order
--   p_correct           → index into p_options of the one correct option
-- An existing question keeps its kind. Options a Student already chose cannot
-- be removed, so recorded First attempts never lose an answer (NFR-07).
create function public.save_question(
  p_quiz_id uuid,
  p_question_id uuid,
  p_kind text,
  p_prompt text,
  p_passage text,
  p_hint text,
  p_image_path text,
  p_image_alt text,
  p_options jsonb,
  p_correct int
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid := p_question_id;
  v_kind text := p_kind;
  v_keep uuid[];
  v_option jsonb;
  v_option_id uuid;
  v_correct uuid;
  v_i int := 0;
begin
  if not public.is_teacher() then
    raise exception 'Only the teacher can change questions.' using errcode = '42501';
  end if;

  if nullif(trim(p_prompt), '') is null then
    raise exception 'Write the question.' using errcode = '22023';
  end if;

  if v_id is null then
    if v_kind not in ('mc', 'essay') then
      raise exception 'Unknown question kind.' using errcode = '22023';
    end if;
    insert into public.questions (quiz_id, position, kind, prompt, passage, hint, image_path, image_alt)
    values (
      p_quiz_id,
      coalesce((select max(position) from public.questions where quiz_id = p_quiz_id), 0) + 1,
      v_kind,
      trim(p_prompt),
      nullif(trim(p_passage), ''),
      case when v_kind = 'essay' then nullif(trim(p_hint), '') end,
      nullif(p_image_path, ''),
      nullif(trim(p_image_alt), '')
    )
    returning id into v_id;
  else
    update public.questions q
    set prompt = trim(p_prompt),
        passage = nullif(trim(p_passage), ''),
        hint = case when q.kind = 'essay' then nullif(trim(p_hint), '') end,
        image_path = nullif(p_image_path, ''),
        image_alt = nullif(trim(p_image_alt), '')
    where q.id = v_id and q.quiz_id = p_quiz_id
    returning q.kind into v_kind;
    if not found then
      raise exception 'Question not found.' using errcode = 'P0002';
    end if;
  end if;

  if v_kind = 'essay' then
    return v_id;
  end if;

  -- Multiple choice: 2 to 6 options, each with text, exactly one correct.
  if jsonb_typeof(p_options) <> 'array'
     or jsonb_array_length(p_options) < 2
     or jsonb_array_length(p_options) > 6 then
    raise exception 'A multiple choice question needs 2 to 6 options.' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(p_options) o where nullif(trim(o ->> 'text'), '') is null) then
    raise exception 'Every option needs some text.' using errcode = '22023';
  end if;
  if p_correct is null or p_correct < 0 or p_correct >= jsonb_array_length(p_options) then
    raise exception 'Choose the correct option.' using errcode = '22023';
  end if;

  select coalesce(array_agg((o ->> 'id')::uuid), '{}')
  into v_keep
  from jsonb_array_elements(p_options) o
  where nullif(o ->> 'id', '') is not null;

  if exists (
    select 1
    from public.submission_answers a
    join public.options o on o.id = a.option_id
    where o.question_id = v_id and not (o.id = any (v_keep))
  ) then
    raise exception 'A student already chose an option you removed. Keep it, or change its text instead.'
      using errcode = '23503';
  end if;

  delete from public.options o where o.question_id = v_id and not (o.id = any (v_keep));

  -- Move kept options out of the way so new positions never collide.
  update public.options o set position = -o.position - 1000 where o.question_id = v_id;

  for v_option in select * from jsonb_array_elements(p_options) loop
    v_i := v_i + 1;
    if nullif(v_option ->> 'id', '') is null then
      insert into public.options (question_id, position, text)
      values (v_id, v_i, trim(v_option ->> 'text'))
      returning id into v_option_id;
    else
      update public.options o
      set position = v_i, text = trim(v_option ->> 'text')
      where o.id = (v_option ->> 'id')::uuid and o.question_id = v_id
      returning o.id into v_option_id;
      if v_option_id is null then
        raise exception 'Option not found.' using errcode = 'P0002';
      end if;
    end if;
    if v_i - 1 = p_correct then
      v_correct := v_option_id;
    end if;
  end loop;

  insert into public.answer_keys (question_id, option_id)
  values (v_id, v_correct)
  on conflict (question_id) do update set option_id = excluded.option_id;

  return v_id;
end;
$$;

revoke execute on function public.save_question(uuid, uuid, text, text, text, text, text, text, jsonb, int) from public, anon;
grant execute on function public.save_question(uuid, uuid, text, text, text, text, text, text, jsonb, int) to authenticated;

-- ─── Moving slides and questions up or down ───────────────────────────────

-- Swaps an item with its neighbour in display order. Positions are unique per
-- parent, so the swap goes through a temporary position inside one transaction.
create function public.move_item(p_kind text, p_id uuid, p_up boolean)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_table text;
  v_parent text;
  v_parent_id uuid;
  v_pos int;
  v_other uuid;
  v_other_pos int;
begin
  if not public.is_teacher() then
    raise exception 'Only the teacher can reorder content.' using errcode = '42501';
  end if;

  case p_kind
    when 'material' then v_table := 'materials'; v_parent := 'session_id';
    when 'question' then v_table := 'questions'; v_parent := 'quiz_id';
    else raise exception 'Unknown kind.' using errcode = '22023';
  end case;

  execute format('select %I, position from public.%I where id = $1', v_parent, v_table)
    into v_parent_id, v_pos using p_id;
  if v_parent_id is null then
    raise exception 'Not found.' using errcode = 'P0002';
  end if;

  execute format(
    'select id, position from public.%I where %I = $1 and position %s $2 order by position %s limit 1',
    v_table, v_parent,
    case when p_up then '<' else '>' end,
    case when p_up then 'desc' else 'asc' end
  ) into v_other, v_other_pos using v_parent_id, v_pos;
  if v_other is null then
    return; -- already first or last
  end if;

  execute format('update public.%I set position = $1 where id = $2', v_table) using -v_pos - 1000, p_id;
  execute format('update public.%I set position = $1 where id = $2', v_table) using v_pos, v_other;
  execute format('update public.%I set position = $1 where id = $2', v_table) using v_other_pos, p_id;
end;
$$;

revoke execute on function public.move_item(text, uuid, boolean) from public, anon;
grant execute on function public.move_item(text, uuid, boolean) to authenticated;
