"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface AdminLibraryRow {
  user_id: number;
  game_id: number;
  order_id: number | null;
  acquired_at: string;
  username: string;
  game_name: string;
}

interface LibraryAdminClientProps {
  rows: AdminLibraryRow[];
  players: { user_id: number; username: string }[];
  games: { game_id: number; game_name: string }[];
}

export function LibraryAdminClient({
  rows,
  players,
  games,
}: LibraryAdminClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Library"
      description="Berikan akses game secara manual ke pemain atau cabut kepemilikan"
      rows={rows}
      getRowKey={(r) => `${r.user_id}-${r.game_id}`}
      searchFilter={(r, q) =>
        r.username.toLowerCase().includes(q) ||
        r.game_name.toLowerCase().includes(q)
      }
      canEdit={false}
      createLabel="Berikan Game"
      columns={[
        {
          key: "player",
          header: "Pemain",
          render: (r) => <span className="font-semibold text-[#0F172A]">{r.username}</span>,
        },
        { key: "game", header: "Game", render: (r) => r.game_name },
        {
          key: "order",
          header: "Order ID",
          render: (r) => (r.order_id ? `#${r.order_id}` : "Manual (Admin)"),
        },
        {
          key: "acquired",
          header: "Tanggal Didapat",
          render: (r) => <span className="text-xs">{formatDateTime(r.acquired_at)}</span>,
        },
      ]}
      fields={[
        {
          name: "user_id",
          label: "Pemain",
          type: "select",
          required: true,
          options: players.map((p) => ({
            value: p.user_id,
            label: `${p.username} (#${p.user_id})`,
          })),
        },
        {
          name: "game_id",
          label: "Game",
          type: "select",
          required: true,
          options: games.map((g) => ({
            value: g.game_id,
            label: g.game_name,
          })),
        },
      ]}
      initialFormValues={() => ({})}
      onSave={async (values) => {
        const supabase = createClient();
        const { error } = await supabase.from("library").insert({
          user_id: Number(values.user_id),
          game_id: Number(values.game_id),
          order_id: null,
        });

        if (error) {
          showToast("Gagal memberikan game: " + error.message, "error");
          return;
        }
        showToast("Game berhasil ditambahkan ke library pemain!", "success");
        router.refresh();
      }}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("library")
          .delete()
          .eq("user_id", row.user_id)
          .eq("game_id", row.game_id);

        if (error) {
          showToast("Gagal mencabut game: " + error.message, "error");
          return;
        }
        showToast("Kepemilikan game dicabut.", "info");
        router.refresh();
      }}
    />
  );
}
