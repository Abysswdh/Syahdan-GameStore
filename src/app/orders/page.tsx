import Link from "next/link";
import { redirect } from "next/navigation";
import { Receipt, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";
import { getPlayerOrders } from "@/lib/queries/orders";
import { formatDateTime, formatRupiahAlways } from "@/lib/utils";

export const dynamic = "force-dynamic";

function getStatusBadge(status: string) {
  switch (status) {
    case "Completed":
      return "bg-emerald-50 text-[#059669] border-emerald-200";
    case "Paid":
      return "bg-[#EFF6FF] text-[#1568B8] border-[#1568B8]/25";
    case "Pending":
      return "bg-amber-50 text-[#B45309] border-amber-200";
    case "Cancelled":
    case "Failed":
    case "Refunded":
      return "bg-red-50 text-[#DC2626] border-red-200";
    default:
      return "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]";
  }
}

export default async function OrdersPage() {
  const supabase = await createClient();
  const { user } = await getCurrentUser(supabase);
  if (!user) {
    redirect("/login?next=/orders");
  }

  const orders = await getPlayerOrders(supabase, user.user_id);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Riwayat Pesanan
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Daftar transaksi pembelian game Anda
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-12 text-center shadow-xs">
          <Receipt className="mx-auto h-14 w-14 text-[#94A3B8]" />
          <h2 className="mt-4 text-xl font-bold text-[#0F172A]">
            Belum Ada Pesanan
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Riwayat pembelian game Anda akan muncul di sini.
          </p>
          <Link
            href="/store"
            className="mt-6 inline-block rounded-[10px] bg-[#1568B8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.order_id}
              href={`/orders/${order.order_id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[14px] border border-[#E2E8F0] bg-white p-5 hover:border-[#1568B8]/50 hover:shadow-xs transition-all"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-base font-bold text-[#0F172A]">
                    Pesanan #{order.order_id}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(
                      order.order_status
                    )}`}
                  >
                    {order.order_status}
                  </span>
                </div>
                <p className="text-xs text-[#475569]">
                  {formatDateTime(order.ordered_at)} &middot; {order.item_count} item
                  {order.payment ? ` · ${order.payment.payment_method}` : ""}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <span className="text-lg font-bold text-[#1568B8]">
                  {formatRupiahAlways(order.total_amount)}
                </span>
                <ArrowRight className="h-4 w-4 text-[#94A3B8]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
