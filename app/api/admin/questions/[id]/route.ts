import { NextResponse } from "next/server";
import { parseAdminQuestion } from "@/lib/admin-question";
import { getAdminContext } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteParams) {
  const admin = await getAdminContext();
  if (!admin.service) {
    const message = admin.status === 401 ? "Sign in as an administrator." : admin.status === 403 ? "Administrator access is required." : "Server-side Supabase service key is not configured.";
    return NextResponse.json({ error: message }, { status: admin.status });
  }
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  const question = parseAdminQuestion(body);
  if (!question || question.id !== id) return NextResponse.json({ error: "Question data is invalid." }, { status: 400 });

  const { data, error } = await admin.service
    .from("questions")
    .update({ ...question, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return NextResponse.json({ error: "Could not update the question." }, { status: 503 });
  if (!data) return NextResponse.json({ error: "Question not found." }, { status: 404 });
  return NextResponse.json({ saved: true });
}

export async function DELETE(_request: Request, context: RouteParams) {
  const admin = await getAdminContext();
  if (!admin.service) {
    const message = admin.status === 401 ? "Sign in as an administrator." : admin.status === 403 ? "Administrator access is required." : "Server-side Supabase service key is not configured.";
    return NextResponse.json({ error: message }, { status: admin.status });
  }
  const { id } = await context.params;
  const { data, error } = await admin.service.from("questions").delete().eq("id", id).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: "Could not delete the question." }, { status: 503 });
  if (!data) return NextResponse.json({ error: "Question not found." }, { status: 404 });
  return NextResponse.json({ deleted: true });
}
