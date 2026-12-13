"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fromJakartaInput } from "@/lib/format";
import { embedLinkFor } from "@/lib/embed";
import { teacherForAction } from "@/lib/teacher";

// Every function here re-checks that the caller is the Teacher: a Server
// Function can be called without the page that shows it. The database policies
// refuse everyone else anyway; this check gives a clear message instead.

export type FormState = { error?: string; saved?: string };

const NOT_TEACHER: FormState = { error: "Only the teacher can do this. Log in again as the teacher." };
const FAILED = "That didn't save. Check your connection and try again.";

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

/** Fresh data everywhere: the class is small, so a full refresh is cheap. */
function refreshAll() {
  revalidatePath("/", "layout");
}

async function hasSubmissions(supabase: NonNullable<Awaited<ReturnType<typeof teacherForAction>>>, quizId: string) {
  const { count } = await supabase
    .from("submissions")
    .select("id", { count: "exact", head: true })
    .eq("quiz_id", quizId);
  return (count ?? 0) > 0;
}

/**
 * Deletes picture files. A failure leaves an unused file in storage, which
 * students can't reach, so it is logged rather than shown to the teacher.
 */
async function removeImages(supabase: NonNullable<Awaited<ReturnType<typeof teacherForAction>>>, paths: string[]) {
  if (!paths.length) return;
  const { data, error } = await supabase.storage.from("question-images").remove(paths);
  if (error || (data?.length ?? 0) < paths.length) {
    console.error("Question pictures not removed", { paths, removed: data?.length ?? 0, error: error?.message });
  }
}

// ─── Sessions ─────────────────────────────────────────────────────────────

export async function saveSession(sessionId: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;

  const position = Number(text(fd, "position"));
  const title = text(fd, "title");
  const summary = text(fd, "summary");
  if (!Number.isInteger(position) || position < 1 || position > 999) {
    return { error: "Enter the session number as a whole number, for example 4." };
  }
  if (!title) return { error: "Give the session a title." };
  if (title.length > 120) return { error: "Keep the title under 120 characters." };

  if (sessionId) {
    const { error } = await supabase
      .from("sessions")
      .update({ position, title, summary: summary || null })
      .eq("id", sessionId);
    if (error) return { error: error.code === "23505" ? `There is already a Session ${position}. Choose another number.` : FAILED };
    refreshAll();
    return { saved: "Session saved." };
  }

  const { data: course } = await supabase.from("courses").select("id").order("created_at").limit(1).maybeSingle();
  if (!course) return { error: "There is no course yet. Ask the developer to add one." };

  const { data, error } = await supabase
    .from("sessions")
    .insert({ course_id: course.id, position, title, summary: summary || null })
    .select("id")
    .single();
  if (error || !data) {
    return { error: error?.code === "23505" ? `There is already a Session ${position}. Choose another number.` : FAILED };
  }
  refreshAll();
  redirect(`/teacher/sessions/${data.id}`);
}

export async function deleteSession(sessionId: string): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;

  const { data: quiz } = await supabase.from("quizzes").select("id").eq("session_id", sessionId).maybeSingle();
  if (quiz && (await hasSubmissions(supabase, quiz.id))) {
    return { error: "Students have already submitted this session's quiz, so it can't be deleted. Their answers would be lost." };
  }
  const images = quiz ? await questionImages(supabase, quiz.id) : [];

  const { error } = await supabase.from("sessions").delete().eq("id", sessionId);
  if (error) return { error: FAILED };
  await removeImages(supabase, images);
  refreshAll();
  redirect("/teacher/sessions");
}

// ─── Slides ───────────────────────────────────────────────────────────────

export async function addMaterial(sessionId: string, _prev: FormState, fd: FormData): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;

  const title = text(fd, "title");
  if (!title) return { error: "Give the slides a title, for example “Lesson slides”." };
  const link = await embedLinkFor(text(fd, "url"));
  if ("error" in link) return { error: link.error };
  const url = link.url;

  const { data: last } = await supabase
    .from("materials")
    .select("position")
    .eq("session_id", sessionId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase
    .from("materials")
    .insert({ session_id: sessionId, title, url, kind: "slides", position: (last?.position ?? 0) + 1 });
  if (error) return { error: FAILED };
  refreshAll();
  return { saved: "Slides added." };
}

export async function deleteMaterial(materialId: string): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;
  const { error } = await supabase.from("materials").delete().eq("id", materialId);
  if (error) return { error: FAILED };
  refreshAll();
  return {};
}

export async function moveItem(kind: "material" | "question", id: string, up: boolean): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;
  const { error } = await supabase.rpc("move_item", { p_kind: kind, p_id: id, p_up: up });
  if (error) return { error: FAILED };
  refreshAll();
  return {};
}

// ─── Quiz ─────────────────────────────────────────────────────────────────

export async function saveQuiz(sessionId: string, quizId: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;

  const title = text(fd, "title");
  const deadline = fromJakartaInput(text(fd, "deadline"));
  if (!title) return { error: "Give the quiz a title." };
  if (!deadline) return { error: "Choose the deadline date and time." };

  const { error } = quizId
    ? await supabase.from("quizzes").update({ title, deadline }).eq("id", quizId)
    : await supabase.from("quizzes").insert({ session_id: sessionId, title, deadline });
  if (error) return { error: error.code === "23505" ? "This session already has a quiz." : FAILED };
  refreshAll();
  return { saved: quizId ? "Quiz saved." : "Quiz created. Now add its questions." };
}

