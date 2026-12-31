import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteParams) {
  const admin = await getAdminContext();
  if (!admin.service) {
    const message = admin.status === 401 ? "Sign in as an administrator." : admin.status === 403 ? "Administrator access is required." : "Server-side Supabase service key is not configured.";
    return NextResponse.json({ error: message }, { status: admin.status });
  }

  const { id } = await context.params;
  const trialEndsAt = new Date(Date.now() + 7 * 86_400_000).toISOString();
  const { data, error } = await admin.service
    .from("profiles")
    .update({
      trial_ends_at: trialEndsAt,
      trial_questions_reserved: 0,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Could not reset admin user trial:", { code: error.code, message: error.message });
    return NextResponse.json({ error: "Could not reset the user trial." }, { status: 503 });
  }
  if (!data) return NextResponse.json({ error: "User not found." }, { status: 404 });

  return NextResponse.json({
    reset: true,
    trialEndsAt,
    questionsRemaining: 20,
  }, { headers: { "Cache-Control": "private, no-store" } });
}
