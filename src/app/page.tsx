import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";
import { getHomeData } from "@/lib/queries/games";
import { getOwnedGameIds } from "@/lib/queries/library";
import { getWishlistedGameIds } from "@/lib/queries/wishlist";
import { HeroCarousel } from "@/components/store/HeroCarousel";
import { GameRow } from "@/components/store/GameRow";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const { user } = await getCurrentUser(supabase);

  let ownedIds: number[] = [];
  let wishlistedIds: number[] = [];
  let cartId: number | null = null;

  if (user) {
    const [owned, wished, cartRes] = await Promise.all([
      getOwnedGameIds(supabase, user.user_id),
      getWishlistedGameIds(supabase, user.user_id),
      supabase
        .from("carts")
        .select("cart_id")
        .eq("user_id", user.user_id)
        .maybeSingle(),
    ]);
    ownedIds = owned;
    wishlistedIds = wished;
    cartId = cartRes.data?.cart_id ?? null;
  }

  const data = await getHomeData(supabase, ownedIds);
  const ownedSet = new Set(ownedIds);
  const wishlistedSet = new Set(wishlistedIds);

  return (
    <div className="space-y-10">
      {/* Hero Banner Carousel */}
      <HeroCarousel
        games={data.featuredGames}
        userId={user?.user_id ?? null}
        cartId={cartId}
        ownedIds={ownedIds}
      />

      {/* Game Terbaik */}
      <GameRow
        title="Game Terbaik"
        viewAllHref="/store?sort=rating"
        games={data.topRatedGames}
        ownedIds={ownedSet}
        wishlistedIds={wishlistedSet}
      />

      {/* Baru Dirilis */}
      <GameRow
        title="Baru Dirilis"
        viewAllHref="/store?sort=terbaru"
        games={data.newReleases}
        ownedIds={ownedSet}
        wishlistedIds={wishlistedSet}
      />

      {/* Game Gratis */}
      <GameRow
        title="Game Gratis"
        viewAllHref="/store?free=1"
        games={data.freeGames}
        ownedIds={ownedSet}
        wishlistedIds={wishlistedSet}
      />

      {/* Terlaris (silently hidden if v_game_sales view does not exist) */}
      {data.bestSellers && data.bestSellers.length > 0 && (
        <GameRow
          title="Terlaris"
          viewAllHref="/store"
          games={data.bestSellers}
          ownedIds={ownedSet}
          wishlistedIds={wishlistedSet}
        />
      )}

      {/* Popular Genre Rows */}
      {data.genreRows.map(({ genre, games }) => (
        <GameRow
          key={genre.genre_id}
          title={genre.genre_name}
          viewAllHref={`/store?genre=${genre.genre_id}`}
          games={games}
          ownedIds={ownedSet}
          wishlistedIds={wishlistedSet}
        />
      ))}

      {/* Jelajahi Genre Chips */}
      {data.genres.length > 0 && (
        <section aria-label="Jelajahi Genre" className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight">
              Jelajahi Genre
            </h2>
            <Link
              href="/store"
              className="text-xs sm:text-sm font-semibold text-[#1568B8] hover:text-[#0F5298]"
            >
              Lihat semua
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.genres.map((genre) => (
              <Link
                key={genre.genre_id}
                href={`/store?genre=${genre.genre_id}`}
                className="rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs sm:text-sm font-medium text-[#475569] hover:border-[#1568B8] hover:bg-[#EFF6FF] hover:text-[#1568B8] transition-colors"
              >
                {genre.genre_name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Rekomendasi untuk Anda */}
      <GameRow
        title="Rekomendasi untuk Anda"
        viewAllHref="/store"
        games={data.recommendedGames}
        ownedIds={ownedSet}
        wishlistedIds={wishlistedSet}
      />
    </div>
  );
}
