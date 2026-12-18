"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface GenreRow {
  genre_id: number;
  genre_name: string;
  game_count: number;
}

export function GenresClient({ rows }: { rows: GenreRow[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Genre"
      description="Kelola kategori genre game"
      rows={rows}
      getRowKey={(r) => String(r.genre_id)}
      searchFilter={(r, q) => r.genre_name.toLowerCase().includes(q)}
      columns={[
        { key: "id", header: "ID", render: (r) => `#${r.genre_id}` },
        {
          key: "name",
          header: "Nama Genre",
          render: (r) => <span className="font-semibold text-[#0F172A]">{r.genre_name}</span>,
        },
        { key: "count", header: "Jumlah Game", render: (r) => r.game_count },
      ]}
      fields={[
        { name: "genre_name", label: "Nama Genre", type: "text", required: true },
      ]}
      createLabel="Tambah Genre"
      initialFormValues={(r) => ({ genre_name: r?.genre_name ?? "" })}
      onSave={async (values, editing) => {
        const supabase = createClient();
        const name = String(values.genre_name ?? "").trim();
        const { error } = editing
          ? await supabase
              .from("genres")
              .update({ genre_name: name })
              .eq("genre_id", editing.genre_id)
          : await supabase.from("genres").insert({ genre_name: name });

        if (error) {
          showToast("Gagal menyimpan genre: " + error.message, "error");
          return;
        }
        showToast("Genre berhasil disimpan!", "success");
        router.refresh();
      }}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("genres")
          .delete()
          .eq("genre_id", row.genre_id);
        if (error) {
          showToast("Gagal menghapus genre: " + error.message, "error");
          return;
        }
        showToast("Genre dihapus.", "info");
        router.refresh();
      }}
    />
  );
}