export async function deleteQuiz(quizId: string): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;
  if (await hasSubmissions(supabase, quizId)) {
    return { error: "Students have already submitted this quiz, so it can't be deleted. Their answers would be lost." };
  }
  const images = await questionImages(supabase, quizId);
  const { error } = await supabase.from("quizzes").delete().eq("id", quizId);
  if (error) return { error: FAILED };
  await removeImages(supabase, images);
  refreshAll();
  return {};
}

// ─── Questions ────────────────────────────────────────────────────────────

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

async function questionImages(supabase: NonNullable<Awaited<ReturnType<typeof teacherForAction>>>, quizId: string) {
  const { data } = await supabase.from("questions").select("image_path").eq("quiz_id", quizId);
  return (data ?? []).map((q) => q.image_path as string | null).filter((p): p is string => Boolean(p));
}

export async function saveQuestion(
  sessionId: string,
  quizId: string,
  questionId: string | null,
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;

  const kind = text(fd, "kind");
  if (kind !== "mc" && kind !== "essay") return { error: FAILED };

  const optionIds = fd.getAll("option_id").map(String);
  const optionTexts = fd.getAll("option_text").map((v) => String(v).trim());
  const options = optionTexts.map((t, i) => ({ id: optionIds[i] || null, text: t }));
  const correct = fd.get("correct") === null ? null : Number(fd.get("correct"));

  // Friendly checks first; save_question() enforces the same rules.
  if (!text(fd, "prompt")) return { error: "Write the question." };
  if (kind === "mc") {
    if (options.length < 2) return { error: "Add at least two options." };
    if (options.some((o) => !o.text)) return { error: "Every option needs some text. Remove the empty ones." };
    if (correct === null || !Number.isInteger(correct) || correct < 0 || correct >= options.length) {
      return { error: "Choose which option is correct." };
    }
  }

  // The picture (FR-11). Alt text is required (NFR-04); the database checks it too.
  const { data: existing } = questionId
    ? await supabase.from("questions").select("image_path").eq("id", questionId).maybeSingle()
    : { data: null };
  const oldPath = (existing?.image_path as string | null) ?? null;
  const file = fd.get("image");
  const hasNewFile = file instanceof File && file.size > 0;
  const removeImage = fd.get("remove_image") === "on";
  const imageAlt = text(fd, "image_alt");

  let imagePath: string | null = removeImage ? null : oldPath;
  let uploaded: string | null = null;
  if (hasNewFile) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return { error: "The picture must be a JPG, PNG, WebP or GIF." };
    if (file.size > MAX_IMAGE_BYTES) return { error: "The picture is too large. Use one under 4 MB." };
    if (!imageAlt) return { error: "Describe the picture for students who can't see it." };
    uploaded = `${quizId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("question-images").upload(uploaded, file, { contentType: file.type });
    if (error) return { error: "The picture didn't upload. Try again, or try a smaller picture." };
    imagePath = uploaded;
  }
  if (imagePath && !imageAlt) return { error: "Describe the picture for students who can't see it." };

  const { error } = await supabase.rpc("save_question", {
    p_quiz_id: quizId,
    p_question_id: questionId,
    p_kind: kind,
    p_prompt: text(fd, "prompt"),
    p_passage: text(fd, "passage"),
    p_hint: text(fd, "hint"),
    p_image_path: imagePath,
    p_image_alt: imagePath ? imageAlt : null,
    p_options: kind === "mc" ? options : [],
    p_correct: kind === "mc" ? correct : null,
  });

  if (error) {
    if (uploaded) await removeImages(supabase, [uploaded]);
    // Messages raised by save_question() are written for the teacher.
    const known = ["22023", "23503"].includes(error.code ?? "");
    return { error: known ? error.message : FAILED };
  }

  if (oldPath && oldPath !== imagePath) await removeImages(supabase, [oldPath]);
  refreshAll();
  redirect(`/teacher/sessions/${sessionId}#quiz`);
}

export async function deleteQuestion(questionId: string): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;

  const { data: question } = await supabase
    .from("questions")
    .select("quiz_id, image_path")
    .eq("id", questionId)
    .maybeSingle();
  if (!question) return {};
  if (await hasSubmissions(supabase, question.quiz_id)) {
    return { error: "Students have already submitted this quiz, so questions can't be removed. You can still edit them." };
  }
  const { error } = await supabase.from("questions").delete().eq("id", questionId);
  if (error) return { error: FAILED };
  if (question.image_path) await removeImages(supabase, [question.image_path]);
  refreshAll();
  return {};
}

// ─── Class code ───────────────────────────────────────────────────────────

export async function saveClassCode(_prev: FormState, fd: FormData): Promise<FormState> {
  const supabase = await teacherForAction();
  if (!supabase) return NOT_TEACHER;

  const code = text(fd, "class_code").toUpperCase();
  if (code.length < 4 || code.length > 40) return { error: "The class code needs 4 to 40 characters." };
  if (/\s/.test(code)) return { error: "Leave out spaces, so students can type it easily." };

  const { error } = await supabase
    .from("class_settings")
    .update({ class_code: code, updated_at: new Date().toISOString() })
    .eq("id", true);
  if (error) return { error: FAILED };
  refreshAll();
  return { saved: `Saved. New students now sign up with ${code}.` };
}
