import { createClient } from "@/lib/supabase/server";
import {
  FriendshipsAdminClient,
  type AdminFriendshipRow,
} from "@/app/admin/friendships/FriendshipsAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminFriendshipsPage() {
  const supabase = await createClient();
  const [friendRes, profilesRes] = await Promise.all([
    supabase
      .from("friendships")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("users").select("user_id, username"),
  ]);

  const playerMap = new Map<number, string>();
  for (const p of profilesRes.data ?? []) {
    playerMap.set(p.user_id, p.username);
  }

  const rows: AdminFriendshipRow[] = (friendRes.data ?? []).map((f) => ({
    requester_id: f.requester_id,
    addressee_id: f.addressee_id,
    requester_name:
      playerMap.get(f.requester_id) ?? `Pemain #${f.requester_id}`,
    addressee_name:
      playerMap.get(f.addressee_id) ?? `Pemain #${f.addressee_id}`,
    status: f.status,
    created_at: f.created_at,
  }));

  return <FriendshipsAdminClient rows={rows} />;
}
