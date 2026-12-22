import { NextResponse } from "next/server";
import { parseQuestionRequest } from "@/lib/question-request";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const subscriptionErrors = new Set(["TRIAL_EXPIRED", "TRIAL_LIMIT"]);

function groupPassageQuestions(value: unknown, subjectOrder: string[]): unknown {
  if (!value || typeof value !== "object") return value;
  const result = value as { questions?: unknown };
  if (!Array.isArray(result.questions)) return value;

  const questions: Record<string, unknown>[] = [];
  for (const subject of subjectOrder) {
    const groups = new Map<string, Record<string, unknown>[]>();
    const order: string[] = [];
    for (const raw of result.questions) {
      if (!raw || typeof raw !== "object") continue;
      const question = raw as Record<string, unknown>;
      if (question.subject !== subject) continue;
      const passageId = typeof question.passage_id === "string" ? question.passage_id : null;
      const key = passageId ? `passage:${passageId}` : `question:${String(question.id)}`;
      if (!groups.has(key)) {
        groups.set(key, []);
        order.push(key);
      }
      groups.get(key)?.push(question);
    }
    questions.push(...order.flatMap((key) =>
      (groups.get(key) ?? []).sort((a, b) => Number(a.number) - Number(b.number)),
    ));
  }
  return { ...result, questions };
}

export async function POST(request: Request) {
  const { supabase, user } = await getAuthenticatedUser();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }
  if (!user) {
    return NextResponse.json({ error: "Sign in to start a question session." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const input = parseQuestionRequest(body);
  if (!input) {
    return NextResponse.json({ error: "Invalid question-session request." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("issue_trial_questions", {
    p_mode: input.mode,
    p_subjects: input.subjects,
    p_topic: input.topic,
    p_requested_count: input.count,
  });

  if (error) {
    const code = error.message.match(/TRIAL_EXPIRED|TRIAL_LIMIT|NO_QUESTIONS_AVAILABLE|PROFILE_NOT_FOUND|INVALID_[A-Z_]+/)?.[0];
    if (code && subscriptionErrors.has(code)) {
      return NextResponse.json({ error: code }, { status: 402 });
    }
    if (code === "NO_QUESTIONS_AVAILABLE") {
      return NextResponse.json({ error: code }, { status: 404 });
    }
    if (code?.startsWith("INVALID_")) {
      return NextResponse.json({ error: code }, { status: 400 });
    }
    return NextResponse.json({ error: "Could not issue questions. Check the Supabase schema and connection." }, { status: 503 });
  }

  return NextResponse.json(groupPassageQuestions(data, input.subjects), { headers: { "Cache-Control": "private, no-store" } });
}
