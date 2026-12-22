import { NextResponse } from "next/server";
import { parseAdminQuestion } from "@/lib/admin-question";
import { getAdminContext } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const admin = await getAdminContext();
  if (!admin.service) {
    const message = admin.status === 401 ? "Sign in as an administrator." : admin.status === 403 ? "Administrator access is required." : "Server-side Supabase service key is not configured.";
    return NextResponse.json({ error: message }, { status: admin.status });
  }
  const { searchParams } = new URL(request.url);
  const subject = searchParams.get("subject");
  const rawOffset = Number(searchParams.get("offset") ?? 0);
  if (!Number.isInteger(rawOffset) || rawOffset < 0 || rawOffset > 100_000) {
    return NextResponse.json({ error: "Invalid question list offset." }, { status: 400 });
  }
  let query = admin.service.from("questions").select("*", { count: "exact" }).order("subject").order("number").range(rawOffset, rawOffset + 99);
  if (subject) query = query.eq("subject", subject);
  const { data, error, count } = await query;
  if (error) {
    console.error("Could not load admin questions:", { code: error.code, message: error.message });
    return NextResponse.json({ error: "Could not load questions. Check the Supabase service key and migration." }, { status: 503 });
  }
  return NextResponse.json({ questions: data, count: count ?? 0 }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const admin = await getAdminContext();
  if (!admin.service) {
    const message = admin.status === 401 ? "Sign in as an administrator." : admin.status === 403 ? "Administrator access is required." : "Server-side Supabase service key is not configured.";
    return NextResponse.json({ error: message }, { status: admin.status });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const question = parseAdminQuestion(body);
  if (!question) return NextResponse.json({ error: "Question data is invalid." }, { status: 400 });

  const { error } = await admin.service.from("questions").insert({
    ...question,
    updated_at: new Date().toISOString(),
  });
  if (error?.code === "23505") return NextResponse.json({ error: "A question with this ID already exists." }, { status: 409 });
  if (error) return NextResponse.json({ error: "Could not save the question." }, { status: 503 });
  return NextResponse.json({ saved: true }, { status: 201 });
}
