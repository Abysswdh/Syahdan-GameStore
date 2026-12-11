import { createClient } from "@/lib/supabase/server";
import {
  PicturesAdminClient,
  type AdminPictureRow,
} from "@/app/admin/pictures/PicturesAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPicturesPage() {
  const supabase = await createClient();
  const [picsRes, gamesRes] = await Promise.all([
    supabase
      .from("game_pictures")
      .select("*")
      .order("picture_id", { ascending: false }),
    supabase.from("games").select("game_id, game_name").order("game_name"),
  ]);

  const gameMap = new Map<number, string>();
  for (const g of gamesRes.data ?? []) {
    gameMap.set(g.game_id, g.game_name);
  }

  const rows: AdminPictureRow[] = (picsRes.data ?? []).map((p) => ({
    picture_id: p.picture_id,
    game_id: p.game_id,
    picture_url: p.picture_url,
    picture_type: p.picture_type,
    is_primary: Boolean(p.is_primary),
    game_name: gameMap.get(p.game_id) ?? `Game #${p.game_id}`,
  }));

  return <PicturesAdminClient rows={rows} games={gamesRes.data ?? []} />;
}
