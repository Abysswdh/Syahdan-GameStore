import type { SupabaseClient } from "@supabase/supabase-js";
import type { WishlistEntry } from "@/types/database";

export async function getWishlistItems(
  supabase: SupabaseClient,
  userId: number
): Promise<WishlistEntry[]> {
  const { data, error } = await supabase
    .from("wishlists")
    .select(
      `
      user_id,
      game_id,
      added_at,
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
    .order("added_at", { ascending: false });

  if (error || !data) return [];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data.map((row: any) => ({
    user_id: row.user_id,
    game_id: row.game_id,
    added_at: row.added_at,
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

export async function getWishlistedGameIds(
  supabase: SupabaseClient,
  userId: number
): Promise<number[]> {
  const { data } = await supabase
    .from("wishlists")
    .select("game_id")
    .eq("user_id", userId);
  return (data ?? []).map((r) => r.game_id);
}

export async function removeWishlistItem(
  supabase: SupabaseClient,
  userId: number,
  gameId: number
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from("wishlists")
    .delete()
    .eq("user_id", userId)
    .eq("game_id", gameId);

  return { error: error ? error.message : null };
}

export async function moveWishlistToCart(
  supabase: SupabaseClient,
  userId: number,
  cartId: number,
  gameId: number
): Promise<{ error: string | null }> {
  const { data: owned } = await supabase
    .from("library")
    .select("game_id")
    .eq("user_id", userId)
    .eq("game_id", gameId)
    .maybeSingle();

  if (owned) {
    return { error: "Game ini sudah ada di Library Anda." };
  }

  const { error: insertError } = await supabase.from("cart_items").insert({
    cart_id: cartId,
    game_id: gameId,
  });

  if (insertError && insertError.code !== "23505") {
    return { error: insertError.message };
  }

  const { error: deleteError } = await supabase
    .from("wishlists")
    .delete()
    .eq("user_id", userId)
    .eq("game_id", gameId);

  return { error: deleteError ? deleteError.message : null };
}
