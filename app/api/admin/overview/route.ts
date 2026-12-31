import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAdminContext();
  if (!admin.service) {
    const message = admin.status === 401 ? "Sign in as an administrator." : admin.status === 403 ? "Administrator access is required." : "Server-side Supabase service key is not configured.";
    return NextResponse.json({ error: message }, { status: admin.status });
  }

  const [profiles, userRows, activeTrials, expiredTrials, attempts, attemptRows, questions] = await Promise.all([
    admin.service.from("profiles").select("id", { count: "exact", head: true }),
    admin.service.from("profiles").select("id, email, full_name, account_type, created_at, trial_ends_at, trial_questions_reserved").order("created_at", { ascending: false }).limit(100),
    admin.service.from("profiles").select("id", { count: "exact", head: true }).gt("trial_ends_at", new Date().toISOString()),
    admin.service.from("profiles").select("id", { count: "exact", head: true }).lte("trial_ends_at", new Date().toISOString()),
    admin.service.from("attempts").select("id", { count: "exact", head: true }),
    admin.service.from("attempts").select("id, user_id, mode, attempted_at, subjects, total, correct").order("attempted_at", { ascending: false }).limit(100),
    admin.service.from("questions").select("id", { count: "exact", head: true }),
  ]);
  const failure = [profiles, userRows, activeTrials, expiredTrials, attempts, attemptRows, questions].find((result) => result.error);
  if (failure?.error) {
    console.error("Could not load admin overview:", { code: failure.error.code, message: failure.error.message });
    return NextResponse.json({ error: "Could not load admin overview. Check the Supabase service key and migration." }, { status: 503 });
  }

  return NextResponse.json({
    users: profiles.count ?? 0,
    activeTrials: activeTrials.count ?? 0,
    expiredTrials: expiredTrials.count ?? 0,
    attempts: attempts.count ?? 0,
    questions: questions.count ?? 0,
    usersList: userRows.data,
    recentAttempts: attemptRows.data,
  }, { headers: { "Cache-Control": "private, no-store" } });
}
