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
      <h2 className="text-xl font-bold text-[#0F172A]">
        Ulasan Pemain ({initialReviews.length})
      </h2>

      {/* Review Form for Owners */}
      {userId && isOwned && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[14px] border border-[#E2E8F0] bg-white p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#0F172A]">
              {myReview ? "Edit Ulasan Anda" : "Tulis Ulasan Anda"}
            </h3>
            {myReview && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-red-100 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? "Menghapus..." : "Hapus"}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setIsRecommended(true)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                isRecommended
                  ? "border-emerald-300 bg-emerald-50 text-[#059669]"
                  : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]"
              }`}
            >
              <ThumbsUp className="h-4 w-4" />
              Direkomendasikan
            </button>
            <button
              type="button"
              onClick={() => setIsRecommended(false)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                !isRecommended
                  ? "border-red-300 bg-red-50 text-[#DC2626]"
                  : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]"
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
            className="w-full rounded-[10px] border border-[#CBD5E1] bg-white p-3 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20"
          />

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#1568B8] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {myReview ? "Simpan Perubahan" : "Kirim Ulasan"}
          </button>
        </form>
      )}

      {/* Review List */}
      {initialReviews.length === 0 ? (
        <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
          Belum ada ulasan untuk game ini.
        </div>
      ) : (
        <div className="space-y-4">
          {initialReviews.map((review) => (
            <div
              key={review.review_id}
              className="rounded-[14px] border border-[#E2E8F0] bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFF6FF] border border-[#E2E8F0] overflow-hidden">
                    {review.author?.avatar_url ? (
                      <img
                        src={review.author.avatar_url}
                        alt={review.author.username}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-4 w-4 text-[#1568B8]" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {review.author?.username ?? "Pemain"}
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      {formatDate(review.created_at)}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    review.is_recommended
                      ? "bg-emerald-50 text-[#059669] border border-emerald-200"
                      : "bg-red-50 text-[#DC2626] border border-red-200"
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
                <p className="mt-3 text-sm text-[#475569] leading-relaxed whitespace-pre-line">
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
