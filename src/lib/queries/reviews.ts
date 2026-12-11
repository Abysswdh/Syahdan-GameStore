import type { SupabaseClient } from "@supabase/supabase-js";
import type { PublicProfile, Review } from "@/types/database";

export async function getGameReviews(
  supabase: SupabaseClient,
  gameId: number
): Promise<Review[]> {
  const { data: reviews, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("game_id", gameId)
    .order("created_at", { ascending: false });

  if (error || !reviews || reviews.length === 0) return [];

  const userIds = Array.from(new Set(reviews.map((r) => r.user_id)));
  const { data: profiles } = await supabase
    .from("public_profiles")
    .select("*")
    .in("user_id", userIds);

  const profileMap = new Map<number, PublicProfile>();
  if (profiles) {
    for (const p of profiles as PublicProfile[]) {
      profileMap.set(p.user_id, p);
    }
  }

  return reviews.map((r) => ({
    ...r,
    author: profileMap.get(r.user_id) ?? null,
  })) as Review[];
}

export async function upsertReview(
  supabase: SupabaseClient,
  params: {
    reviewId?: number;
    userId: number;
    gameId: number;
    isRecommended: boolean;
    comment: string;
  }
): Promise<{ error: string | null }> {
  if (params.reviewId) {
    const { error } = await supabase
      .from("reviews")
      .update({
        is_recommended: params.isRecommended,
        comment: params.comment.trim() || null,
      })
      .eq("review_id", params.reviewId)
      .eq("user_id", params.userId);

    return { error: error ? error.message : null };
  }

  const { error } = await supabase.from("reviews").insert({
    user_id: params.userId,
    game_id: params.gameId,
    is_recommended: params.isRecommended,
    comment: params.comment.trim() || null,
  });

  if (error) {
    if (error.code === "23503") {
      return {
        error: "Hanya pemilik game di library yang dapat memberikan ulasan.",
      };
    }
    if (error.code === "23505") {
      return { error: "Anda sudah menulis ulasan untuk game ini." };
    }
    return { error: error.message };
  }
  return { error: null };
}

export async function deleteReview(
  supabase: SupabaseClient,
  reviewId: number,
  userId: number
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from("reviews")
    .delete()
    .eq("review_id", reviewId)
    .eq("user_id", userId);

  return { error: error ? error.message : null };
}
