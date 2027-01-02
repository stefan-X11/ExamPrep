"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { NIGERIAN_STATES, type NigerianState } from "@/lib/nigerian-states";
import { getPublicSupabaseConfig } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

const ACCOUNT_TYPES = [
  ["student", "Student"],
  ["school", "School"],
  ["ict_center", "Computer / ICT center"],
  ["training_center", "Training center"],
] as const;

const ERROR_MESSAGES: Record<string, string> = {
  auth_unavailable: "Sign-in is unavailable until Supabase is configured.",
  auth_callback_failed: "Sign-in could not be completed. Please try again.",
};

function secureRandomIndex(max: number): number {
  const range = 0x1_0000_0000;
  const limit = Math.floor(range / max) * max;
  const random = new Uint32Array(1);
  do {
    window.crypto.getRandomValues(random);
  } while (random[0] >= limit);
  return random[0] % max;
}

function generatePassword(): string {
  const characterGroups = [
    "ABCDEFGHJKLMNPQRSTUVWXYZ",
    "abcdefghijkmnopqrstuvwxyz",
    "23456789",
    "!@#$%&*-_+=",
  ];
  const allCharacters = characterGroups.join("");
  const characters = characterGroups.map((group) => group[secureRandomIndex(group.length)]);

  while (characters.length < 20) {
    characters.push(allCharacters[secureRandomIndex(allCharacters.length)]);
  }
  for (let index = characters.length - 1; index > 0; index--) {
    const swapIndex = secureRandomIndex(index + 1);
    [characters[index], characters[swapIndex]] = [characters[swapIndex], characters[index]];
  }

  return characters.join("");
}

export default function LoginPage() {
  const [registering, setRegistering] = useState(true);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [accountType, setAccountType] = useState<(typeof ACCOUNT_TYPES)[number][0]>("student");
  const [state, setState] = useState<NigerianState | "">("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState(false);
  useEffect(() => { setConfigured(!!getPublicSupabaseConfig()); }, []);
  const [providerError, setProviderError] = useState<string | null>(null);

  useEffect(() => {
    setProviderError(new URLSearchParams(window.location.search).get("error"));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (registering && fullName.trim().length === 0) {
      setMessage("Enter your full name.");
      return;
    }
    if (registering && !state) {
      setMessage("Select your state.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setMessage("Authentication is not configured. Set the Supabase URL and public key to enable sign-in.");
      return;
    }

    setBusy(true);
    setMessage("");
    const next = new URLSearchParams(window.location.search).get("next");
    const redirectTo = new URL("/auth/callback", window.location.origin);
    if (next?.startsWith("/") && !next.startsWith("//")) redirectTo.searchParams.set("next", next);

    const result = registering
      ? await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { account_type: accountType, full_name: fullName.trim(), state },
            emailRedirectTo: redirectTo.toString(),
          },
        })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password });

    setBusy(false);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (registering && !result.data.session) {
      setMessage("Check your email and open the confirmation link. After you confirm, you will be signed in and redirected to your dashboard automatically. Your 7-day trial starts when your account is created.");
      return;
    }
    window.location.assign(next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
  }

  async function signInWith(provider: "google" | "apple") {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setMessage("Authentication is not configured. Set the Supabase URL and public key to enable sign-in.");
      return;
    }
    setBusy(true);
    setMessage("");
    const next = new URLSearchParams(window.location.search).get("next");
    const callback = new URL("/auth/callback", window.location.origin);
    if (next?.startsWith("/") && !next.startsWith("//")) callback.searchParams.set("next", next);
    if (registering) {
      callback.searchParams.set("account_type", accountType);
      if (state) callback.searchParams.set("registration_state", state);
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: callback.toString() },
    });
    setBusy(false);
    if (error) setMessage(error.message);
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-5 px-4 py-8">
      <header className="space-y-1 text-center">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold text-brand-700 dark:text-brand-200">← ExamReady NG</Link>
          <ThemeToggle />
        </div>
        <h1 className="mt-3 text-3xl font-extrabold">{registering ? "Create your account" : "Welcome back"}</h1>
        <p className="text-slate-600 dark:text-slate-400">
          {registering ? "Start your 7-day trial with up to 20 questions." : "Sign in to continue your exam preparation."}
        </p>
      </header>

      <section className="card space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className={registering ? "btn-primary" : "btn-ghost"} onClick={() => { setRegistering(true); setPasswordVisible(false); setMessage(""); }}>
            Register
          </button>
          <button type="button" className={!registering ? "btn-primary" : "btn-ghost"} onClick={() => { setRegistering(false); setPasswordVisible(false); setMessage(""); }}>
            Log in
          </button>
        </div>

        <form className="space-y-3" onSubmit={submit}>
          {registering && (
            <label className="block space-y-1">
              <span className="text-sm font-semibold">I am registering as</span>
              <select className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-950" value={accountType} onChange={(event) => setAccountType(event.target.value as typeof accountType)}>
                {ACCOUNT_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          )}
          {registering && (
            <label className="block space-y-1">
              <span className="text-sm font-semibold">Full name</span>
              <input autoComplete="name" type="text" required maxLength={120} pattern={".*\\S.*"} title="Enter your full name." className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-950" value={fullName} onChange={(event) => setFullName(event.target.value)} />
            </label>
          )}
          {registering && (
            <label className="block space-y-1">
              <span className="text-sm font-semibold">State</span>
              <select
                autoComplete="address-level1"
                required
                value={state}
                onChange={(event) => setState(event.target.value as NigerianState | "")}
                className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">Select your state</option>
                {NIGERIAN_STATES.map((stateName) => <option key={stateName} value={stateName}>{stateName}</option>)}
              </select>
            </label>
          )}
          <label className="block space-y-1">
            <span className="text-sm font-semibold">Email</span>
            <input autoComplete="email" type="email" required className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-950" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="block space-y-1">
            <span className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">Password</span>
              {registering && (
                <button
                  type="button"
                  className="text-sm font-semibold text-brand-700 underline-offset-2 hover:underline dark:text-brand-200"
                  onClick={() => {
                    setPassword(generatePassword());
                    setPasswordVisible(true);
                    setMessage("");
                  }}
                >
                  Generate password
                </button>
              )}
            </span>
            <input autoComplete={registering ? "new-password" : "current-password"} type={registering && passwordVisible ? "text" : "password"} minLength={8} required className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-950" value={password} onChange={(event) => setPassword(event.target.value)} />
            {registering && passwordVisible && <span className="block text-xs text-slate-600 dark:text-slate-400">Save this generated password before continuing.</span>}
          </label>
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? "Please wait…" : registering ? "Create account" : "Log in"}
          </button>
        </form>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          <span>or continue with</span>
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" disabled={busy || !configured} onClick={() => signInWith("google")}>Google</button>
          <button type="button" className="btn-ghost" disabled={busy || !configured} onClick={() => signInWith("apple")}>Apple</button>
        </div>
        {!configured && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
            Supabase is not configured. Set the required environment variables and enable Google/Apple providers in your Supabase project before using these sign-in options.
          </p>
        )}
        {message && <p role="status" className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800">{message}</p>}
        {!message && providerError && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-100">
            {ERROR_MESSAGES[providerError] ?? "Sign-in failed. Please try again."}
          </p>
        )}
      </section>
    </main>
  );
}
