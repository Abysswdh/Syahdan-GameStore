"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { DeveloperStatsView } from "@/types/database";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export function DevelopersClient({ rows }: { rows: DeveloperStatsView[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Developer"
      description="Kelola daftar studio pengembang game"
      rows={rows}
      getRowKey={(r) => String(r.developer_id)}
      searchFilter={(r, q) => r.developer_name.toLowerCase().includes(q)}
      columns={[
        { key: "id", header: "ID", render: (r) => `#${r.developer_id}` },
        {
          key: "name",
          header: "Nama Developer",
          render: (r) => <span className="font-semibold text-[#0F172A]">{r.developer_name}</span>,
        },
        { key: "count", header: "Jumlah Game", render: (r) => r.game_count },
      ]}
      fields={[
        {
          name: "developer_name",
          label: "Nama Developer",
          type: "text",
          required: true,
        },
      ]}
      createLabel="Tambah Developer"
      initialFormValues={(r) => ({
        developer_name: r?.developer_name ?? "",
      })}
      onSave={async (values, editing) => {
        const supabase = createClient();
        const name = String(values.developer_name ?? "").trim();
        const { error } = editing
          ? await supabase
              .from("developers")
              .update({ developer_name: name })
              .eq("developer_id", editing.developer_id)
          : await supabase.from("developers").insert({ developer_name: name });

        if (error) {
          showToast("Gagal menyimpan developer: " + error.message, "error");
          return;
        }
        showToast("Developer berhasil disimpan!", "success");
        router.refresh();
      }}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("developers")
          .delete()
          .eq("developer_id", row.developer_id);
        if (error) {
          showToast("Gagal menghapus developer: " + error.message, "error");
          return;
        }
        showToast("Developer dihapus.", "info");
        router.refresh();
      }}
    />
  );
}
