"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface AdminReviewRow {
  review_id: number;
  user_id: number;
  game_id: number;
  username: string;
  game_name: string;
  is_recommended: boolean;
  comment: string | null;
  created_at: string;
}

export function ReviewsAdminClient({ rows }: { rows: AdminReviewRow[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Ulasan"
      description="Moderasi dan hapus ulasan yang tidak pantas"
      rows={rows}
      getRowKey={(r) => String(r.review_id)}
      searchFilter={(r, q) =>
        r.username.toLowerCase().includes(q) ||
        r.game_name.toLowerCase().includes(q) ||
        (r.comment ?? "").toLowerCase().includes(q)
      }
      canCreate={false}
      canEdit={false}
      columns={[
        { key: "id", header: "ID", render: (r) => `#${r.review_id}` },
        {
          key: "player",
          header: "Pemain",
          render: (r) => <span className="font-semibold text-[#0F172A]">{r.username}</span>,
        },
        { key: "game", header: "Game", render: (r) => r.game_name },
        {
          key: "rec",
          header: "Rekomendasi",
          render: (r) => (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                r.is_recommended
                  ? "border-emerald-200 bg-emerald-50 text-[#059669]"
                  : "border-red-200 bg-red-50 text-[#DC2626]"
              }`}
            >
              {r.is_recommended ? "Ya" : "Tidak"}
            </span>
          ),
        },
        {
          key: "comment",
          header: "Komentar",
          render: (r) => (
            <span className="line-clamp-2 max-w-xs text-xs text-[#475569]">
              {r.comment || "-"}
            </span>
          ),
        },
        {
          key: "date",
          header: "Tanggal",
          render: (r) => <span className="text-xs">{formatDateTime(r.created_at)}</span>,
        },
      ]}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("reviews")
          .delete()
          .eq("review_id", row.review_id);

        if (error) {
          showToast("Gagal menghapus ulasan: " + error.message, "error");
          return;
        }
        showToast("Ulasan dihapus.", "info");
        router.refresh();
      }}
    />
  );
}
