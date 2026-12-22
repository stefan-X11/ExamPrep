import { NextResponse } from "next/server";
import { getAuthenticatedUser, getSupabaseServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const { supabase, user } = await getAuthenticatedUser();
  if (!supabase) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  if (!user) return NextResponse.json({ error: "Sign in to view your history." }, { status: 401 });

  const { data, error } = await supabase
    .from("attempts")
    .select("id, mode, attempted_at, subjects, total, correct, answered, duration_sec, jamb")
    .eq("user_id", user.id)
    .order("attempted_at", { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ error: "Could not load your history." }, { status: 503 });
  return NextResponse.json({ attempts: data }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const { user } = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Sign in to save your attempt." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid attempt." }, { status: 400 });
  }
  const attempt = body as Record<string, unknown>;
  const id = typeof attempt.id === "string" ? attempt.id : "";
  const issueId = typeof attempt.issueId === "string" ? attempt.issueId : "";
  const mode = attempt.mode;
  const subjects = attempt.subjects;
  const total = attempt.total;
  const correct = attempt.correct;
  const answered = attempt.answered;
  const durationSec = attempt.durationSec;
  const date = attempt.date;
  const jamb = attempt.jamb;
  if (
    !/^[a-zA-Z0-9_-]{1,80}$/.test(id) ||
    !/^[0-9a-f-]{36}$/i.test(issueId) ||
    (mode !== "mock" && mode !== "practice") ||
    !Array.isArray(subjects) ||
    subjects.length < 1 ||
    subjects.length > 4 ||
    !subjects.every((subject) => typeof subject === "string" && subject.length <= 48) ||
    typeof total !== "number" ||
    !Number.isInteger(total) ||
    total < 1 ||
    total > 20 ||
    typeof correct !== "number" ||
    !Number.isInteger(correct) ||
    correct < 0 ||
    correct > total ||
    typeof answered !== "number" ||
    !Number.isInteger(answered) ||
    answered < 0 ||
    answered > total ||
    typeof durationSec !== "number" ||
    !Number.isInteger(durationSec) ||
    durationSec < 0 ||
    durationSec > 86_400 ||
    typeof date !== "number" ||
    !Number.isFinite(date) ||
    Math.abs(Date.now() - date) > 7 * 24 * 60 * 60 * 1000
  ) {
    return NextResponse.json({ error: "Invalid attempt data." }, { status: 400 });
  }
  if (jamb !== null && jamb !== undefined) {
    if (
      typeof jamb !== "object" ||
      typeof (jamb as Record<string, unknown>).score !== "number" ||
      typeof (jamb as Record<string, unknown>).max !== "number"
    ) {
      return NextResponse.json({ error: "Invalid score data." }, { status: 400 });
    }
  }

  const service = getSupabaseServiceClient();
  if (!service) {
    return NextResponse.json({ error: "Server-side Supabase service key is not configured." }, { status: 503 });
  }
  const { data: issue, error: issueError } = await service
    .from("question_issues")
    .select("question_count")
    .eq("id", issueId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (issueError) return NextResponse.json({ error: "Could not verify the issued question session." }, { status: 503 });
  if (!issue || total > issue.question_count) {
    return NextResponse.json({ error: "This attempt does not match a question session issued to your account." }, { status: 403 });
  }

  const attemptRow = {
    id,
    issue_id: issueId,
    user_id: user.id,
    mode,
    attempted_at: new Date(date).toISOString(),
    subjects,
    total,
    correct,
    answered,
    duration_sec: durationSec,
    jamb: jamb ?? null,
  };
  const { error } = await service.from("attempts").insert(attemptRow);

  if (error) {
    if (error.code === "23505") {
      const { data: existing, error: readError } = await service
        .from("attempts")
        .select("id")
        .eq("id", id)
        .eq("user_id", user.id)
        .maybeSingle();
      if (!readError && existing) return NextResponse.json({ saved: true, duplicate: true });
    }
    return NextResponse.json({ error: "Could not save your attempt." }, { status: 503 });
  }

  return NextResponse.json({ saved: true }, { status: 201 });
}
