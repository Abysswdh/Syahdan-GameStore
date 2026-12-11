import { createClient } from "@/lib/supabase/server";
import { getAdminDevelopers } from "@/lib/queries/admin";
import { DevelopersClient } from "@/app/admin/developers/DevelopersClient";

export const dynamic = "force-dynamic";

export default async function AdminDevelopersPage() {
  const supabase = await createClient();
  const rows = await getAdminDevelopers(supabase);
  return <DevelopersClient rows={rows} />;
}
