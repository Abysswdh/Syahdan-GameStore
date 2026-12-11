import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/types/database";
import {
  UserRolesAdminClient,
  type AdminUserRoleRow,
} from "@/app/admin/user-roles/UserRolesAdminClient";

export const dynamic = "force-dynamic";

export default async function AdminUserRolesPage() {
  const supabase = await createClient();
  const [urRes, usersRes, rolesRes] = await Promise.all([
    supabase
      .from("user_roles")
      .select("*")
      .order("assigned_at", { ascending: false }),
    supabase.from("users").select("user_id, username").order("username"),
    supabase.from("roles").select("*").order("role_id"),
  ]);

  const userMap = new Map<number, string>();
  for (const u of usersRes.data ?? []) {
    userMap.set(u.user_id, u.username);
  }
  const roleMap = new Map<number, string>();
  for (const r of (rolesRes.data ?? []) as Role[]) {
    roleMap.set(r.role_id, r.role_name);
  }

  const rows: AdminUserRoleRow[] = (urRes.data ?? []).map((ur) => ({
    user_id: ur.user_id,
    role_id: ur.role_id,
    username: userMap.get(ur.user_id) ?? `User #${ur.user_id}`,
    role_name: roleMap.get(ur.role_id) ?? `Role #${ur.role_id}`,
    assigned_at: ur.assigned_at,
  }));

  return (
    <UserRolesAdminClient
      rows={rows}
      users={usersRes.data ?? []}
      roles={(rolesRes.data ?? []) as Role[]}
    />
  );
}
