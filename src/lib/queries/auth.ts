import type { SupabaseClient, User as SupabaseAuthUser } from "@supabase/supabase-js";
import type { PlayerStatsView, User, UserRole } from "@/types/database";

export interface CurrentUserContext {
  authUser: SupabaseAuthUser | null;
  user: User | null;
  roles: UserRole[];
  isAdmin: boolean;
}

export async function getCurrentUser(
  supabase: SupabaseClient
): Promise<CurrentUserContext> {
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return { authUser: null, user: null, roles: [], isAdmin: false };
  }

  const { data: userRow, error } = await supabase
    .from("users")
    .select("*")
    .eq("auth_user_id", authUser.id)
    .single();

  if (error || !userRow) {
    return { authUser, user: null, roles: [], isAdmin: false };
  }

  const { data: userRolesData } = await supabase
    .from("user_roles")
    .select("roles(role_name)")
    .eq("user_id", userRow.user_id);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const roles: UserRole[] = (userRolesData ?? [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((r: any) => r.roles?.role_name)
    .filter(Boolean);

  return {
    authUser,
    user: userRow as User,
    roles,
    isAdmin: roles.includes("admin"),
  };
}

export async function getPlayerStats(
  supabase: SupabaseClient,
  userId: number
): Promise<PlayerStatsView | null> {
  const { data, error } = await supabase
    .from("v_player_stats")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return data as PlayerStatsView;
}

export async function updateUserProfile(
  supabase: SupabaseClient,
  userId: number,
  updates: { username: string; avatar_url: string | null }
): Promise<{ data: User | null; error: string | null }> {
  const { data, error } = await supabase
    .from("users")
    .update({
      username: updates.username.trim(),
      avatar_url: updates.avatar_url?.trim() || null,
    })
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    if (error.message.includes("duplicate") || error.code === "23505") {
      return { data: null, error: "Username sudah digunakan oleh pemain lain." };
    }
    return { data: null, error: error.message };
  }
  return { data: data as User, error: null };
}
