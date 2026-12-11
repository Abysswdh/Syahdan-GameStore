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
      return "bg-[#3DDC97]/15 text-[#3DDC97] border-[#3DDC97]/30";
    case "Paid":
      return "bg-sky-500/15 text-sky-400 border-sky-500/30";
    case "Pending":
      return "bg-[#F8B91C]/15 text-[#F8B91C] border-[#F8B91C]/30";
    case "Cancelled":
    case "Failed":
    case "Refunded":
      return "bg-[#FF5C6C]/15 text-[#FF5C6C] border-[#FF5C6C]/30";
    default:
      return "bg-white/10 text-[#A1A1B5] border-white/10";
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
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Riwayat Pesanan
        </h1>
        <p className="mt-1 text-sm text-[#A1A1B5]">
          Daftar transaksi pembelian game Anda
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-12 text-center">
          <Receipt className="mx-auto h-14 w-14 text-[#6B6B80]" />
          <h2 className="mt-4 text-xl font-bold text-white">
            Belum Ada Pesanan
          </h2>
          <p className="mt-1 text-sm text-[#A1A1B5]">
            Riwayat pembelian game Anda akan muncul di sini.
          </p>
          <Link
            href="/store"
            className="mt-6 inline-block rounded-[10px] bg-[#F8B91C] px-6 py-2.5 text-sm font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors"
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
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-5 hover:border-[#F8B91C]/60 hover:bg-[#262633] transition-colors"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-base font-bold text-white">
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
                <p className="text-xs text-[#A1A1B5]">
                  {formatDateTime(order.ordered_at)} &middot; {order.item_count} item
                  {order.payment ? ` · ${order.payment.payment_method}` : ""}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <span className="text-lg font-bold text-[#F8B91C]">
                  {formatRupiahAlways(order.total_amount)}
                </span>
                <ArrowRight className="h-4 w-4 text-[#A1A1B5]" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
