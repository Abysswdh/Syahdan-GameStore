"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Gamepad2, Loader2, Save, User, Users } from "lucide-react";
import type { PlayerStatsView, User as AppUser, UserRole } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { updateUserProfile } from "@/lib/queries/auth";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface ProfileClientProps {
  user: AppUser;
  email: string;
  roles: UserRole[];
  stats: PlayerStatsView | null;
}

export function ProfileClient({ user, email, roles, stats }: ProfileClientProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [username, setUsername] = useState(user.username);
  const [avatarUrl, setAvatarUrl] = useState(user.avatar_url ?? "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().length < 3) {
      showToast("Username minimal 3 karakter.", "error");
      return;
    }

    setSaving(true);
    const supabase = createClient();
    const { error } = await updateUserProfile(supabase, user.user_id, {
      username,
      avatar_url: avatarUrl || null,
    });
    setSaving(false);

    if (error) {
      showToast("Gagal memperbarui profil: " + error, "error");
      return;
    }

    showToast("Profil berhasil diperbarui!", "success");
    router.refresh();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Profile Summary Card */}
      <div className="lg:col-span-5 rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#262633] border border-white/[0.06] overflow-hidden shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={user.username}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-10 w-10 text-[#F8B91C]" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-white">
              {user.username}
            </h2>
            <p className="truncate text-sm text-[#A1A1B5]">{email || "-"}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {(roles.length > 0 ? roles : ["player"]).map((r) => (
                <span
                  key={r}
                  className="inline-block rounded-full bg-[#F8B91C]/15 border border-[#F8B91C]/30 px-2.5 py-0.5 text-xs font-semibold text-[#F8B91C] uppercase"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/[0.06]">
          <div className="rounded-[10px] bg-[#14141B] border border-white/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs text-[#A1A1B5]">
              <Gamepad2 className="h-4 w-4 text-[#F8B91C]" />
              Total Game
            </div>
            <p className="mt-1 text-2xl font-bold text-white">
              {stats?.game_count ?? 0}
            </p>
          </div>
          <div className="rounded-[10px] bg-[#14141B] border border-white/[0.06] p-4">
            <div className="flex items-center gap-2 text-xs text-[#A1A1B5]">
              <Users className="h-4 w-4 text-[#F8B91C]" />
              Total Teman
            </div>
            <p className="mt-1 text-2xl font-bold text-white">
              {stats?.friends_count ?? 0}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#A1A1B5]">
          <Calendar className="h-4 w-4 text-[#F8B91C]" />
          Bergabung sejak {formatDate(user.joined_at)}
        </div>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-6 space-y-5"
      >
        <h2 className="text-lg font-bold text-white">Edit Profil</h2>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-1.5 block text-xs font-medium text-[#A1A1B5]"
          >
            Email (tidak dapat diubah)
          </label>
          <input
            id="profile-email"
            type="email"
            disabled
            value={email}
            className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B]/60 px-3.5 py-2.5 text-sm text-[#6B6B80] cursor-not-allowed"
          />
        </div>

        <div>
          <label
            htmlFor="profile-username"
            className="mb-1.5 block text-xs font-medium text-[#A1A1B5]"
          >
            Username
          </label>
          <input
            id="profile-username"
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3.5 py-2.5 text-sm text-white focus:border-[#F8B91C] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="profile-avatar"
            className="mb-1.5 block text-xs font-medium text-[#A1A1B5]"
          >
            URL Avatar (opsional)
          </label>
          <input
            id="profile-avatar"
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://contoh.com/avatar.jpg"
            className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3.5 py-2.5 text-sm text-white placeholder-[#6B6B80] focus:border-[#F8B91C] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-[10px] bg-[#F8B91C] px-5 py-2.5 text-sm font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Simpan Perubahan
        </button>
      </form>
    </div>
  );
}
