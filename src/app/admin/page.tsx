import {
  Gamepad2,
  Users,
  Receipt,
  Banknote,
  TrendingUp,
  ThumbsUp,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getAdminDashboardData } from "@/lib/queries/admin";
import { formatRupiahAlways } from "@/lib/utils";
import { SalesReportSection } from "@/components/admin/SalesReportSection";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const data = await getAdminDashboardData(supabase);

  const maxMonthly = Math.max(1, ...data.monthlyRevenue.map((m) => m.amount));

  const cards = [
    {
      label: "Total Game",
      value: data.totalGames,
      icon: Gamepad2,
      color: "text-[#1568B8]",
    },
    {
      label: "Total Pengguna",
      value: data.totalPlayers,
      icon: Users,
      color: "text-[#0090D1]",
    },
    {
      label: "Total Pesanan",
      value: data.totalOrders,
      icon: Receipt,
      color: "text-indigo-600",
    },
    {
      label: "Total Pendapatan",
      value: formatRupiahAlways(data.totalRevenue),
      icon: Banknote,
      color: "text-[#059669]",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Dashboard Admin
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Ringkasan performa Syahdan Game Store
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-[14px] border border-[#E2E8F0] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#475569]">
                  {card.label}
                </span>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#0F172A]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Monthly Revenue Chart + Top Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-[14px] border border-[#E2E8F0] bg-white p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
            <TrendingUp className="h-5 w-5 text-[#1568B8]" />
            Pendapatan per Bulan
          </h2>
          {data.monthlyRevenue.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#475569]">
              Belum ada data pembayaran berstatus Paid.
            </p>
          ) : (
            <div className="space-y-3 pt-2">
              {data.monthlyRevenue.map((item) => {
                const pct = Math.round((item.amount / maxMonthly) * 100);
                return (
                  <div key={item.month} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#475569]">
                        {item.month}
                      </span>
                      <span className="font-semibold text-[#1568B8]">
                        {formatRupiahAlways(item.amount)}
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1568B8] to-[#0090D1]"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#0F172A]">
              Top 5 Game Terlaris
            </h2>
            {data.topSelling.length === 0 ? (
              <p className="text-sm text-[#475569]">Belum ada penjualan.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {data.topSelling.map((g, i) => (
                  <div
                    key={g.game_id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-bold text-[#1568B8] shrink-0">
                        {i + 1}
                      </span>
                      <span className="truncate font-medium text-[#0F172A]">
                        {g.game_name}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[#475569] shrink-0">
                      {g.sales_count} terjual
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
              <ThumbsUp className="h-4 w-4 text-[#1568B8]" />
              Game Rating Tertinggi
            </h2>
            {data.topRated.length === 0 ? (
              <p className="text-sm text-[#475569]">Belum ada ulasan.</p>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {data.topRated.map((r) => (
                  <div
                    key={r.game_id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="truncate font-medium text-[#0F172A]">
                      {r.game_name}
                    </span>
                    <span className="text-xs font-semibold text-[#059669] shrink-0">
                      {r.positive_percent !== null
                        ? `${Math.round(r.positive_percent)}%`
                        : "-"}{" "}
                      ({r.review_count})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <SalesReportSection orders={data.ordersForReport} />
    </div>
  );
}
