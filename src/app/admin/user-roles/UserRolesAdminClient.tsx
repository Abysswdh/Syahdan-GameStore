"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Role } from "@/types/database";
import { formatDateTime } from "@/lib/utils";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface AdminUserRoleRow {
  user_id: number;
  role_id: number;
  username: string;
  role_name: string;
  assigned_at: string;
}

interface UserRolesAdminClientProps {
  rows: AdminUserRoleRow[];
  users: { user_id: number; username: string }[];
  roles: Role[];
}

export function UserRolesAdminClient({
  rows,
  users,
  roles,
}: UserRolesAdminClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen User Roles"
      description="Tetapkan atau cabut role pengguna (tabel user_roles)"
      rows={rows}
      getRowKey={(r) => `${r.user_id}-${r.role_id}`}
      searchFilter={(r, q) =>
        r.username.toLowerCase().includes(q) ||
        r.role_name.toLowerCase().includes(q)
      }
      canEdit={false}
      createLabel="Tetapkan Role"
      columns={[
        {
          key: "user",
          header: "Username",
          render: (r) => (
            <span className="font-semibold text-white">{r.username}</span>
          ),
        },
        {
          key: "role",
          header: "Role",
          render: (r) => (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                r.role_name === "admin"
                  ? "bg-[#F8B91C]/20 text-[#F8B91C]"
                  : "bg-white/10 text-[#A1A1B5]"
              }`}
            >
              {r.role_name}
            </span>
          ),
        },
        {
          key: "assigned",
          header: "Ditetapkan Pada",
          render: (r) => (
            <span className="text-xs text-[#A1A1B5]">
              {formatDateTime(r.assigned_at)}
            </span>
          ),
        },
      ]}
      fields={[
        {
          name: "user_id",
          label: "Pengguna",
          type: "select",
          required: true,
          options: users.map((u) => ({
            value: u.user_id,
            label: `${u.username} (#${u.user_id})`,
          })),
        },
        {
          name: "role_id",
          label: "Role",
          type: "select",
          required: true,
          options: roles.map((r) => ({
            value: r.role_id,
            label: r.role_name,
          })),
        },
      ]}
      initialFormValues={() => ({})}
      onSave={async (values) => {
        const supabase = createClient();
        const { error } = await supabase.from("user_roles").insert({
          user_id: Number(values.user_id),
          role_id: Number(values.role_id),
        });

        if (error) {
          if (error.code === "23505") {
            showToast("Pengguna sudah memiliki role ini.", "info");
          } else {
            showToast("Gagal menetapkan role: " + error.message, "error");
          }
          return;
        }
        showToast("Role berhasil ditetapkan!", "success");
        router.refresh();
      }}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("user_roles")
          .delete()
          .eq("user_id", row.user_id)
          .eq("role_id", row.role_id);

        if (error) {
          showToast("Gagal mencabut role: " + error.message, "error");
          return;
        }
        showToast("Role dicabut dari pengguna.", "info");
        router.refresh();
      }}
    />
  );
}
