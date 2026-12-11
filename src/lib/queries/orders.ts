import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Order,
  OrderItem,
  OrderTotalView,
  Payment,
} from "@/types/database";

export interface OrderSummary extends Order {
  total_amount: number;
  item_count: number;
  payment: Payment | null;
}

export async function getPlayerOrders(
  supabase: SupabaseClient,
  userId: number
): Promise<OrderSummary[]> {
  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("ordered_at", { ascending: false });

  if (error || !orders || orders.length === 0) return [];

  const orderIds = orders.map((o) => o.order_id);
  const [totalsRes, paymentsRes] = await Promise.all([
    supabase.from("v_order_totals").select("*").in("order_id", orderIds),
    supabase.from("payments").select("*").in("order_id", orderIds),
  ]);

  const totalsMap = new Map<number, OrderTotalView>();
  for (const t of (totalsRes.data ?? []) as OrderTotalView[]) {
    totalsMap.set(t.order_id, t);
  }

  const paymentsMap = new Map<number, Payment>();
  for (const p of (paymentsRes.data ?? []) as Payment[]) {
    paymentsMap.set(p.order_id, p);
  }

  return (orders as Order[]).map((o) => {
    const t = totalsMap.get(o.order_id);
    return {
      ...o,
      total_amount: Number(t?.total_amount ?? 0),
      item_count: Number(t?.item_count ?? 0),
      payment: paymentsMap.get(o.order_id) ?? null,
    };
  });
}

export interface OrderDetailData {
  order: Order;
  total: OrderTotalView | null;
  items: OrderItem[];
  payment: Payment | null;
}

export async function getOrderDetail(
  supabase: SupabaseClient,
  orderId: number
): Promise<OrderDetailData | null> {
  const { data: order, error } = await supabase
    .from("orders")
    .select("*")
    .eq("order_id", orderId)
    .maybeSingle();

  if (error || !order) return null;

  const [totalRes, itemsRes, paymentRes] = await Promise.all([
    supabase
      .from("v_order_totals")
      .select("*")
      .eq("order_id", orderId)
      .maybeSingle(),
    supabase
      .from("order_items")
      .select(
        "order_id, game_id, price_at_purchase, games(game_id, publisher_id, developer_id, game_name, description, release_date, price, is_active, game_pictures(picture_id, game_id, picture_url, picture_type, is_primary))"
      )
      .eq("order_id", orderId),
    supabase
      .from("payments")
      .select("*")
      .eq("order_id", orderId)
      .maybeSingle(),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const items: OrderItem[] = (itemsRes.data ?? []).map((row: any) => ({
    order_id: row.order_id,
    game_id: row.game_id,
    price_at_purchase: Number(row.price_at_purchase ?? 0),
    game: row.games
      ? {
          ...row.games,
          pictures: row.games.game_pictures ?? [],
        }
      : null,
  }));

  return {
    order: order as Order,
    total: (totalRes.data as OrderTotalView) ?? null,
    items,
    payment: (paymentRes.data as Payment) ?? null,
  };
}
