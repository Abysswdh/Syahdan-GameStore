import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Developer,
  GamePicture,
  GameRating,
  GameSalesView,
  GameWithDetails,
  Genre,
  Publisher,
} from "@/types/database";

const GAME_SELECT = `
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
`;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRawGame(raw: any, ratingsMap: Map<number, GameRating>): GameWithDetails {
  const genres: Genre[] = Array.isArray(raw.game_genres)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ? raw.game_genres.map((gg: any) => gg.genres).filter(Boolean)
    : [];

  const pictures: GamePicture[] = Array.isArray(raw.game_pictures)
    ? raw.game_pictures
    : [];

  return {
    game_id: raw.game_id,
    publisher_id: raw.publisher_id,
    developer_id: raw.developer_id,
    game_name: raw.game_name,
    description: raw.description,
    release_date: raw.release_date,
    price: Number(raw.price ?? 0),
    is_active: raw.is_active,
    developer: raw.developers ?? null,
    publisher: raw.publishers ?? null,
    genres,
    pictures,
    rating: ratingsMap.get(raw.game_id) ?? null,
  };
}

export async function fetchRatingsMap(
  supabase: SupabaseClient,
  gameIds: number[]
): Promise<Map<number, GameRating>> {
  const map = new Map<number, GameRating>();
  if (gameIds.length === 0) return map;

  const { data } = await supabase
    .from("v_game_ratings")
    .select("*")
    .in("game_id", gameIds);

  if (data) {
    for (const row of data as GameRating[]) {
      map.set(row.game_id, row);
    }
  }
  return map;
}

export async function getHomeData(
  supabase: SupabaseClient,
  ownedGameIds: number[] = []
) {
  const [newestRes, freeRes, genresRes, topRatingsRes, salesRes] =
    await Promise.all([
      supabase
        .from("games")
        .select(GAME_SELECT)
        .eq("is_active", true)
        .order("release_date", { ascending: false, nullsFirst: false })
        .order("game_id", { ascending: false })
        .limit(12),
      supabase
        .from("games")
        .select(GAME_SELECT)
        .eq("is_active", true)
        .eq("price", 0)
        .order("release_date", { ascending: false, nullsFirst: false })
        .limit(10),
      supabase.from("genres").select("*").order("genre_name"),
      supabase
        .from("v_game_ratings")
        .select("*")
        .gt("review_count", 0)
        .order("positive_percent", { ascending: false })
        .order("review_count", { ascending: false })
        .limit(10),
      supabase
        .from("v_game_sales")
        .select("game_id, sales_count")
        .order("sales_count", { ascending: false })
        .limit(10),
    ]);

  const newestRaw = newestRes.data ?? [];
  const freeRaw = freeRes.data ?? [];
  const genres = (genresRes.data ?? []) as Genre[];

  // Top rated games
  const topRatedIds = ((topRatingsRes.data ?? []) as GameRating[]).map(
    (r) => r.game_id
  );
  // Best sellers (hide silently if view doesn't exist)
  let bestSellerIds: number[] | null = null;
  if (!salesRes.error && salesRes.data) {
    bestSellerIds = (salesRes.data as GameSalesView[]).map((s) => s.game_id);
  }

  // Popular genre rows (up to 3 genres)
  const popularGenres = genres.slice(0, 3);
  const genreGameIdRes =
    popularGenres.length > 0
      ? await supabase
          .from("game_genres")
          .select("genre_id, game_id")
          .in(
            "genre_id",
            popularGenres.map((g) => g.genre_id)
          )
      : { data: [] };

  const extraIds = Array.from(
    new Set([
      ...topRatedIds,
      ...(bestSellerIds ?? []),
      ...(genreGameIdRes.data ?? []).map((r) => r.game_id),
    ])
  );

  // Also fetch a pool for recommendations not owned
  const recPoolRes = await supabase
    .from("games")
    .select(GAME_SELECT)
    .eq("is_active", true)
    .limit(24);

  const extraGamesRes =
    extraIds.length > 0
      ? await supabase
          .from("games")
          .select(GAME_SELECT)
          .eq("is_active", true)
          .in("game_id", extraIds)
      : { data: [] };

  const allRaw = [
    ...newestRaw,
    ...freeRaw,
    ...(extraGamesRes.data ?? []),
    ...(recPoolRes.data ?? []),
  ];
  const uniqueIds = Array.from(new Set(allRaw.map((g) => g.game_id)));
  const ratingsMap = await fetchRatingsMap(supabase, uniqueIds);

  const gameById = new Map<number, GameWithDetails>();
  for (const raw of allRaw) {
    if (!gameById.has(raw.game_id)) {
      gameById.set(raw.game_id, mapRawGame(raw, ratingsMap));
    }
  }

  const newReleases = newestRaw
    .map((g) => gameById.get(g.game_id)!)
    .filter(Boolean);
  const featuredGames = newReleases.slice(0, 5);
  const freeGames = freeRaw
    .map((g) => gameById.get(g.game_id)!)
    .filter(Boolean);
  const topRatedGames = topRatedIds
    .map((id) => gameById.get(id))
    .filter((g): g is GameWithDetails => Boolean(g));

  const bestSellers: GameWithDetails[] | null =
    bestSellerIds === null
      ? null
      : bestSellerIds
          .map((id) => gameById.get(id))
          .filter((g): g is GameWithDetails => Boolean(g));

  const genreRows = popularGenres
    .map((genre) => {
      const ids = (genreGameIdRes.data ?? [])
        .filter((r) => r.genre_id === genre.genre_id)
        .map((r) => r.game_id);
      const games = ids
        .map((id) => gameById.get(id))
        .filter((g): g is GameWithDetails => Boolean(g))
        .slice(0, 10);
      return { genre, games };
    })
    .filter((row) => row.games.length > 0);

  const ownedSet = new Set(ownedGameIds);
  const recommendedGames = (recPoolRes.data ?? [])
    .map((g) => gameById.get(g.game_id)!)
    .filter((g) => g && !ownedSet.has(g.game_id))
    .slice(0, 10);

  return {
    featuredGames,
    newReleases,
    freeGames,
    topRatedGames,
    bestSellers,
    genreRows,
    recommendedGames,
    genres,
  };
}

