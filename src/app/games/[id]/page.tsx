import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Building2, Code2, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";
import { getGameById, getRelatedGames } from "@/lib/queries/games";
import { getGameReviews } from "@/lib/queries/reviews";
import { getOwnedGameIds } from "@/lib/queries/library";
import { getWishlistedGameIds } from "@/lib/queries/wishlist";
import {
  formatDate,
  formatRupiah,
  getBannerUrl,
  getCoverUrl,
} from "@/lib/utils";
import { GameCover } from "@/components/store/GameCover";
import { GameGallery } from "@/components/game/GameGallery";
import { GameRow } from "@/components/store/GameRow";
import { GameActions } from "@/components/game/GameActions";
import { ReviewSection } from "@/components/game/ReviewSection";

export const dynamic = "force-dynamic";

interface GameDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function GameDetailPage({ params }: GameDetailPageProps) {
  const { id } = await params;
  const gameId = Number(id);
  if (Number.isNaN(gameId) || gameId <= 0) {
    notFound();
  }

  const supabase = await createClient();
  const [game, { user }, reviews] = await Promise.all([
    getGameById(supabase, gameId),
    getCurrentUser(supabase),
    getGameReviews(supabase, gameId),
  ]);

  if (!game) {
    notFound();
  }

  let isOwned = false;
  let inCart = false;
  let inWishlist = false;
  let cartId: number | null = null;
  let ownedIds: number[] = [];
  let wishlistedIds: number[] = [];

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
    isOwned = owned.includes(gameId);
    inWishlist = wished.includes(gameId);
    cartId = cartRes.data?.cart_id ?? null;

