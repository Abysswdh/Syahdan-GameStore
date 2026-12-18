"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Payment } from "@/types/database";
import { formatDateTime, formatRupiahAlways } from "@/lib/utils";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export function PaymentsClient({ rows }: { rows: Payment[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  return (
    <CrudTable
      title="Manajemen Pembayaran"
      description="Pantau transaksi pembayaran dan ubah status pembayaran"
      rows={rows}
      getRowKey={(r) => String(r.payment_id)}
      searchFilter={(r, q) =>
        String(r.order_id).includes(q) ||
        (r.transaction_reference ?? "").toLowerCase().includes(q) ||
        r.payment_status.toLowerCase().includes(q)
      }
      canCreate={false}
      canDelete={false}
      columns={[
        { key: "id", header: "ID", render: (r) => `#${r.payment_id}` },
        { key: "order", header: "Order", render: (r) => `#${r.order_id}` },
        { key: "method", header: "Metode", render: (r) => r.payment_method },
        {
          key: "amount",
          header: "Jumlah",
          render: (r) => (
            <span className="font-semibold text-[#1568B8]">
              {formatRupiahAlways(r.amount)}
            </span>
          ),
        },
        {
          key: "status",
          header: "Status",
          render: (r) => (
            <span className="rounded-full bg-[#EFF6FF] border border-[#1568B8]/25 px-2.5 py-0.5 text-xs font-semibold text-[#1568B8]">
              {r.payment_status}
            </span>
          ),
        },
        {
          key: "ref",
          header: "Referensi",
          render: (r) => (
            <span className="font-mono text-xs text-[#64748B]">
              {r.transaction_reference || "-"}
            </span>
          ),
        },
        {
          key: "paid_at",
          header: "Waktu Bayar",
          render: (r) => <span className="text-xs">{formatDateTime(r.paid_at)}</span>,
        },
      ]}
      fields={[
        {
          name: "payment_status",
          label: "Status Pembayaran",
          type: "select",
          required: true,
          options: [
            { value: "Pending", label: "Pending" },
            { value: "Paid", label: "Paid" },
            { value: "Failed", label: "Failed" },
            { value: "Refunded", label: "Refunded" },
          ],
        },
      ]}
      initialFormValues={(r) => ({
        payment_status: r?.payment_status ?? "Pending",
      })}
      onSave={async (values, editing) => {
        if (!editing) return;
        const supabase = createClient();
        const status = String(values.payment_status);
        const { error } = await supabase
          .from("payments")
          .update({
            payment_status: status,
            paid_at:
              status === "Paid" && !editing.paid_at
                ? new Date().toISOString()
                : editing.paid_at,
          })
          .eq("payment_id", editing.payment_id);

        if (error) {
          showToast("Gagal memperbarui pembayaran: " + error.message, "error");
          return;
        }
        showToast("Status pembayaran diperbarui!", "success");
        router.refresh();
      }}
    />
  );
}
