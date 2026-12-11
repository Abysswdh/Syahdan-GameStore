import { createClient } from "@/lib/supabase/server";
import {
  ReviewsAdminClient,
  type AdminReviewRow,
} from "@/app/admin/reviews/ReviewsAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const supabase = await createClient();
  const [reviewsRes, profilesRes, gamesRes] = await Promise.all([
    supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("users").select("user_id, username"),
    supabase.from("games").select("game_id, game_name"),
  ]);

  const playerMap = new Map<number, string>();
  for (const p of profilesRes.data ?? []) {
    playerMap.set(p.user_id, p.username);
  }
  const gameMap = new Map<number, string>();
  for (const g of gamesRes.data ?? []) {
    gameMap.set(g.game_id, g.game_name);
  }

  const rows: AdminReviewRow[] = (reviewsRes.data ?? []).map((r) => ({
    review_id: r.review_id,
    user_id: r.user_id,
    game_id: r.game_id,
    username: playerMap.get(r.user_id) ?? `Pemain #${r.user_id}`,
    game_name: gameMap.get(r.game_id) ?? `Game #${r.game_id}`,
    is_recommended: r.is_recommended,
    comment: r.comment,
    created_at: r.created_at,
  }));

  return <ReviewsAdminClient rows={rows} />;
}
