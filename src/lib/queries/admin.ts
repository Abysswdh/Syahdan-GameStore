import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  DeveloperStatsView,
  GameRating,
  OrderTotalView,
  Payment,
  PlayerStatsView,
  PublisherStatsView,
  Role,
  User,
} from "@/types/database";

export async function getAdminDashboardData(supabase: SupabaseClient) {
  const [
    gamesCountRes,
    playersCountRes,
    ordersRes,
    paymentsRes,
    orderItemsRes,
    ratingsRes,
    allGamesRes,
    totalsRes,
  ] = await Promise.all([
    supabase.from("games").select("*", { count: "exact", head: true }),
    supabase.from("users").select("*", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("order_id, user_id, ordered_at, order_status")
      .order("ordered_at", { ascending: false }),
    supabase.from("payments").select("*"),
    supabase.from("order_items").select("order_id, game_id, price_at_purchase"),
    supabase
      .from("v_game_ratings")
      .select("*")
      .order("positive_percent", { ascending: false })
      .order("review_count", { ascending: false })
      .limit(5),
    supabase.from("games").select("game_id, game_name, price"),
    supabase.from("v_order_totals").select("*"),
  ]);

  const payments = (paymentsRes.data ?? []) as Payment[];
  const paidPayments = payments.filter((p) => p.payment_status === "Paid");
  const totalRevenue = paidPayments.reduce(
    (sum, p) => sum + Number(p.amount ?? 0),
    0
  );

  const monthlyMap = new Map<string, number>();
  for (const p of paidPayments) {
    const dt = p.paid_at ? new Date(p.paid_at) : null;
    if (!dt || Number.isNaN(dt.getTime())) continue;
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
    monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + Number(p.amount ?? 0));
  }
  const monthlyRevenue = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([month, amount]) => ({ month, amount }));

  const gameNameMap = new Map<number, string>();
  for (const g of allGamesRes.data ?? []) {
    gameNameMap.set(g.game_id, g.game_name);
  }

  const salesMap = new Map<number, { count: number; revenue: number }>();
  for (const item of orderItemsRes.data ?? []) {
    const prev = salesMap.get(item.game_id) ?? { count: 0, revenue: 0 };
    salesMap.set(item.game_id, {
      count: prev.count + 1,
      revenue: prev.revenue + Number(item.price_at_purchase ?? 0),
    });
  }
  const topSelling = Array.from(salesMap.entries())
    .map(([game_id, stats]) => ({
      game_id,
      game_name: gameNameMap.get(game_id) ?? `Game #${game_id}`,
      sales_count: stats.count,
      revenue: stats.revenue,
    }))
    .sort((a, b) => b.sales_count - a.sales_count)
    .slice(0, 5);

  const topRated = ((ratingsRes.data ?? []) as GameRating[]).map((r) => ({
    ...r,
    game_name: gameNameMap.get(r.game_id) ?? `Game #${r.game_id}`,
  }));

  const totalsMap = new Map<number, OrderTotalView>();
  for (const t of (totalsRes.data ?? []) as OrderTotalView[]) {
    totalsMap.set(t.order_id, t);
  }

  const ordersForReport = (ordersRes.data ?? []).map((o) => {
    const t = totalsMap.get(o.order_id);
    const p = payments.find((pm) => pm.order_id === o.order_id);
    return {
      order_id: o.order_id,
      user_id: o.user_id,
      ordered_at: o.ordered_at,
      order_status: o.order_status,
      total_amount: Number(t?.total_amount ?? 0),
      item_count: Number(t?.item_count ?? 0),
      payment_method: p?.payment_method ?? "-",
      payment_status: p?.payment_status ?? "-",
    };
  });

  return {
    totalGames: gamesCountRes.count ?? 0,
    totalPlayers: playersCountRes.count ?? 0,
    totalOrders: ordersRes.data?.length ?? 0,
    totalRevenue,
    monthlyRevenue,
    topSelling,
    topRated,
    ordersForReport,
  };
}

export async function getAdminUsers(supabase: SupabaseClient) {
  const [usersRes, statsRes, userRolesRes] = await Promise.all([
    supabase.from("users").select("*").order("joined_at", { ascending: false }),
    supabase.from("v_player_stats").select("*"),
    supabase.from("user_roles").select("user_id, roles(role_name)"),
  ]);

  const statsMap = new Map<number, PlayerStatsView>();
  for (const s of (statsRes.data ?? []) as PlayerStatsView[]) {
    statsMap.set(s.user_id, s);
  }

  const rolesMap = new Map<number, string[]>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  for (const ur of (userRolesRes.data ?? []) as any[]) {
    const list = rolesMap.get(ur.user_id) ?? [];
    if (ur.roles?.role_name) list.push(ur.roles.role_name);
    rolesMap.set(ur.user_id, list);
  }

  return ((usersRes.data ?? []) as User[]).map((u) => ({
    ...u,
    roles: rolesMap.get(u.user_id) ?? [],
    game_count: statsMap.get(u.user_id)?.game_count ?? 0,
    friends_count: statsMap.get(u.user_id)?.friends_count ?? 0,
  }));
}

export async function getAdminRoles(supabase: SupabaseClient) {
  const { data } = await supabase.from("roles").select("*").order("role_id");
  return (data ?? []) as Role[];
}

export async function getAdminDevelopers(supabase: SupabaseClient) {
  const { data } = await supabase
    .from("v_developer_stats")
    .select("*")
    .order("developer_name");
  return (data ?? []) as DeveloperStatsView[];
}

export async function getAdminPublishers(supabase: SupabaseClient) {
  const { data } = await supabase
    .from("v_publisher_stats")
    .select("*")
    .order("publisher_name");
  return (data ?? []) as PublisherStatsView[];
}
