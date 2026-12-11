import type { SupabaseClient } from "@supabase/supabase-js";
import type { Friendship, PublicProfile } from "@/types/database";

export async function getFriendships(
  supabase: SupabaseClient,
  userId: number
): Promise<Friendship[]> {
  const { data, error } = await supabase
    .from("friendships")
    .select("*")
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
    .order("created_at", { ascending: false });

  if (error || !data || data.length === 0) return [];

  const userIds = Array.from(
    new Set(data.flatMap((f) => [f.requester_id, f.addressee_id]))
  );

  const { data: profiles } = await supabase
    .from("public_profiles")
    .select("*")
    .in("user_id", userIds);

  const profileMap = new Map<number, PublicProfile>();
  for (const p of (profiles ?? []) as PublicProfile[]) {
    profileMap.set(p.user_id, p);
  }

  return data.map((f) => ({
    ...f,
    requester: profileMap.get(f.requester_id) ?? null,
    addressee: profileMap.get(f.addressee_id) ?? null,
  })) as Friendship[];
}

export async function sendFriendRequest(
  supabase: SupabaseClient,
  requesterId: number,
  targetUsername: string
): Promise<{ error: string | null }> {
  const clean = targetUsername.trim();
  if (!clean) {
    return { error: "Masukkan username tujuan." };
  }

  const { data: target, error: findErr } = await supabase
    .from("public_profiles")
    .select("*")
    .ilike("username", clean)
    .maybeSingle();

  if (findErr || !target) {
    return { error: `Pengguna "${clean}" tidak ditemukan.` };
  }

  if (target.user_id === requesterId) {
    return { error: "Anda tidak bisa menambahkan diri sendiri sebagai teman." };
  }

  const { data: existing } = await supabase
    .from("friendships")
    .select("*")
    .or(
      `and(requester_id.eq.${requesterId},addressee_id.eq.${target.user_id}),and(requester_id.eq.${target.user_id},addressee_id.eq.${requesterId})`
    )
    .maybeSingle();

  if (existing) {
    if (existing.status === "accepted") {
      return { error: `Anda sudah berteman dengan ${target.username}.` };
    }
    if (existing.status === "pending") {
      return { error: `Permintaan pertemanan dengan ${target.username} masih tertunda.` };
    }
    return { error: "Tidak dapat mengirim permintaan pertemanan." };
  }

  const { error } = await supabase.from("friendships").insert({
    requester_id: requesterId,
    addressee_id: target.user_id,
    status: "pending",
  });

  return { error: error ? error.message : null };
}

export async function acceptFriendRequest(
  supabase: SupabaseClient,
  requesterId: number,
  addresseeId: number
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from("friendships")
    .update({ status: "accepted" })
    .eq("requester_id", requesterId)
    .eq("addressee_id", addresseeId);

  return { error: error ? error.message : null };
}

export async function deleteFriendship(
  supabase: SupabaseClient,
  requesterId: number,
  addresseeId: number
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from("friendships")
    .delete()
    .eq("requester_id", requesterId)
    .eq("addressee_id", addresseeId);

  return { error: error ? error.message : null };
}
