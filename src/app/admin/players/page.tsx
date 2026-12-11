import { createClient } from "@/lib/supabase/server";
import { getAdminUsers } from "@/lib/queries/admin";
import { PlayersClient } from "@/app/admin/players/PlayersClient";

export const dynamic = "force-dynamic";

export default async function AdminPlayersPage() {
  const supabase = await createClient();
  const rows = await getAdminUsers(supabase);
  return <PlayersClient rows={rows} />;
}
