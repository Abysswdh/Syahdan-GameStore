import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  DeveloperStatsView,
  GameRating,
  PlayerStatsView,
  PublisherStatsView,
  Role,
  User,
} from "@/types/database";

export async function getAdminDashboardData(supabase: SupabaseClient) {
  const [
    gamesCountRes,
    playersCountRes,
    monthlyRes,
    salesRes,
    ratingsRes,
    allGamesRes,
    reportRes,
  ] = await Promise.all([
    supabase.from("games").select("*", { count: "exact", head: true }),
    supabase.from("users").select("*", { count: "exact", head: true }),
    supabase
      .from("v_monthly_revenue")
      .select("month, amount")
      .order("month", { ascending: true }),
    supabase
      .from("v_game_sales")
      .select("game_id, sales_count, total_revenue")
      .order("sales_count", { ascending: false })
      .limit(5),
    supabase
      .from("v_game_ratings")
      .select("*")
      .gt("review_count", 0)
      .order("positive_percent", { ascending: false })
      .order("review_count", { ascending: false })
      .limit(5),
    supabase.from("games").select("game_id, game_name"),
    supabase
      .from("v_admin_sales_report")
      .select("*")
      .order("ordered_at", { ascending: false }),
  ]);

  const gameNameMap = new Map<number, string>();
  for (const g of allGamesRes.data ?? []) {
    gameNameMap.set(g.game_id, g.game_name);
  }

  const ordersForReport = (reportRes.data ?? []).map((o) => ({
    order_id: Number(o.order_id),
    user_id: Number(o.user_id),
    ordered_at: String(o.ordered_at),
    order_status: String(o.order_status),
    total_amount: Number(o.total_amount ?? 0),
    item_count: Number(o.item_count ?? 0),
    payment_method: String(o.payment_method ?? "-"),
    payment_status: String(o.payment_status ?? "-"),
  }));

  const totalRevenue = ordersForReport.reduce(
    (sum, o) => sum + (o.payment_status === "Paid" ? o.total_amount : 0),
    0
  );

  const monthlyRevenue = (monthlyRes.data ?? [])
    .slice(-6)
    .map((m) => ({
      month: String(m.month),
      amount: Number(m.amount ?? 0),
    }));

  const topSelling = (salesRes.data ?? []).map((s) => ({
    game_id: Number(s.game_id),
    game_name: gameNameMap.get(Number(s.game_id)) ?? `Game #${s.game_id}`,
    sales_count: Number(s.sales_count ?? 0),
    revenue: Number(s.total_revenue ?? 0),
  }));

  const topRated = ((ratingsRes.data ?? []) as GameRating[]).map((r) => ({
    ...r,
    game_name: gameNameMap.get(r.game_id) ?? `Game #${r.game_id}`,
  }));

  return {
    totalGames: gamesCountRes.count ?? 0,
    totalPlayers: playersCountRes.count ?? 0,
    totalOrders: ordersForReport.length,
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
