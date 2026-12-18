import Link from "next/link";
import { ChevronLeft, ChevronRight, Gamepad2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";
import { getCatalogGames, getFilterOptions } from "@/lib/queries/games";
import { getOwnedGameIds } from "@/lib/queries/library";
import { getWishlistedGameIds } from "@/lib/queries/wishlist";
import { StoreFilters } from "@/components/store/StoreFilters";
import { GameCard } from "@/components/store/GameCard";

export const dynamic = "force-dynamic";

interface StorePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function strParam(val: string | string[] | undefined): string {
  return typeof val === "string" ? val : "";
}

export default async function StorePage({ searchParams }: StorePageProps) {
  const sp = await searchParams;
  const q = strParam(sp.q);
  const genreStr = strParam(sp.genre);
  const genreIds = genreStr
    ? genreStr
        .split(",")
        .map(Number)
        .filter((n) => !Number.isNaN(n) && n > 0)
    : [];
  const developerStr = strParam(sp.developer);
  const publisherStr = strParam(sp.publisher);
  const maxPriceStr = strParam(sp.maxPrice);
  const maxPrice = maxPriceStr ? Number(maxPriceStr) : 1000000;
  const freeOnly = strParam(sp.free) === "1";
  const unownedOnly = strParam(sp.unowned) === "1";
  const sort = (strParam(sp.sort) || "terbaru") as
    | "terbaru"
    | "termurah"
    | "termahal"
    | "rating";
  const page = Math.max(1, Number(strParam(sp.page)) || 1);

  const supabase = await createClient();
  const { user } = await getCurrentUser(supabase);

  let ownedIds: number[] = [];
  let wishlistedIds: number[] = [];
  if (user) {
    const [owned, wished] = await Promise.all([
      getOwnedGameIds(supabase, user.user_id),
      getWishlistedGameIds(supabase, user.user_id),
    ]);
    ownedIds = owned;
    wishlistedIds = wished;
  }

  const [filterOpts, catalog] = await Promise.all([
    getFilterOptions(supabase),
    getCatalogGames(supabase, {
      q,
      genreIds,
      developerId: developerStr ? Number(developerStr) : undefined,
      publisherId: publisherStr ? Number(publisherStr) : undefined,
      maxPrice: !freeOnly && maxPrice < 1000000 ? maxPrice : undefined,
      freeOnly,
      unownedOnly,
      ownedGameIds: ownedIds,
      sort,
      page,
      pageSize: 18,
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(catalog.total / catalog.pageSize));
  const ownedSet = new Set(ownedIds);
  const wishlistedSet = new Set(wishlistedIds);

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (genreStr) params.set("genre", genreStr);
    if (developerStr) params.set("developer", developerStr);
    if (publisherStr) params.set("publisher", publisherStr);
    if (freeOnly) params.set("free", "1");
    else if (maxPrice < 1000000) params.set("maxPrice", String(maxPrice));
    if (unownedOnly) params.set("unowned", "1");
    if (sort !== "terbaru") params.set("sort", sort);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/store?${qs}` : "/store";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Katalog Toko
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Menampilkan {catalog.games.length} dari {catalog.total} game tersedia
        </p>
      </div>

      <StoreFilters
        genres={filterOpts.genres}
        developers={filterOpts.developers}
        publishers={filterOpts.publishers}
        isLoggedIn={Boolean(user)}
        initialValues={{
          q,
          genreIds,
          developer: developerStr,
          publisher: publisherStr,
          maxPrice,
          free: freeOnly,
          unowned: unownedOnly,
          sort,
        }}
      />

      {catalog.games.length === 0 ? (
        <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-12 text-center shadow-xs">
          <Gamepad2 className="mx-auto h-14 w-14 text-[#94A3B8]" />
          <h2 className="mt-4 text-lg font-bold text-[#0F172A]">
            Tidak ada game yang cocok
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Coba ubah kata kunci pencarian atau reset filter Anda.
          </p>
          <Link
            href="/store"
            className="mt-5 inline-block rounded-[10px] bg-[#1568B8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors"
          >
            Reset filter
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
            {catalog.games.map((game) => (
              <GameCard
                key={game.game_id}
                game={game}
                isOwned={ownedSet.has(game.game_id)}
                isWishlisted={wishlistedSet.has(game.game_id)}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Navigasi Halaman"
              className="flex items-center justify-center gap-3 pt-4"
            >
              <Link
                href={buildPageHref(Math.max(1, page - 1))}
                aria-disabled={page <= 1}
                className={`flex items-center gap-1 rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium transition-colors ${
                  page <= 1
                    ? "pointer-events-none opacity-40 text-[#94A3B8]"
                    : "text-[#0F172A] hover:border-[#1568B8] hover:text-[#1568B8]"
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </Link>
              <span className="text-sm text-[#475569]">
                Halaman <strong className="text-[#0F172A]">{page}</strong> dari{" "}
                {totalPages}
              </span>
              <Link
                href={buildPageHref(Math.min(totalPages, page + 1))}
                aria-disabled={page >= totalPages}
                className={`flex items-center gap-1 rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium transition-colors ${
                  page >= totalPages
                    ? "pointer-events-none opacity-40 text-[#94A3B8]"
                    : "text-[#0F172A] hover:border-[#1568B8] hover:text-[#1568B8]"
                }`}
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </Link>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
