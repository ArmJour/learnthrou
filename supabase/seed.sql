-- Sample content: the Grade 10 English course and the demo Session used for
-- the 14 December event (FR-27). Safe to run more than once.
-- Materials are not seeded: add the real slides link once the Teacher has one.

insert into public.courses (id, title) values
  ('00000000-0000-4000-8000-000000000001', 'Grade 10 English')
on conflict (id) do nothing;

insert into public.sessions (id, course_id, position, title, summary) values
  ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000001', 3,
   'Describing places', 'How descriptive texts introduce and describe a place, using the simple present tense.')
on conflict (id) do nothing;

insert into public.quizzes (id, session_id, title, deadline) values
  ('00000000-0000-4000-8000-000000000201', '00000000-0000-4000-8000-000000000101',
   'Descriptive text check', '2026-12-12 23:59:00+07')
on conflict (id) do nothing;

insert into public.questions (id, quiz_id, position, kind, prompt, passage, hint) values
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000201', 1, 'mc',
   'What is the main purpose of this text?',
   'Lake Toba is the largest volcanic lake in the world. It lies in North Sumatra and is about 100 kilometres long. In the middle of the lake sits Samosir Island, home of the Batak Toba people.',
   null),
  ('00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-000000000201', 2, 'mc',
   'Which part of a descriptive text introduces the thing being described?', null, null),
  ('00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000000201', 3, 'mc',
   'Choose the word that completes the sentence: “The Komodo dragon has ___ claws that help it dig.”', null, null),
  ('00000000-0000-4000-8000-000000000304', '00000000-0000-4000-8000-000000000201', 4, 'mc',
   'Descriptive texts usually use the simple present tense. Which sentence follows this?', null, null),
  ('00000000-0000-4000-8000-000000000305', '00000000-0000-4000-8000-000000000201', 5, 'mc',
   'Choose the word that completes the sentence: “Our school library is quiet and ___.”', null, null),
  ('00000000-0000-4000-8000-000000000306', '00000000-0000-4000-8000-000000000201', 6, 'essay',
   'Describe your favourite place at school.', null,
   'Write at least three sentences: what it looks like, what you can hear there, and why you like it.'),
  ('00000000-0000-4000-8000-000000000307', '00000000-0000-4000-8000-000000000201', 7, 'essay',
   'Describe a person you admire.', null,
   'Include how they look and what their personality is like.')
on conflict (id) do nothing;

-- Options: the first option of each question is correct (see answer_keys);
-- students see them shuffled (FR-12).
insert into public.options (id, question_id, position, text) values
  ('00000000-0000-4000-8000-000000030101', '00000000-0000-4000-8000-000000000301', 1, 'To describe a particular place'),
  ('00000000-0000-4000-8000-000000030102', '00000000-0000-4000-8000-000000000301', 2, 'To tell a story about the past'),
  ('00000000-0000-4000-8000-000000030103', '00000000-0000-4000-8000-000000000301', 3, 'To explain how a volcano erupts'),
  ('00000000-0000-4000-8000-000000030104', '00000000-0000-4000-8000-000000000301', 4, 'To persuade readers to visit Sumatra'),
  ('00000000-0000-4000-8000-000000030201', '00000000-0000-4000-8000-000000000302', 1, 'Identification'),
  ('00000000-0000-4000-8000-000000030202', '00000000-0000-4000-8000-000000000302', 2, 'Description'),
  ('00000000-0000-4000-8000-000000030203', '00000000-0000-4000-8000-000000000302', 3, 'Resolution'),
  ('00000000-0000-4000-8000-000000030204', '00000000-0000-4000-8000-000000000302', 4, 'Orientation'),
  ('00000000-0000-4000-8000-000000030301', '00000000-0000-4000-8000-000000000303', 1, 'sharp'),
  ('00000000-0000-4000-8000-000000030302', '00000000-0000-4000-8000-000000000303', 2, 'sharply'),
  ('00000000-0000-4000-8000-000000030303', '00000000-0000-4000-8000-000000000303', 3, 'sharpen'),
  ('00000000-0000-4000-8000-000000030304', '00000000-0000-4000-8000-000000000303', 4, 'sharpness'),
  ('00000000-0000-4000-8000-000000030401', '00000000-0000-4000-8000-000000000304', 1, 'Borobudur stands on a hill in Central Java.'),
  ('00000000-0000-4000-8000-000000030402', '00000000-0000-4000-8000-000000000304', 2, 'Borobudur was standing on a hill in Central Java.'),
  ('00000000-0000-4000-8000-000000030403', '00000000-0000-4000-8000-000000000304', 3, 'Borobudur will stand on a hill in Central Java.'),
  ('00000000-0000-4000-8000-000000030404', '00000000-0000-4000-8000-000000000304', 4, 'Borobudur had stood on a hill in Central Java.'),
  ('00000000-0000-4000-8000-000000030501', '00000000-0000-4000-8000-000000000305', 1, 'spacious'),
  ('00000000-0000-4000-8000-000000030502', '00000000-0000-4000-8000-000000000305', 2, 'spaciously'),
  ('00000000-0000-4000-8000-000000030503', '00000000-0000-4000-8000-000000000305', 3, 'space'),
  ('00000000-0000-4000-8000-000000030504', '00000000-0000-4000-8000-000000000305', 4, 'spacing')
on conflict (id) do nothing;

insert into public.answer_keys (question_id, option_id) values
  ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000030101'),
  ('00000000-0000-4000-8000-000000000302', '00000000-0000-4000-8000-000000030201'),
  ('00000000-0000-4000-8000-000000000303', '00000000-0000-4000-8000-000000030301'),
  ('00000000-0000-4000-8000-000000000304', '00000000-0000-4000-8000-000000030401'),
  ('00000000-0000-4000-8000-000000000305', '00000000-0000-4000-8000-000000030501')
on conflict (question_id) do nothing;
