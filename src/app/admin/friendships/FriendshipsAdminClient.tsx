"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatDateTime } from "@/lib/utils";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface AdminFriendshipRow {
  requester_id: number;
  addressee_id: number;
  requester_name: string;
  addressee_name: string;
  status: string;
  created_at: string;
}

export function FriendshipsAdminClient({
  rows,
}: {
  rows: AdminFriendshipRow[];
}) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Pertemanan"
      description="Lihat hubungan pertemanan antar pemain dan hapus jika diperlukan"
      rows={rows}
      getRowKey={(r) => `${r.requester_id}-${r.addressee_id}`}
      searchFilter={(r, q) =>
        r.requester_name.toLowerCase().includes(q) ||
        r.addressee_name.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
      }
      canCreate={false}
      canEdit={false}
      columns={[
        {
          key: "req",
          header: "Pengirim",
          render: (r) => <span className="font-semibold text-[#0F172A]">{r.requester_name}</span>,
        },
        {
          key: "addr",
          header: "Penerima",
          render: (r) => <span className="font-semibold text-[#0F172A]">{r.addressee_name}</span>,
        },
        {
          key: "status",
          header: "Status",
          render: (r) => (
            <span className="rounded-full bg-[#EFF6FF] border border-[#1568B8]/25 px-2.5 py-0.5 text-xs font-semibold text-[#1568B8]">
              {r.status}
            </span>
          ),
        },
        {
          key: "created",
          header: "Tanggal",
          render: (r) => <span className="text-xs">{formatDateTime(r.created_at)}</span>,
        },
      ]}
      onDelete={async (row) => {
        const supabase = createClient();
        const { error } = await supabase
          .from("friendships")
          .delete()
          .eq("requester_id", row.requester_id)
          .eq("addressee_id", row.addressee_id);

        if (error) {
          showToast("Gagal menghapus pertemanan: " + error.message, "error");
          return;
        }
        showToast("Pertemanan dihapus.", "info");
        router.refresh();
      }}
    />
  );
}
