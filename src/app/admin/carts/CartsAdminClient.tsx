"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface AdminCartItemRow {
  cart_id: number;
  game_id: number;
  username: string;
  game_name: string;
  added_at: string;
}

export function CartsAdminClient({ rows }: { rows: AdminCartItemRow[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Keranjang"
      description="Lihat item di keranjang pemain dan hapus jika diperlukan"
      rows={rows}
      getRowKey={(r) => `${r.cart_id}-${r.game_id}`}
      searchFilter={(r, q) =>
        r.username.toLowerCase().includes(q) ||
        r.game_name.toLowerCase().includes(q) ||
        String(r.cart_id).includes(q)
      }
      canCreate={false}
      canEdit={false}
      columns={[
        { key: "cart", header: "Cart ID", render: (r) => `#${r.cart_id}` },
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
          .from("cart_items")
          .delete()
          .eq("cart_id", row.cart_id)
          .eq("game_id", row.game_id);

        if (error) {
          showToast("Gagal menghapus item keranjang: " + error.message, "error");
          return;
        }
        showToast("Item keranjang dihapus.", "info");
        router.refresh();
      }}
    />
  );
}