export async function searchGamesQuick(
  supabase: SupabaseClient,
  queryText: string
): Promise<GameWithDetails[]> {
  const q = queryText.trim();
  if (!q) return [];

  const { data: matchedRows } = await supabase.rpc("search_games", {
    p_query: q,
    p_limit: 6,
  });

  const matchedIds = (matchedRows ?? []).map(
    (r: { game_id: number }) => r.game_id
  );
  if (matchedIds.length === 0) return [];

  const { data } = await supabase
    .from("games")
    .select(GAME_SELECT)
    .in("game_id", matchedIds);

  if (!data) return [];
  const ratingsMap = await fetchRatingsMap(supabase, matchedIds);
  const byId = new Map(data.map((g) => [g.game_id, mapRawGame(g, ratingsMap)]));
  return matchedIds
    .map((id: number) => byId.get(id))
    .filter((g: GameWithDetails | undefined): g is GameWithDetails =>
      Boolean(g)
    );
}

export interface CatalogFilters {
  q?: string;
  genreIds?: number[];
  publisherId?: number;
  developerId?: number;
  minPrice?: number;
  maxPrice?: number;
  freeOnly?: boolean;
  unownedOnly?: boolean;
  ownedGameIds?: number[];
  sort?: "terbaru" | "termurah" | "termahal" | "rating";
  page?: number;
  pageSize?: number;
}

export async function getFilterOptions(supabase: SupabaseClient) {
  const [genresRes, devsRes, pubsRes] = await Promise.all([
    supabase.from("genres").select("*").order("genre_name"),
    supabase.from("developers").select("*").order("developer_name"),
    supabase.from("publishers").select("*").order("publisher_name"),
  ]);

  return {
    genres: (genresRes.data ?? []) as Genre[],
    developers: (devsRes.data ?? []) as Developer[],
    publishers: (pubsRes.data ?? []) as Publisher[],
  };
}

