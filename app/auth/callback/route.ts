import { NextResponse } from "next/server";
import { isNigerianState } from "@/lib/nigerian-states";
import { getSupabaseServerClient, getSupabaseServiceClient } from "@/lib/supabase/server";

const ACCOUNT_TYPES = new Set(["student", "school", "ict_center", "training_center"]);

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNextPath(url.searchParams.get("next"));
  const accountType = url.searchParams.get("account_type");
  const state = url.searchParams.get("registration_state");
  const supabase = await getSupabaseServerClient();

  if (!code || !supabase) {
    return NextResponse.redirect(new URL("/login?error=auth_unavailable", url.origin));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL("/login?error=auth_callback_failed", url.origin));
  }

  if ((accountType && ACCOUNT_TYPES.has(accountType)) || isNigerianState(state)) {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    const service = getSupabaseServiceClient();
    if (userError || !userData.user || !service) {
      return NextResponse.redirect(new URL("/login?error=auth_unavailable", url.origin));
    }
    const profile = {
      ...(accountType && ACCOUNT_TYPES.has(accountType) ? { account_type: accountType } : {}),
      ...(isNigerianState(state) ? { state } : {}),
    };
    const { error: profileError } = await service.from("profiles").update(profile).eq("id", userData.user.id);
    if (profileError) {
      return NextResponse.redirect(new URL("/login?error=auth_callback_failed", url.origin));
    }
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
