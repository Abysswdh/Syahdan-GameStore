"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ThumbsDown, ThumbsUp, Trash2, User } from "lucide-react";
import type { Review } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { deleteReview, upsertReview } from "@/lib/queries/reviews";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface ReviewSectionProps {
  gameId: number;
  userId: number | null;
  isOwned: boolean;
  initialReviews: Review[];
}

export function ReviewSection({
  gameId,
  userId,
  isOwned,
  initialReviews,
}: ReviewSectionProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const myReview = userId
    ? initialReviews.find((r) => r.user_id === userId) ?? null
    : null;

  const [isRecommended, setIsRecommended] = useState<boolean>(
    myReview ? myReview.is_recommended : true
  );
  const [comment, setComment] = useState<string>(myReview?.comment ?? "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    setSaving(true);
    const supabase = createClient();
    const { error } = await upsertReview(supabase, {
      reviewId: myReview?.review_id,
      userId,
      gameId,
      isRecommended,
      comment,
    });
    setSaving(false);

    if (error) {
      showToast("Gagal menyimpan ulasan: " + error, "error");
      return;
    }

    showToast(
      myReview ? "Ulasan berhasil diperbarui!" : "Ulasan berhasil dikirim!",
      "success"
    );
    router.refresh();
  };

  const handleDelete = async () => {
    if (!userId || !myReview) return;
    setDeleting(true);
    const supabase = createClient();
    const { error } = await deleteReview(supabase, myReview.review_id, userId);
    setDeleting(false);

    if (error) {
      showToast("Gagal menghapus ulasan: " + error, "error");
      return;
    }

    setComment("");
    setIsRecommended(true);
    showToast("Ulasan berhasil dihapus.", "info");
    router.refresh();
  };

  return (
    <section className="space-y-6">
      <h2 className="text-xl font-bold text-white">
        Ulasan Pemain ({initialReviews.length})
      </h2>

      {/* Review Form for Owners */}
      {userId && isOwned && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">
              {myReview ? "Edit Ulasan Anda" : "Tulis Ulasan Anda"}
            </h3>
            {myReview && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? "Menghapus..." : "Hapus"}
              </button>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsRecommended(true)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                isRecommended
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                  : "border-[#2a3f5a] bg-[#0b1220] text-slate-400 hover:text-white"
              }`}
            >
              <ThumbsUp className="h-4 w-4" />
              Direkomendasikan
            </button>
            <button
              type="button"
              onClick={() => setIsRecommended(false)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                !isRecommended
                  ? "border-rose-500 bg-rose-500/20 text-rose-300"
                  : "border-[#2a3f5a] bg-[#0b1220] text-slate-400 hover:text-white"
              }`}
            >
              <ThumbsDown className="h-4 w-4" />
              Tidak Direkomendasikan
            </button>
          </div>

          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Bagikan pengalaman bermain Anda tentang game ini..."
            className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B] p-3 text-sm text-white placeholder-[#6B6B80] focus:border-[#F8B91C] focus:outline-none"
          />

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#F8B91C] px-5 py-2 text-sm font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {myReview ? "Simpan Perubahan" : "Kirim Ulasan"}
          </button>
        </form>
      )}

      {/* Review List */}
      {initialReviews.length === 0 ? (
        <div className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-8 text-center text-sm text-[#A1A1B5]">
          Belum ada ulasan untuk game ini.
        </div>
      ) : (
        <div className="space-y-4">
          {initialReviews.map((review) => (
            <div
              key={review.review_id}
              className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1b2838] border border-[#2a3f5a] overflow-hidden">
                    {review.author?.avatar_url ? (
                      <img
                        src={review.author.avatar_url}
                        alt={review.author.username}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {review.author?.username ?? "Pemain"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(review.created_at)}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    review.is_recommended
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                  }`}
                >
                  {review.is_recommended ? (
                    <>
                      <ThumbsUp className="h-3.5 w-3.5" /> Direkomendasikan
                    </>
                  ) : (
                    <>
                      <ThumbsDown className="h-3.5 w-3.5" /> Tidak Direkomendasikan
                    </>
                  )}
                </span>
              </div>

              {review.comment && (
                <p className="mt-3 text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {review.comment}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
