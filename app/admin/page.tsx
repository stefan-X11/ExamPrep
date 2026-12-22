import Link from "next/link";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/AdminDashboard";
import ThemeToggle from "@/components/ThemeToggle";
import { isAdminEmail } from "@/lib/supabase/server-config";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { user } = await getAuthenticatedUser();
  if (!user) redirect("/login?next=/admin");
  if (!isAdminEmail(user.email)) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Admin access required</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">This account is not on the administrator allowlist.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <ThemeToggle />
          <Link className="btn-primary" href="/dashboard">Return to dashboard</Link>
        </div>
      </main>
    );
  }
  return <AdminDashboard />;
}