    if (cartId) {
      const { data: cartItem } = await supabase
        .from("cart_items")
        .select("game_id")
        .eq("cart_id", cartId)
        .eq("game_id", gameId)
        .maybeSingle();
      inCart = Boolean(cartItem);
    }
  }

  const related = await getRelatedGames(supabase, game);
  const ownedSet = new Set(ownedIds);
  const wishlistedSet = new Set(wishlistedIds);

  const ratingPct = game.rating?.positive_percent ?? 0;
  const reviewCount = game.rating?.review_count ?? 0;
  const starScore =
    reviewCount > 0 ? (Math.round((ratingPct / 20) * 10) / 10).toFixed(1) : "Baru";

  return (
    <div className="space-y-10">
      <Link
        href="/store"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-[#1568B8] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog
      </Link>

      {/* Top Hero Banner */}
      <div className="relative h-56 sm:h-72 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] shadow-sm">
        <GameCover
          title={game.game_name}
          coverUrl={getBannerUrl(game)}
          className="absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/90 via-[#0F172A]/50 to-transparent" />
        <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-8">
          {!game.is_active && (
            <span className="mb-2 w-fit rounded-md bg-[#F3931B] px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs">
              Disembunyikan dari Toko
            </span>
          )}
          <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
            {game.game_name}
          </h1>
          <p className="mt-1 text-sm text-slate-200">
            {game.developer?.developer_name ?? "Developer"} &middot;{" "}
            {game.publisher?.publisher_name ?? "Publisher"}
          </p>
        </div>
      </div>

      {/* Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Gallery, Description, Info, Reviews */}
        <div className="lg:col-span-8 space-y-8">
          <GameGallery
            title={game.game_name}
            fallbackCoverUrl={getCoverUrl(game)}
            pictures={game.pictures ?? []}
          />

          <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0F172A]">Tentang Game Ini</h2>
            <p className="text-sm text-[#475569] leading-relaxed whitespace-pre-line">
              {game.description ||
                "Tidak ada deskripsi tersedia untuk game ini."}
            </p>
          </div>

          <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#0F172A] mb-4">Informasi Game</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                <dt className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
                  <Calendar className="h-3.5 w-3.5 text-[#1568B8]" />
                  Tanggal Rilis
                </dt>
                <dd className="mt-1 font-semibold text-[#0F172A]">
                  {formatDate(game.release_date)}
                </dd>
              </div>
              <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                <dt className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
                  <Code2 className="h-3.5 w-3.5 text-[#1568B8]" />
                  Developer
                </dt>
                <dd className="mt-1 font-semibold text-[#1568B8]">
                  {game.developer ? (
                    <Link
                      href={`/store?developer=${game.developer.developer_id}`}
                      className="hover:underline"
                    >
                      {game.developer.developer_name}
                    </Link>
                  ) : (
                    "-"
                  )}
                </dd>
              </div>
              <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                <dt className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
                  <Building2 className="h-3.5 w-3.5 text-[#1568B8]" />
                  Publisher
                </dt>
                <dd className="mt-1 font-semibold text-[#1568B8]">
                  {game.publisher ? (
                    <Link
                      href={`/store?publisher=${game.publisher.publisher_id}`}
                      className="hover:underline"
                    >
                      {game.publisher.publisher_name}
                    </Link>
                  ) : (
                    "-"
                  )}
                </dd>
              </div>
              <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                <dt className="text-xs font-medium text-[#64748B]">Genre</dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {game.genres && game.genres.length > 0 ? (
                    game.genres.map((g) => (
                      <Link
                        key={g.genre_id}
                        href={`/store?genre=${g.genre_id}`}
                        className="rounded-full bg-white border border-[#E2E8F0] px-2.5 py-0.5 text-xs font-medium text-[#475569] hover:border-[#1568B8] hover:bg-[#EFF6FF] hover:text-[#1568B8] transition-colors"
                      >
                        {g.genre_name}
                      </Link>
                    ))
                  ) : (
                    <span className="text-[#0F172A]">-</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <ReviewSection
            gameId={game.game_id}
            userId={user?.user_id ?? null}
            isOwned={isOwned}
            initialReviews={reviews}
          />
        </div>

        {/* Right: Sticky Buy Box */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20">
          <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-5 space-y-5 shadow-sm">
            <div className="aspect-[3/4] w-full overflow-hidden rounded-[12px] bg-[#F1F5F9]">
              <GameCover
                title={game.game_name}
                coverUrl={getCoverUrl(game)}
                className="h-full w-full"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#475569]">Harga</span>
              <span
                className={`text-2xl font-bold ${
                  game.price === 0 ? "text-[#059669]" : "text-[#0F172A]"
                }`}
              >
                {formatRupiah(game.price)}
              </span>
            </div>

            {/* Rating Summary */}
            <div className="rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                  <Star className="h-4 w-4 fill-[#F3931B] text-[#F3931B]" />
                  {starScore}
                </span>
                <span className="text-[#475569]">
                  {reviewCount > 0
                    ? `${Math.round(ratingPct)}% positif (${reviewCount} ulasan)`
                    : "Belum ada ulasan"}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full rounded-full bg-[#1568B8]"
                  style={{ width: `${reviewCount > 0 ? ratingPct : 0}%` }}
                />
              </div>
            </div>

            <GameActions
              gameId={game.game_id}
              userId={user?.user_id ?? null}
              cartId={cartId}
              isOwned={isOwned}
              initialInCart={inCart}
              initialInWishlist={inWishlist}
            />
          </div>
        </aside>
      </div>

      {/* Recommendations */}
      <GameRow
        title={`Game lain dari ${game.developer?.developer_name ?? "developer ini"}`}
        viewAllHref={
          game.developer
            ? `/store?developer=${game.developer.developer_id}`
            : undefined
        }
        games={related.byDeveloper}
        ownedIds={ownedSet}
        wishlistedIds={wishlistedSet}
      />

      <GameRow
        title="Game dengan genre sama"
        games={related.byGenre}
        ownedIds={ownedSet}
        wishlistedIds={wishlistedSet}
      />
    </div>
  );
}
