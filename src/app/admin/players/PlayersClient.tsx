"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@/types/database";
import { formatDate } from "@/lib/utils";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

interface PlayerRow extends User {
  roles: string[];
  game_count: number;
  friends_count: number;
}

export function PlayersClient({ rows }: { rows: PlayerRow[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Pengguna"
      description="Lihat daftar pengguna, statistik, dan ubah username atau avatar"
      rows={rows}
      getRowKey={(r) => String(r.user_id)}
      searchFilter={(r, q) =>
        r.username.toLowerCase().includes(q) ||
        r.roles.some((role) => role.toLowerCase().includes(q))
      }
      canCreate={false}
      canDelete={false}
      columns={[
        { key: "id", header: "ID", render: (r) => `#${r.user_id}` },
        {
          key: "user",
          header: "Username",
          render: (r) => (
            <span className="font-semibold text-[#0F172A]">{r.username}</span>
          ),
        },
        {
          key: "roles",
          header: "Role",
          render: (r) => (
            <div className="flex flex-wrap gap-1">
              {(r.roles.length > 0 ? r.roles : ["player"]).map((role) => (
                <span
                  key={role}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${
                    role === "admin"
                      ? "border-[#1568B8]/25 bg-[#EFF6FF] text-[#1568B8]"
                      : "border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {role}
                </span>
              ))}
            </div>
          ),
        },
        { key: "games", header: "Game", render: (r) => r.game_count },
        { key: "friends", header: "Teman", render: (r) => r.friends_count },
        {
          key: "joined",
          header: "Bergabung",
          render: (r) => <span className="text-xs">{formatDate(r.joined_at)}</span>,
        },
      ]}
      fields={[
        { name: "username", label: "Username", type: "text", required: true },
        { name: "avatar_url", label: "URL Avatar", type: "text", placeholder: "https://..." },
      ]}
      initialFormValues={(r) => ({
        username: r?.username ?? "",
        avatar_url: r?.avatar_url ?? "",
      })}
      onSave={async (values, editing) => {
        if (!editing) return;
        const supabase = createClient();
        const { error } = await supabase
          .from("users")
          .update({
            username: String(values.username ?? "").trim(),
            avatar_url: values.avatar_url ? String(values.avatar_url).trim() : null,
          })
          .eq("user_id", editing.user_id);

        if (error) {
          showToast("Gagal memperbarui pengguna: " + error.message, "error");
          return;
        }
        showToast("Data pengguna diperbarui!", "success");
        router.refresh();
      }}
    />
  );
}
