import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";
import { getFriendships } from "@/lib/queries/friends";
import { FriendsClient } from "@/components/friends/FriendsClient";

export const dynamic = "force-dynamic";

export default async function FriendsPage() {
  const supabase = await createClient();
  const { user } = await getCurrentUser(supabase);
  if (!user) {
    redirect("/login?next=/friends");
  }

  const friendships = await getFriendships(supabase, user.user_id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Teman &amp; Komunitas
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Kelola daftar teman dan permintaan pertemanan Anda
        </p>
      </div>

      <FriendsClient
        userId={user.user_id}
        initialFriendships={friendships}
      />
    </div>
  );
}
