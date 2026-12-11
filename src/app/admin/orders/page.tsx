import { createClient } from "@/lib/supabase/server";
import type { OrderTotalView, Payment } from "@/types/database";
import {
  OrdersAdminClient,
  type AdminOrderRow,
} from "@/app/admin/orders/OrdersAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const [ordersRes, totalsRes, itemsRes, paymentsRes, profilesRes] =
    await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .order("ordered_at", { ascending: false }),
      supabase.from("v_order_totals").select("*"),
      supabase
        .from("order_items")
        .select("order_id, price_at_purchase, games(game_name)"),
      supabase.from("payments").select("*"),
      supabase.from("users").select("user_id, username"),
    ]);

  const totalsMap = new Map<number, OrderTotalView>();
  for (const t of (totalsRes.data ?? []) as OrderTotalView[]) {
    totalsMap.set(t.order_id, t);
  }

  const paymentsMap = new Map<number, Payment>();
  for (const p of (paymentsRes.data ?? []) as Payment[]) {
    paymentsMap.set(p.order_id, p);
  }

  const usernameMap = new Map<number, string>();
  for (const u of profilesRes.data ?? []) {
    usernameMap.set(u.user_id, u.username);
  }

  const itemsMap = new Map<
    number,
    { game_name: string; price_at_purchase: number }[]
  >();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  for (const item of (itemsRes.data ?? []) as any[]) {
    const list = itemsMap.get(item.order_id) ?? [];
    list.push({
      game_name: item.games?.game_name ?? "Game",
      price_at_purchase: Number(item.price_at_purchase ?? 0),
    });
    itemsMap.set(item.order_id, list);
  }

  const rows: AdminOrderRow[] = (ordersRes.data ?? []).map((o) => {
    const t = totalsMap.get(o.order_id);
    return {
      order_id: o.order_id,
      user_id: o.user_id,
      username: usernameMap.get(o.user_id) ?? `Pemain #${o.user_id}`,
      ordered_at: o.ordered_at,
      order_status: o.order_status,
      total_amount: Number(t?.total_amount ?? 0),
      item_count: Number(t?.item_count ?? 0),
      items: itemsMap.get(o.order_id) ?? [],
      payment: paymentsMap.get(o.order_id) ?? null,
    };
  });

  return <OrdersAdminClient rows={rows} />;
}
