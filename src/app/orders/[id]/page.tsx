import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, CreditCard, Library } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";
import { getOrderDetail } from "@/lib/queries/orders";
import { formatDateTime, formatRupiahAlways, getCoverUrl } from "@/lib/utils";
import { GameCover } from "@/components/store/GameCover";

export const dynamic = "force-dynamic";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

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

export default async function OrderDetailPage({
  params,
  searchParams,
}: OrderDetailPageProps) {
  const { id } = await params;
  const sp = await searchParams;
  const isSuccess = sp.success === "1";

  const orderId = Number(id);
  if (Number.isNaN(orderId) || orderId <= 0) {
    notFound();
  }

  const supabase = await createClient();
  const { user } = await getCurrentUser(supabase);
  if (!user) {
    redirect(`/login?next=/orders/${orderId}`);
  }

  const detail = await getOrderDetail(supabase, orderId);
  if (!detail) {
    notFound();
  }

  const { order, total, items, payment } = detail;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-[#1568B8] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Riwayat Pesanan
      </Link>

      {isSuccess && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[14px] border border-emerald-200 bg-emerald-50 p-5"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-[#059669] animate-bounce shrink-0">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Pembayaran Berhasil!
              </h2>
              <p className="text-sm text-[#475569]">
                Terima kasih telah berbelanja di Syahdan Store. Game sudah ditambahkan ke Library Anda.
              </p>
            </div>
          </div>
          <Link
            href="/library"
            className="inline-flex items-center gap-2 rounded-[10px] bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 shrink-0 transition-colors"
          >
            <Library className="h-4 w-4" />
            Buka Library
          </Link>
        </div>
      )}

      {/* Order Header */}
      <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              Pesanan #{order.order_id}
            </h1>
            <p className="text-sm text-[#475569]">
              Dibuat pada {formatDateTime(order.ordered_at)}
            </p>
          </div>
          <span
            className={`rounded-full border px-3.5 py-1 text-xs font-semibold ${getStatusBadge(
              order.order_status
            )}`}
          >
            {order.order_status}
          </span>
        </div>

        {/* Payment Info */}
        {payment && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm">
            <div>
              <p className="text-xs font-medium text-[#64748B] flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-[#1568B8]" />
                Metode Pembayaran
              </p>
              <p className="mt-1 font-semibold text-[#0F172A]">
                {payment.payment_method}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">
                Status Pembayaran
              </p>
              <p className="mt-1 font-semibold text-[#059669]">
                {payment.payment_status}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B]">
                Referensi Transaksi
              </p>
              <p className="mt-1 font-mono text-xs text-[#475569] break-all">
                {payment.transaction_reference || "-"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Items */}
      <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#0F172A]">
          Daftar Item ({total?.item_count ?? items.length})
        </h2>

        <div className="divide-y divide-[#E2E8F0]">
          {items.map((item) => (
            <div
              key={item.game_id}
              className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-4 min-w-0">
                <GameCover
                  title={item.game?.game_name ?? `Game #${item.game_id}`}
                  coverUrl={getCoverUrl(item.game)}
                  className="h-16 w-12 rounded-[8px] shrink-0"
                />
                <div className="min-w-0">
                  <Link
                    href={`/games/${item.game_id}`}
                    className="block truncate font-semibold text-[#0F172A] hover:text-[#1568B8] transition-colors"
                  >
                    {item.game?.game_name ?? `Game #${item.game_id}`}
                  </Link>
                </div>
              </div>
              <span className="font-bold text-[#0F172A] shrink-0">
                {formatRupiahAlways(item.price_at_purchase)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-lg font-bold text-[#0F172A]">
          <span>Total Pembayaran</span>
          <span className="text-[#1568B8]">
            {formatRupiahAlways(total?.total_amount ?? 0)}
          </span>
        </div>
      </div>
    </div>
  );
}
