import type { SupabaseClient } from "@supabase/supabase-js";
import type { LibraryEntry } from "@/types/database";

export async function getLibraryGames(
  supabase: SupabaseClient,
  userId: number
): Promise<LibraryEntry[]> {
  const { data, error } = await supabase
    .from("library")
    .select(
      `
      user_id,
      game_id,
      order_id,
      acquired_at,
      games (
        game_id,
        publisher_id,
        developer_id,
        game_name,
        description,
        release_date,
        price,
        is_active,
        developers ( developer_id, developer_name ),
        publishers ( publisher_id, publisher_name ),
        game_genres ( genres ( genre_id, genre_name ) ),
        game_pictures ( picture_id, game_id, picture_url, picture_type, is_primary )
      )
    `
    )
    .eq("user_id", userId)
    .order("acquired_at", { ascending: false });

  if (error || !data) return [];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data.map((row: any) => ({
    user_id: row.user_id,
    game_id: row.game_id,
    order_id: row.order_id,
    acquired_at: row.acquired_at,
    game: row.games
      ? {
          ...row.games,
          price: Number(row.games.price ?? 0),
          developer: row.games.developers ?? null,
          publisher: row.games.publishers ?? null,
          genres: Array.isArray(row.games.game_genres)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ? row.games.game_genres.map((gg: any) => gg.genres).filter(Boolean)
            : [],
          pictures: row.games.game_pictures ?? [],
        }
      : null,
  }));
}

export async function getOwnedGameIds(
  supabase: SupabaseClient,
  userId: number
): Promise<number[]> {
  const { data } = await supabase
    .from("library")
    .select("game_id")
    .eq("user_id", userId);
  return (data ?? []).map((r) => r.game_id);
}
