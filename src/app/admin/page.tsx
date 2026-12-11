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
      color: "text-[#F8B91C]",
    },
    {
      label: "Total Pengguna",
      value: data.totalPlayers,
      icon: Users,
      color: "text-sky-400",
    },
    {
      label: "Total Pesanan",
      value: data.totalOrders,
      icon: Receipt,
      color: "text-violet-400",
    },
    {
      label: "Total Pendapatan",
      value: formatRupiahAlways(data.totalRevenue),
      icon: Banknote,
      color: "text-[#3DDC97]",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Dashboard Admin
        </h1>
        <p className="mt-1 text-sm text-[#A1A1B5]">
          Ringkasan performa Syahdan Store
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#A1A1B5]">
                  {card.label}
                </span>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <p className="mt-2 text-2xl font-bold text-white">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Monthly Revenue Chart + Top Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <TrendingUp className="h-5 w-5 text-[#F8B91C]" />
            Pendapatan per Bulan
          </h2>
          {data.monthlyRevenue.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#A1A1B5]">
              Belum ada data pembayaran berstatus Paid.
            </p>
          ) : (
            <div className="space-y-3 pt-2">
              {data.monthlyRevenue.map((item) => {
                const pct = Math.round((item.amount / maxMonthly) * 100);
                return (
                  <div key={item.month} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#A1A1B5]">
                        {item.month}
                      </span>
                      <span className="font-semibold text-[#F8B91C]">
                        {formatRupiahAlways(item.amount)}
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#14141B]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#F8B91C] to-[#FFC93D]"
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
          <div className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-6 space-y-3">
            <h2 className="text-lg font-bold text-white">
              Top 5 Game Terlaris
            </h2>
            {data.topSelling.length === 0 ? (
              <p className="text-sm text-[#A1A1B5]">Belum ada penjualan.</p>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {data.topSelling.map((g, i) => (
                  <div
                    key={g.game_id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#262633] text-xs font-bold text-[#F8B91C] shrink-0">
                        {i + 1}
                      </span>
                      <span className="truncate font-medium text-white">
                        {g.game_name}
                      </span>
                    </div>
                    <span className="text-xs text-[#A1A1B5] shrink-0">
                      {g.sales_count} terjual
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-6 space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <ThumbsUp className="h-4 w-4 text-[#F8B91C]" />
              Game Rating Tertinggi
            </h2>
            {data.topRated.length === 0 ? (
              <p className="text-sm text-[#A1A1B5]">Belum ada ulasan.</p>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {data.topRated.map((r) => (
                  <div
                    key={r.game_id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="truncate font-medium text-white">
                      {r.game_name}
                    </span>
                    <span className="text-xs font-semibold text-[#3DDC97] shrink-0">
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
