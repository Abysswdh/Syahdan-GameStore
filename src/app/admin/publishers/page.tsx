import { createClient } from "@/lib/supabase/server";
import { getAdminPublishers } from "@/lib/queries/admin";
import { PublishersClient } from "@/app/admin/publishers/PublishersClient";

export const dynamic = "force-dynamic";

export default async function AdminPublishersPage() {
  const supabase = await createClient();
  const rows = await getAdminPublishers(supabase);
  return <PublishersClient rows={rows} />;
}
