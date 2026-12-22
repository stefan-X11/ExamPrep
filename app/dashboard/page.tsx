import { redirect } from "next/navigation";
import AccountDashboard from "@/components/AccountDashboard";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { user } = await getAuthenticatedUser();
  if (!user) redirect("/login?next=/dashboard");
  return <AccountDashboard />;
}
