import { NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/supabase/server-config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const { supabase, user } = await getAuthenticatedUser();
  if (!supabase) {
    return NextResponse.json({ configured: false, authenticated: false }, { status: 503 });
  }
  if (!user) {
    return NextResponse.json({ configured: true, authenticated: false }, { status: 401 });
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, account_type, created_at, trial_ends_at, trial_questions_reserved")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) {
    return NextResponse.json({ error: "Account data is unavailable. Check the Supabase migration." }, { status: 503 });
  }

  return NextResponse.json({
    configured: true,
    authenticated: true,
    email: user.email,
    isAdmin: isAdminEmail(user.email),
    profile,
    questionsRemaining: Math.max(0, 20 - profile.trial_questions_reserved),
    trialExpired: Date.now() >= new Date(profile.trial_ends_at).getTime(),
  });
}
