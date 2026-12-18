import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";
import { getLibraryGames } from "@/lib/queries/library";
import { LibraryClient } from "@/components/library/LibraryClient";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const supabase = await createClient();
  const { user } = await getCurrentUser(supabase);
  if (!user) {
    redirect("/login?next=/library");
  }

  const entries = await getLibraryGames(supabase, user.user_id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
          Library Game Saya
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Koleksi {entries.length} game yang sudah Anda miliki
        </p>
      </div>

      <LibraryClient entries={entries} />
    </div>
  );
}
