"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { GamePicture } from "@/types/database";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface AdminPictureRow extends GamePicture {
  game_name: string;
}

interface PicturesAdminClientProps {
  rows: AdminPictureRow[];
  games: { game_id: number; game_name: string }[];
}

export function PicturesAdminClient({ rows, games }: PicturesAdminClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Gambar Game"
      description="Kelola cover dan screenshot untuk setiap game (tabel game_pictures)"
      rows={rows}
      getRowKey={(r) => String(r.picture_id)}
      searchFilter={(r, q) =>
        r.game_name.toLowerCase().includes(q) ||
        r.picture_type.toLowerCase().includes(q)
      }
      createLabel="Tambah Gambar"
      columns={[
        { key: "id", header: "ID", render: (r) => `#${r.picture_id}` },
        {
          key: "preview",
          header: "Preview",
          render: (r) => (
            <img
              src={r.picture_url}
              alt={r.game_name}
              className="h-12 w-20 rounded object-cover border border-[#E2E8F0]"
            />
          ),
        },
        {
          key: "game",
          header: "Game",
          render: (r) => <span className="font-semibold text-[#0F172A]">{r.game_name}</span>,
        },
        { key: "type", header: "Tipe", render: (r) => r.picture_type },
        {
          key: "primary",
          header: "Utama",
          render: (r) => (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                r.is_primary
                  ? "border-emerald-200 bg-emerald-50 text-[#059669]"
                  : "border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]"
              }`}
            >
              {r.is_primary ? "Utama" : "Sekunder"}
            </span>
          ),
        },
      ]}
      fields={[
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
        {
          name: "picture_url",
          label: "URL Gambar",
          type: "text",
          required: true,
          placeholder: "https://...",
        },
        {
          name: "picture_type",
          label: "Tipe Gambar",
          type: "select",
          required: true,
          options: [
            { value: "cover", label: "cover" },
            { value: "banner", label: "banner" },
            { value: "screenshot", label: "screenshot" },
          ],
        },
        {
          name: "is_primary",
          label: "Jadikan Gambar Utama (is_primary)",
          type: "checkbox",
        },
      ]}
      initialFormValues={(r) =>
        r
          ? {
              game_id: r.game_id,
              picture_url: r.picture_url,
              picture_type: r.picture_type,
              is_primary: r.is_primary,
            }
          : { picture_type: "cover", is_primary: false }
      }
      onSave={async (values, editing) => {
        const supabase = createClient();
        const payload = {
          game_id: Number(values.game_id),
          picture_url: String(values.picture_url ?? "").trim(),
          picture_type: String(values.picture_type ?? "cover").trim(),
          is_primary: Boolean(values.is_primary),
        };

        const { error } = editing
          ? await supabase
              .from("game_pictures")
              .update(payload)
              .eq("picture_id", editing.picture_id)
          : await supabase.from("game_pictures").insert(payload);

        if (error) {
          if (error.code === "23505") {
            showToast(
              "Game ini sudah memiliki gambar utama (is_primary). Nonaktifkan gambar utama sebelumnya atau matikan opsi is_primary.",
              "error"
            );
          } else {
            showToast("Gagal menyimpan gambar: " + error.message, "error");
          }
          return;
        }
        showToast("Gambar berhasil disimpan!", "success");
        router.refresh();
      }}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("game_pictures")
          .delete()
          .eq("picture_id", row.picture_id);

        if (error) {
          showToast("Gagal menghapus gambar: " + error.message, "error");
          return;
        }
        showToast("Gambar dihapus.", "info");
        router.refresh();
      }}
    />
  );
}
