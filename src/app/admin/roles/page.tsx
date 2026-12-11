import { createClient } from "@/lib/supabase/server";
import { getAdminRoles } from "@/lib/queries/admin";
import { RolesAdminClient } from "@/app/admin/roles/RolesAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminRolesPage() {
  const supabase = await createClient();
  const rows = await getAdminRoles(supabase);
  return <RolesAdminClient rows={rows} />;
}
