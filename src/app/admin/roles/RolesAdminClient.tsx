"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Role } from "@/types/database";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export function RolesAdminClient({ rows }: { rows: Role[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Roles"
      description="Kelola daftar peran pengguna (tabel roles)"
      rows={rows}
      getRowKey={(r) => String(r.role_id)}
      searchFilter={(r, q) => r.role_name.toLowerCase().includes(q)}
      createLabel="Tambah Role"
      columns={[
        { key: "id", header: "ID", render: (r) => `#${r.role_id}` },
        {
          key: "name",
          header: "Nama Role",
          render: (r) => (
            <span className="rounded-full bg-[#EFF6FF] border border-[#1568B8]/25 px-3 py-0.5 text-xs font-semibold uppercase text-[#1568B8]">
              {r.role_name}
            </span>
          ),
        },
      ]}
      fields={[
        {
          name: "role_name",
          label: "Nama Role",
          type: "text",
          required: true,
          placeholder: "player atau admin",
        },
      ]}
      initialFormValues={(r) => ({ role_name: r?.role_name ?? "" })}
      onSave={async (values, editing) => {
        const supabase = createClient();
        const roleName = String(values.role_name ?? "").trim();
        const { error } = editing
          ? await supabase
              .from("roles")
              .update({ role_name: roleName })
              .eq("role_id", editing.role_id)
          : await supabase.from("roles").insert({ role_name: roleName });

        if (error) {
          showToast("Gagal menyimpan role: " + error.message, "error");
          return;
        }
        showToast("Role berhasil disimpan!", "success");
        router.refresh();
      }}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("roles")
          .delete()
          .eq("role_id", row.role_id);

        if (error) {
          showToast("Gagal menghapus role: " + error.message, "error");
          return;
        }
        showToast("Role dihapus.", "info");
        router.refresh();
      }}
    />
  );
}
