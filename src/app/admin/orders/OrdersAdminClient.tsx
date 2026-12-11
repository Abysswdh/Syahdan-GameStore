"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { OrderStatus, Payment } from "@/types/database";
import { formatDateTime, formatRupiahAlways } from "@/lib/utils";
import { CrudTable } from "@/components/admin/CrudTable";
import { useToast } from "@/components/ui/ToastProvider";

export interface AdminOrderRow {
  order_id: number;
  user_id: number;
  username: string;
  ordered_at: string;
  order_status: OrderStatus;
  total_amount: number;
  item_count: number;
  items: { game_name: string; price_at_purchase: number }[];
  payment: Payment | null;
}

export function OrdersAdminClient({ rows }: { rows: AdminOrderRow[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [detailOrder, setDetailOrder] = useState<AdminOrderRow | null>(null);

  return (
    <>
      <CrudTable
        title="Manajemen Pesanan"
        description="Lihat daftar pesanan, detail item, dan ubah status pesanan"
        rows={rows}
        getRowKey={(r) => String(r.order_id)}
        searchFilter={(r, q) =>
          String(r.order_id).includes(q) ||
          r.username.toLowerCase().includes(q) ||
          r.order_status.toLowerCase().includes(q)
        }
        canCreate={false}
        canDelete={false}
        columns={[
          { key: "id", header: "Order ID", render: (r) => `#${r.order_id}` },
          {
            key: "player",
            header: "Pemain",
            render: (r) => <span className="font-semibold text-white">{r.username}</span>,
          },
          {
            key: "date",
            header: "Tanggal",
            render: (r) => <span className="text-xs">{formatDateTime(r.ordered_at)}</span>,
          },
          { key: "items", header: "Item", render: (r) => r.item_count },
          {
            key: "total",
            header: "Total",
            render: (r) => (
              <span className="font-semibold text-[#66c0f4]">
                {formatRupiahAlways(r.total_amount)}
              </span>
            ),
          },
          {
            key: "status",
            header: "Status",
            render: (r) => (
              <span className="rounded-full bg-[#1b2838] border border-[#2a3f5a] px-2.5 py-0.5 text-xs font-semibold text-slate-200">
                {r.order_status}
              </span>
            ),
          },
        ]}
        extraActions={(row) => (
          <button
            type="button"
            onClick={() => setDetailOrder(row)}
            aria-label="Lihat detail pesanan"
            className="rounded-lg border border-[#2a3f5a] bg-[#1b2838] p-1.5 text-slate-300 hover:border-[#66c0f4] hover:text-white"
          >
            <Eye className="h-4 w-4" />
          </button>
        )}
        fields={[
          {
            name: "order_status",
            label: "Status Pesanan",
            type: "select",
            required: true,
            options: [
              { value: "Pending", label: "Pending" },
              { value: "Paid", label: "Paid" },
              { value: "Completed", label: "Completed" },
              { value: "Cancelled", label: "Cancelled" },
            ],
          },
        ]}
        initialFormValues={(r) => ({
          order_status: r?.order_status ?? "Pending",
        })}
        onSave={async (values, editing) => {
          if (!editing) return;
          const supabase = createClient();
          const { error } = await supabase
            .from("orders")
            .update({ order_status: String(values.order_status) })
            .eq("order_id", editing.order_id);

          if (error) {
            showToast("Gagal memperbarui status pesanan: " + error.message, "error");
            return;
          }
          showToast("Status pesanan diperbarui!", "success");
          router.refresh();
        }}
      />

      {detailOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#2a3f5a] bg-[#131c2e] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Detail Pesanan #{detailOrder.order_id}
              </h2>
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                aria-label="Tutup"
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-[#0b1220] border border-[#2a3f5a] p-4 text-xs space-y-1.5">
              <p className="text-slate-400">
                Pemain: <strong className="text-white">{detailOrder.username}</strong>
              </p>
              <p className="text-slate-400">
                Pembayaran:{" "}
                <strong className="text-white">
                  {detailOrder.payment
                    ? `${detailOrder.payment.payment_method} (${detailOrder.payment.payment_status})`
                    : "-"}
                </strong>
              </p>
              {detailOrder.payment?.transaction_reference && (
                <p className="text-slate-400">
                  Ref:{" "}
                  <span className="font-mono text-slate-200">
                    {detailOrder.payment.transaction_reference}
                  </span>
                </p>
              )}
            </div>

            <div className="divide-y divide-[#2a3f5a] max-h-60 overflow-y-auto">
              {detailOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between py-2.5 text-sm text-slate-200"
                >
                  <span>{item.game_name}</span>
                  <span className="font-semibold text-[#66c0f4]">
                    {formatRupiahAlways(item.price_at_purchase)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-between border-t border-[#2a3f5a] pt-3 text-base font-bold text-white">
              <span>Total</span>
              <span className="text-[#66c0f4]">
                {formatRupiahAlways(detailOrder.total_amount)}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
