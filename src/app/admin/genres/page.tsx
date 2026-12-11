import { createClient } from "@/lib/supabase/server";
import { GenresClient, type GenreRow } from "@/app/admin/genres/GenresClient";

export const dynamic = "force-dynamic";

export default async function AdminGenresPage() {
  const supabase = await createClient();
  const [genresRes, ggRes] = await Promise.all([
    supabase.from("genres").select("*").order("genre_name"),
    supabase.from("game_genres").select("genre_id"),
  ]);

  const counts = new Map<number, number>();
  for (const row of ggRes.data ?? []) {
    counts.set(row.genre_id, (counts.get(row.genre_id) ?? 0) + 1);
  }

  const rows: GenreRow[] = (genresRes.data ?? []).map((g) => ({
    genre_id: g.genre_id,
    genre_name: g.genre_name,
    game_count: counts.get(g.genre_id) ?? 0,
  }));

  return <GenresClient rows={rows} />;
}
