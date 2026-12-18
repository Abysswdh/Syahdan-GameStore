import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser, getPlayerStats } from "@/lib/queries/auth";
import { ProfileClient } from "@/components/profile/ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { authUser, user, roles } = await getCurrentUser(supabase);
  if (!user) {
    redirect("/login?next=/profile");
  }

  const stats = await getPlayerStats(supabase, user.user_id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Profil Saya
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Lihat statistik akun dan perbarui informasi profil Anda
        </p>
      </div>

      <ProfileClient
        user={user}
        email={authUser?.email ?? ""}
        roles={roles}
        stats={stats}
      />
    </div>
  );
}
