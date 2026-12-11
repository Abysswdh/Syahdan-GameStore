"use client";

import React, { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { formatDateTime, formatRupiahAlways } from "@/lib/utils";

interface ReportOrderRow {
  order_id: number;
  user_id: number;
  ordered_at: string;
  order_status: string;
  total_amount: number;
  item_count: number;
  payment_method: string;
  payment_status: string;
}

interface SalesReportSectionProps {
  orders: ReportOrderRow[];
}

export function SalesReportSection({ orders }: SalesReportSectionProps) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const d = new Date(o.ordered_at);
      if (Number.isNaN(d.getTime())) return true;
      if (startDate) {
        const start = new Date(startDate);
        if (d < start) return false;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        if (d > end) return false;
      }
      return true;
    });
  }, [orders, startDate, endDate]);

  const totalFilteredRevenue = filtered.reduce(
    (sum, o) => sum + (o.payment_status === "Paid" ? o.total_amount : 0),
    0
  );

  const exportCsv = () => {
    const headers = [
      "Order ID",
      "User ID",
      "Tanggal",
      "Status Pesanan",
      "Jumlah Item",
      "Total (Rp)",
      "Metode Pembayaran",
      "Status Pembayaran",
    ];
    const lines = filtered.map((o) =>
      [
        o.order_id,
        o.user_id,
        `"${o.ordered_at}"`,
        o.order_status,
        o.item_count,
        o.total_amount,
        `"${o.payment_method}"`,
        o.payment_status,
      ].join(",")
    );

    const csv = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-penjualan-syahdan-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white">Laporan Penjualan</h2>
          <p className="text-xs text-[#A1A1B5]">
            Filter berdasarkan rentang tanggal dan ekspor ke CSV
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            aria-label="Tanggal mulai"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3 py-1.5 text-sm text-white"
          />
          <span className="text-[#A1A1B5] text-sm">s/d</span>
          <input
            type="date"
            aria-label="Tanggal akhir"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3 py-1.5 text-sm text-white"
          />
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#F8B91C] px-4 py-1.5 text-sm font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors"
          >
            <Download className="h-4 w-4" />
            Ekspor CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-6 text-sm text-[#A1A1B5]">
        <span>
          Jumlah Pesanan: <strong className="text-white">{filtered.length}</strong>
        </span>
        <span>
          Total Pendapatan (Paid):{" "}
          <strong className="text-[#F8B91C]">
            {formatRupiahAlways(totalFilteredRevenue)}
          </strong>
        </span>
      </div>

      <div className="overflow-x-auto max-h-72 overflow-y-auto rounded-[10px] border border-white/[0.06]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#101016] text-[#A1A1B5] uppercase sticky top-0">
            <tr>
              <th className="px-3 py-2.5">Order ID</th>
              <th className="px-3 py-2.5">Tanggal</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Pembayaran</th>
              <th className="px-3 py-2.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {filtered.slice(0, 20).map((o) => (
              <tr key={o.order_id} className="hover:bg-[#262633]">
                <td className="px-3 py-2 font-semibold text-white">
                  #{o.order_id}
                </td>
                <td className="px-3 py-2 text-[#A1A1B5]">
                  {formatDateTime(o.ordered_at)}
                </td>
                <td className="px-3 py-2 text-[#A1A1B5]">{o.order_status}</td>
                <td className="px-3 py-2 text-[#A1A1B5]">
                  {o.payment_method} ({o.payment_status})
                </td>
                <td className="px-3 py-2 text-right font-semibold text-[#F8B91C]">
                  {formatRupiahAlways(o.total_amount)}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-[#A1A1B5]">
                  Tidak ada transaksi pada rentang tanggal ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