export async function getCatalogGames(
  supabase: SupabaseClient,
  filters: CatalogFilters
) {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = filters.pageSize ?? 18;

  let genreGameIds: number[] | null = null;
  if (filters.genreIds && filters.genreIds.length > 0) {
    const { data: gg } = await supabase
      .from("game_genres")
      .select("game_id")
      .in("genre_id", filters.genreIds);
    genreGameIds = Array.from(new Set((gg ?? []).map((r) => r.game_id)));
    if (genreGameIds.length === 0) {
      return { games: [] as GameWithDetails[], total: 0, page, pageSize };
    }
  }

  let searchGameIds: number[] | null = null;
  if (filters.q?.trim()) {
    const { data: matchedRows } = await supabase.rpc("search_games", {
      p_query: filters.q.trim(),
      p_limit: 50,
    });
    const matchedIds: number[] = (matchedRows ?? []).map(
      (r: { game_id: number }) => r.game_id
    );
    if (matchedIds.length === 0) {
      return { games: [] as GameWithDetails[], total: 0, page, pageSize };
    }
    searchGameIds = matchedIds;
  }

  let query = supabase
    .from("games")
    .select(GAME_SELECT)
    .eq("is_active", true);

  if (searchGameIds !== null) {
    query = query.in("game_id", searchGameIds);
  }
  if (genreGameIds !== null) {
    query = query.in("game_id", genreGameIds);
  }
  if (filters.publisherId) {
    query = query.eq("publisher_id", filters.publisherId);
  }
  if (filters.developerId) {
    query = query.eq("developer_id", filters.developerId);
  }
  if (filters.freeOnly) {
    query = query.eq("price", 0);
  } else {
    if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
      query = query.gte("price", filters.minPrice);
    }
    if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
      query = query.lte("price", filters.maxPrice);
    }
  }

  if (filters.sort === "termurah") {
    query = query.order("price", { ascending: true });
  } else if (filters.sort === "termahal") {
    query = query.order("price", { ascending: false });
  } else {
    query = query
      .order("release_date", { ascending: false, nullsFirst: false })
      .order("game_id", { ascending: false });
  }

  const { data: rawGames, error } = await query;
  if (error || !rawGames) {
    return { games: [] as GameWithDetails[], total: 0, page, pageSize };
  }

  const ids = rawGames.map((g) => g.game_id);
  const ratingsMap = await fetchRatingsMap(supabase, ids);
  let games = rawGames.map((g) => mapRawGame(g, ratingsMap));

  if (filters.unownedOnly && filters.ownedGameIds) {
    const owned = new Set(filters.ownedGameIds);
    games = games.filter((g) => !owned.has(g.game_id));
  }

  if (filters.sort === "rating") {
    games = games.sort((a, b) => {
      const pctA = a.rating?.positive_percent ?? -1;
      const pctB = b.rating?.positive_percent ?? -1;
      if (pctB !== pctA) return pctB - pctA;
      return (b.rating?.review_count ?? 0) - (a.rating?.review_count ?? 0);
    });
  }

  const total = games.length;
  const start = (page - 1) * pageSize;
  const paginated = games.slice(start, start + pageSize);

  return { games: paginated, total, page, pageSize };
}

export async function getGameById(
  supabase: SupabaseClient,
  gameId: number
): Promise<GameWithDetails | null> {
  const { data, error } = await supabase
    .from("games")
    .select(GAME_SELECT)
    .eq("game_id", gameId)
    .single();

  if (error || !data) return null;
  const ratingsMap = await fetchRatingsMap(supabase, [gameId]);
  return mapRawGame(data, ratingsMap);
}

export async function getRelatedGames(
  supabase: SupabaseClient,
  game: GameWithDetails
) {
  const [devRes, genreIdsRes] = await Promise.all([
    supabase
      .from("games")
      .select(GAME_SELECT)
      .eq("is_active", true)
      .eq("developer_id", game.developer_id)
      .neq("game_id", game.game_id)
      .limit(6),
    game.genres && game.genres.length > 0
      ? supabase
          .from("game_genres")
          .select("game_id")
          .in(
            "genre_id",
            game.genres.map((g) => g.genre_id)
          )
          .neq("game_id", game.game_id)
          .limit(20)
      : Promise.resolve({ data: [] }),
  ]);

  const devRaw = devRes.data ?? [];
  const genreGameIds = Array.from(
    new Set((genreIdsRes.data ?? []).map((r) => r.game_id))
  ).slice(0, 10);

  let genreRaw: typeof devRaw = [];
  if (genreGameIds.length > 0) {
    const { data } = await supabase
      .from("games")
      .select(GAME_SELECT)
      .eq("is_active", true)
      .in("game_id", genreGameIds)
      .limit(6);
    genreRaw = data ?? [];
  }

  const allIds = Array.from(
    new Set([...devRaw, ...genreRaw].map((g) => g.game_id))
  );
  const ratingsMap = await fetchRatingsMap(supabase, allIds);

  return {
    byDeveloper: devRaw.map((g) => mapRawGame(g, ratingsMap)),
    byGenre: genreRaw.map((g) => mapRawGame(g, ratingsMap)),
  };
}
