"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { PublisherStatsView } from "@/types/database";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export function PublishersClient({ rows }: { rows: PublisherStatsView[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Publisher"
      description="Kelola daftar penerbit game"
      rows={rows}
      getRowKey={(r) => String(r.publisher_id)}
      searchFilter={(r, q) => r.publisher_name.toLowerCase().includes(q)}
      columns={[
        { key: "id", header: "ID", render: (r) => `#${r.publisher_id}` },
        {
          key: "name",
          header: "Nama Publisher",
          render: (r) => <span className="font-semibold text-[#0F172A]">{r.publisher_name}</span>,
        },
        { key: "count", header: "Jumlah Game", render: (r) => r.game_count },
      ]}
      fields={[
        {
          name: "publisher_name",
          label: "Nama Publisher",
          type: "text",
          required: true,
        },
      ]}
      createLabel="Tambah Publisher"
      initialFormValues={(r) => ({
        publisher_name: r?.publisher_name ?? "",
      })}
      onSave={async (values, editing) => {
        const supabase = createClient();
        const name = String(values.publisher_name ?? "").trim();
        const { error } = editing
          ? await supabase
              .from("publishers")
              .update({ publisher_name: name })
              .eq("publisher_id", editing.publisher_id)
          : await supabase.from("publishers").insert({ publisher_name: name });

        if (error) {
          showToast("Gagal menyimpan publisher: " + error.message, "error");
          return;
        }
        showToast("Publisher berhasil disimpan!", "success");
        router.refresh();
      }}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("publishers")
          .delete()
          .eq("publisher_id", row.publisher_id);
        if (error) {
          showToast("Gagal menghapus publisher: " + error.message, "error");
          return;
        }
        showToast("Publisher dihapus.", "info");
        router.refresh();
      }}
    />
  );
}
