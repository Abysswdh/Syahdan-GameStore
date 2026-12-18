"use client";

import React from "react";
import { useRouter } from "next/navigation";
import type { Developer, Game, Genre, Publisher } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { formatDate, formatRupiah } from "@/lib/utils";
import { CrudTable, type ColumnDef, type FieldDef } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface AdminGameRow extends Game {
  developer_name: string;
  publisher_name: string;
  genre_ids: number[];
  genre_names: string[];
}

interface GamesAdminClientProps {
  rows: AdminGameRow[];
  developers: Developer[];
  publishers: Publisher[];
  genres: Genre[];
}

export function GamesAdminClient({
  rows,
  developers,
  publishers,
  genres,
}: GamesAdminClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const columns: ColumnDef<AdminGameRow>[] = [
    { key: "id", header: "ID", render: (r) => `#${r.game_id}` },
    {
      key: "name",
      header: "Judul Game",
      render: (r) => (
        <div>
          <p className="font-semibold text-[#0F172A]">{r.game_name}</p>
          <p className="text-xs text-[#64748B]">
            {r.developer_name} &middot; {r.publisher_name}
          </p>
        </div>
      ),
    },
    {
      key: "genres",
      header: "Genre",
      render: (r) => (
        <span className="text-xs text-[#475569]">
          {r.genre_names.length > 0 ? r.genre_names.join(", ") : "-"}
        </span>
      ),
    },
    {
      key: "price",
      header: "Harga",
      render: (r) => (
        <span className="font-semibold text-[#1568B8]">
          {formatRupiah(r.price)}
        </span>
      ),
    },
    {
      key: "release",
      header: "Rilis",
      render: (r) => <span className="text-xs">{formatDate(r.release_date)}</span>,
    },
    {
      key: "active",
      header: "Status",
      render: (r) => (
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            r.is_active
              ? "border-emerald-200 bg-emerald-50 text-[#059669]"
              : "border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]"
          }`}
        >
          {r.is_active ? "Aktif" : "Disembunyikan"}
        </span>
      ),
    },
  ];

  const fields: FieldDef[] = [
    { name: "game_name", label: "Judul Game", type: "text", required: true },
    {
      name: "developer_id",
      label: "Developer",
      type: "select",
      required: true,
      options: developers.map((d) => ({
        value: d.developer_id,
        label: d.developer_name,
      })),
    },
    {
      name: "publisher_id",
      label: "Publisher",
      type: "select",
      required: true,
      options: publishers.map((p) => ({
        value: p.publisher_id,
        label: p.publisher_name,
      })),
    },
    {
      name: "genre_ids",
      label: "Genre (bisa pilih lebih dari satu)",
      type: "multiselect",
      options: genres.map((g) => ({ value: g.genre_id, label: g.genre_name })),
    },
    { name: "price", label: "Harga (Rp)", type: "number", required: true },
    { name: "release_date", label: "Tanggal Rilis", type: "date" },
    { name: "description", label: "Deskripsi", type: "textarea" },
    { name: "is_active", label: "Tampilkan di Toko (Aktif)", type: "checkbox" },
  ];

  const handleSave = async (
    values: Record<string, unknown>,
    editingRow: AdminGameRow | null
  ) => {
    const supabase = createClient();
    const payload = {
      game_name: String(values.game_name ?? "").trim(),
      developer_id: Number(values.developer_id),
      publisher_id: Number(values.publisher_id),
      price: Number(values.price ?? 0),
      release_date: values.release_date ? String(values.release_date) : null,
      description: values.description ? String(values.description).trim() : null,
      is_active: Boolean(values.is_active),
    };

    const genreIds = Array.isArray(values.genre_ids)
      ? values.genre_ids.map(Number)
      : [];

    let gameId = editingRow?.game_id;

    if (editingRow) {
      const { error } = await supabase
        .from("games")
        .update(payload)
        .eq("game_id", editingRow.game_id);
      if (error) {
        showToast("Gagal memperbarui game: " + error.message, "error");
        return;
      }
    } else {
      const { data, error } = await supabase
        .from("games")
        .insert(payload)
        .select("game_id")
        .single();
      if (error || !data) {
        showToast("Gagal menambah game: " + (error?.message ?? ""), "error");
        return;
      }
      gameId = data.game_id;
    }

    if (gameId) {
      await supabase.from("game_genres").delete().eq("game_id", gameId);
      if (genreIds.length > 0) {
        await supabase.from("game_genres").insert(
          genreIds.map((gid) => ({ game_id: gameId, genre_id: gid }))
        );
      }
    }

    showToast(
      editingRow ? "Game berhasil diperbarui!" : "Game berhasil ditambahkan!",
      "success"
    );
    router.refresh();
  };

  const handleDelete = async (row: AdminGameRow) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("games")
      .delete()
      .eq("game_id", row.game_id);

    if (error) {
      if (error.code === "23503") {
        showToast(
          "Game memiliki transaksi/data terkait. Gunakan toggle 'Disembunyikan dari Toko' (is_active = false).",
          "error"
        );
      } else {
        showToast("Gagal menghapus game: " + error.message, "error");
      }
      return;
    }

    showToast("Game berhasil dihapus.", "info");
    router.refresh();
  };

  return (
    <CrudTable
      title="Manajemen Game"
      description="Tambah, ubah, atau sembunyikan game dari toko"
      rows={rows}
      getRowKey={(r) => String(r.game_id)}
      searchFilter={(r, q) =>
        r.game_name.toLowerCase().includes(q) ||
        r.developer_name.toLowerCase().includes(q)
      }
      columns={columns}
      fields={fields}
      createLabel="Tambah Game"
      initialFormValues={(row) =>
        row
          ? {
              game_name: row.game_name,
              developer_id: row.developer_id,
              publisher_id: row.publisher_id,
              genre_ids: row.genre_ids,
              price: row.price,
              release_date: row.release_date ? row.release_date.slice(0, 10) : "",
              description: row.description ?? "",
              is_active: row.is_active,
            }
          : { is_active: true, price: 0, genre_ids: [] }
      }
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );
}
