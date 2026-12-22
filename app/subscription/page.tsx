import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function SubscriptionDraftPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center gap-5 px-4 py-10">
      <div className="flex items-center justify-between gap-3">
        <Link href="/dashboard" className="text-sm font-semibold text-brand-700 dark:text-brand-200">← Back to dashboard</Link>
        <ThemeToggle />
      </div>
      <section className="card space-y-4 text-center">
        <p className="text-sm font-bold uppercase tracking-wide text-brand-700 dark:text-brand-200">Subscription page draft</p>
        <h1 className="text-3xl font-extrabold">Keep your preparation going</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Your free trial includes 7 days and up to 20 questions. Subscription plans and payment are not available yet.
        </p>
        <div className="rounded-xl border border-dashed border-slate-300 p-5 text-left dark:border-slate-700">
          <h2 className="font-bold">Subscription plans</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Plan names, features, and pricing will be added when billing is ready. No payment will be collected from this page.</p>
        </div>
        <Link href="/" className="btn-ghost">Return to exam dashboard</Link>
      </section>
    </main>
  );
}
