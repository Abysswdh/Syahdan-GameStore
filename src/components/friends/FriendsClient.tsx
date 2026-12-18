"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock,
  Loader2,
  User,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import type { Friendship } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import {
  acceptFriendRequest,
  deleteFriendship,
  sendFriendRequest,
} from "@/lib/queries/friends";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface FriendsClientProps {
  userId: number;
  initialFriendships: Friendship[];
}

export function FriendsClient({
  userId,
  initialFriendships,
}: FriendsClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [usernameInput, setUsernameInput] = useState("");
  const [sending, setSending] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"accepted" | "incoming" | "outgoing">(
    "accepted"
  );

  const accepted = initialFriendships.filter((f) => f.status === "accepted");
  const incoming = initialFriendships.filter(
    (f) => f.status === "pending" && f.addressee_id === userId
  );
  const outgoing = initialFriendships.filter(
    (f) => f.status === "pending" && f.requester_id === userId
  );

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput.trim()) return;

    setSending(true);
    const supabase = createClient();
    const { error } = await sendFriendRequest(supabase, userId, usernameInput);
    setSending(false);

    if (error) {
      showToast(error, "error");
      return;
    }

    setUsernameInput("");
    showToast("Permintaan pertemanan berhasil dikirim!", "success");
    router.refresh();
  };

  const handleAccept = async (requesterId: number, addresseeId: number) => {
    const key = `${requesterId}-${addresseeId}`;
    setBusyKey(key);
    const supabase = createClient();
    const { error } = await acceptFriendRequest(
      supabase,
      requesterId,
      addresseeId
    );
    setBusyKey(null);

    if (error) {
      showToast("Gagal menerima permintaan: " + error, "error");
      return;
    }

    showToast("Permintaan pertemanan diterima!", "success");
    router.refresh();
  };

  const handleDelete = async (
    requesterId: number,
    addresseeId: number,
    label: string
  ) => {
    const key = `${requesterId}-${addresseeId}`;
    setBusyKey(key);
    const supabase = createClient();
    const { error } = await deleteFriendship(supabase, requesterId, addresseeId);
    setBusyKey(null);

    if (error) {
      showToast("Gagal memperbarui pertemanan: " + error, "error");
      return;
    }

    showToast(label, "info");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Add Friend Form */}
      <form
        onSubmit={handleSendRequest}
        className="rounded-[14px] border border-[#E2E8F0] bg-white p-5"
      >
        <h2 className="text-sm font-bold text-[#0F172A] mb-3">
          Tambah Teman Baru
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={usernameInput}
            onChange={(e) => setUsernameInput(e.target.value)}
            placeholder="Masukkan username pemain..."
            aria-label="Username teman"
            className="flex-1 rounded-[10px] border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 transition-all"
          />
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#1568B8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors disabled:opacity-60"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            Kirim Permintaan
          </button>
        </div>
      </form>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
        {[
          { key: "accepted" as const, label: `Teman (${accepted.length})` },
          {
            key: "incoming" as const,
            label: `Permintaan Masuk (${incoming.length})`,
          },
          { key: "outgoing" as const, label: `Terkirim (${outgoing.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-[10px] px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === tab.key
                ? "bg-[#1568B8] text-white"
                : "bg-white border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "accepted" &&
        (accepted.length === 0 ? (
          <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-10 text-center">
            <Users className="mx-auto h-12 w-12 text-[#94A3B8]" />
            <p className="mt-3 text-sm text-[#475569]">
              Anda belum memiliki teman. Cari pemain menggunakan username di atas!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accepted.map((f) => {
              const other =
                f.requester_id === userId ? f.addressee : f.requester;
              const key = `${f.requester_id}-${f.addressee_id}`;
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-4 rounded-[14px] border border-[#E2E8F0] bg-white p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] border border-[#E2E8F0] overflow-hidden shrink-0">
                      {other?.avatar_url ? (
                        <img
                          src={other.avatar_url}
                          alt={other.username}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User className="h-5 w-5 text-[#1568B8]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0F172A]">
                        {other?.username ?? "Pemain"}
                      </p>
                      <p className="text-xs text-[#475569]">
                        Berteman sejak {formatDate(f.created_at)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busyKey === key}
                    onClick={() =>
                      handleDelete(
                        f.requester_id,
                        f.addressee_id,
                        "Teman berhasil dihapus."
                      )
                    }
                    className="flex items-center gap-1 rounded-[10px] border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-red-100 disabled:opacity-50 transition-colors"
                  >
                    <UserMinus className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
              );
            })}
          </div>
        ))}

      {activeTab === "incoming" &&
        (incoming.length === 0 ? (
          <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#475569]">
            Tidak ada permintaan pertemanan masuk.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {incoming.map((f) => {
              const other = f.requester;
              const key = `${f.requester_id}-${f.addressee_id}`;
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-4 rounded-[14px] border border-[#1568B8]/30 bg-white p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EFF6FF] border border-[#E2E8F0] overflow-hidden shrink-0">
                      {other?.avatar_url ? (
                        <img
                          src={other.avatar_url}
                          alt={other.username}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User className="h-5 w-5 text-[#1568B8]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0F172A]">
                        {other?.username ?? `Pemain #${f.requester_id}`}
                      </p>
                      <p className="text-xs text-[#475569]">
                        Dikirim {formatDate(f.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyKey === key}
                      onClick={() => handleAccept(f.requester_id, f.addressee_id)}
                      aria-label="Terima permintaan"
                      className="rounded-[10px] bg-[#059669] p-2 text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={busyKey === key}
                      onClick={() =>
                        handleDelete(
                          f.requester_id,
                          f.addressee_id,
                          "Permintaan pertemanan ditolak."
                        )
                      }
                      aria-label="Tolak permintaan"
                      className="rounded-[10px] border border-red-200 bg-red-50 p-2 text-[#DC2626] hover:bg-red-100 disabled:opacity-50 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

      {activeTab === "outgoing" &&
        (outgoing.length === 0 ? (
          <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#475569]">
            Tidak ada permintaan pertemanan yang sedang menunggu.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {outgoing.map((f) => {
              const other = f.addressee;
              const key = `${f.requester_id}-${f.addressee_id}`;
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-4 rounded-[14px] border border-[#E2E8F0] bg-white p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F1F5F9] border border-[#E2E8F0] overflow-hidden shrink-0">
                      {other?.avatar_url ? (
                        <img
                          src={other.avatar_url}
                          alt={other.username}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User className="h-5 w-5 text-[#64748B]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0F172A]">
                        {other?.username ?? `Pemain #${f.addressee_id}`}
                      </p>
                      <p className="flex items-center gap-1 text-xs font-medium text-[#B45309]">
                        <Clock className="h-3 w-3" /> Menunggu konfirmasi
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busyKey === key}
                    onClick={() =>
                      handleDelete(
                        f.requester_id,
                        f.addressee_id,
                        "Permintaan pertemanan dibatalkan."
                      )
                    }
                    className="rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] hover:border-red-300 hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-50 transition-colors"
                  >
                    Batalkan
                  </button>
                </div>
              );
            })}
          </div>
        ))}
    </div>
  );
}
