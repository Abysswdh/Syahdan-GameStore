"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface AdminWishlistRow {
  user_id: number;
  game_id: number;
  username: string;
  game_name: string;
  added_at: string;
}

export function WishlistsAdminClient({ rows }: { rows: AdminWishlistRow[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Wishlist"
      description="Lihat daftar wishlist pemain dan hapus jika diperlukan"
      rows={rows}
      getRowKey={(r) => `${r.user_id}-${r.game_id}`}
      searchFilter={(r, q) =>
        r.username.toLowerCase().includes(q) ||
        r.game_name.toLowerCase().includes(q)
      }
      canCreate={false}
      canEdit={false}
      columns={[
        {
          key: "player",
          header: "Pemain",
          render: (r) => <span className="font-semibold text-[#0F172A]">{r.username}</span>,
        },
        { key: "game", header: "Game", render: (r) => r.game_name },
        {
          key: "added",
          header: "Ditambahkan",
          render: (r) => <span className="text-xs">{formatDateTime(r.added_at)}</span>,
        },
      ]}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("wishlists")
          .delete()
          .eq("user_id", row.user_id)
          .eq("game_id", row.game_id);

        if (error) {
          showToast("Gagal menghapus wishlist: " + error.message, "error");
          return;
        }
        showToast("Item wishlist dihapus.", "info");
        router.refresh();
      }}
    />
  );
}
