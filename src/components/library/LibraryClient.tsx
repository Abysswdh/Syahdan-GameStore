"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Gamepad2, Search } from "lucide-react";
import type { LibraryEntry } from "@/types/database";
import { formatDate, getCoverUrl } from "@/lib/utils";
import { GameCover } from "@/components/store/GameCover";

interface LibraryClientProps {
  entries: LibraryEntry[];
}

export function LibraryClient({ entries }: LibraryClientProps) {
  const [search, setSearch] = useState("");

  const filtered = entries.filter((entry) => {
    if (!search.trim()) return true;
    const name = entry.game?.game_name ?? "";
    return name.toLowerCase().includes(search.trim().toLowerCase());
  });

  if (entries.length === 0) {
    return (
      <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-12 text-center shadow-xs">
        <Gamepad2 className="mx-auto h-14 w-14 text-[#94A3B8]" />
        <h2 className="mt-4 text-xl font-bold text-[#0F172A]">
          Library Anda Masih Kosong
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          Game yang Anda beli atau klaim akan muncul di sini.
        </p>
        <Link
          href="/store"
          className="mt-6 inline-block rounded-[10px] bg-[#1568B8] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors"
        >
          Cari Game di Toko
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari game di library..."
          aria-label="Cari game di library"
          className="w-full rounded-[12px] border border-[#E2E8F0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 transition-all"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
          Tidak ada game yang cocok dengan &ldquo;{search}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-4">
          {filtered.map((entry) => {
            const game = entry.game;
            if (!game) return null;
            return (
              <Link
                key={entry.game_id}
                href={`/games/${game.game_id}`}
                className="group flex flex-col overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1568B8]/50 hover:shadow-md hover:shadow-slate-900/5"
              >
                <div className="aspect-[3/4] w-full overflow-hidden rounded-t-[13px] bg-[#F1F5F9]">
                  <GameCover
                    title={game.game_name}
                    coverUrl={getCoverUrl(game)}
                    className="h-full w-full"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <h3 className="truncate text-sm font-semibold text-[#0F172A] group-hover:text-[#1568B8] transition-colors">
                      {game.game_name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[#475569]">
                      {game.developer?.developer_name ?? "Developer"}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 pt-2.5 border-t border-[#E2E8F0] text-[11px] text-[#64748B]">
                    <Calendar className="h-3 w-3 text-[#1568B8] shrink-0" />
                    <span className="truncate">{formatDate(entry.acquired_at)}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
