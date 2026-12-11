import { createClient } from "@/lib/supabase/server";
import type { Developer, Genre, Publisher } from "@/types/database";
import {
  GamesAdminClient,
  type AdminGameRow,
} from "@/app/admin/games/GamesAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminGamesPage() {
  const supabase = await createClient();
  const [gamesRes, devsRes, pubsRes, genresRes] = await Promise.all([
    supabase
      .from("games")
      .select(
        "*, developers(developer_name), publishers(publisher_name), game_genres(genre_id, genres(genre_name))"
      )
      .order("game_id", { ascending: false }),
    supabase.from("developers").select("*").order("developer_name"),
    supabase.from("publishers").select("*").order("publisher_name"),
    supabase.from("genres").select("*").order("genre_name"),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows: AdminGameRow[] = (gamesRes.data ?? []).map((g: any) => ({
    game_id: g.game_id,
    publisher_id: g.publisher_id,
    developer_id: g.developer_id,
    game_name: g.game_name,
    description: g.description,
    release_date: g.release_date,
    price: Number(g.price ?? 0),
    is_active: g.is_active,
    developer_name: g.developers?.developer_name ?? "-",
    publisher_name: g.publishers?.publisher_name ?? "-",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    genre_ids: (g.game_genres ?? []).map((gg: any) => gg.genre_id),
    genre_names: (g.game_genres ?? [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((gg: any) => gg.genres?.genre_name)
      .filter(Boolean),
  }));

  return (
    <GamesAdminClient
      rows={rows}
      developers={(devsRes.data ?? []) as Developer[]}
      publishers={(pubsRes.data ?? []) as Publisher[]}
      genres={(genresRes.data ?? []) as Genre[]}
    />
  );
}
