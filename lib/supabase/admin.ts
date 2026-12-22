import { isAdminEmail } from "./server-config";
import { getAuthenticatedUser, getSupabaseServiceClient } from "./server";

export async function getAdminContext() {
  const { user } = await getAuthenticatedUser();
  if (!user) return { user: null, service: null, status: 401 as const };
  if (!isAdminEmail(user.email)) return { user, service: null, status: 403 as const };
  const service = getSupabaseServiceClient();
  if (!service) return { user, service: null, status: 503 as const };
  return { user, service, status: 200 as const };
}
