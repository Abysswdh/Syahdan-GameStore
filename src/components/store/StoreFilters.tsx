"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import type { Developer, Genre, Publisher } from "@/types/database";
import { formatRupiahAlways } from "@/lib/utils";

interface StoreFiltersProps {
  genres: Genre[];
  developers: Developer[];
  publishers: Publisher[];
  isLoggedIn: boolean;
  initialValues: {
    q: string;
    genreIds: number[];
    developer: string;
    publisher: string;
    maxPrice: number;
    free: boolean;
    unowned: boolean;
    sort: string;
  };
}

export function StoreFilters({
  genres,
  developers,
  publishers,
  isLoggedIn,
  initialValues,
}: StoreFiltersProps) {
  const router = useRouter();
  const [q, setQ] = useState(initialValues.q);
  const [genreIds, setGenreIds] = useState<number[]>(initialValues.genreIds);
  const [developer, setDeveloper] = useState(initialValues.developer);
  const [publisher, setPublisher] = useState(initialValues.publisher);
  const [maxPrice, setMaxPrice] = useState<number>(initialValues.maxPrice);
  const [free, setFree] = useState(initialValues.free);
  const [unowned, setUnowned] = useState(initialValues.unowned);
  const [sort, setSort] = useState(initialValues.sort || "terbaru");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const pushUrl = (overrides?: {
    q?: string;
    genreIds?: number[];
    developer?: string;
    publisher?: string;
    maxPrice?: number;
    free?: boolean;
    unowned?: boolean;
    sort?: string;
  }) => {
    const vals = {
      q,
      genreIds,
      developer,
      publisher,
      maxPrice,
      free,
      unowned,
      sort,
      ...overrides,
    };

    const params = new URLSearchParams();
    if (vals.q.trim()) params.set("q", vals.q.trim());
    if (vals.genreIds.length > 0) {
      params.set("genre", vals.genreIds.join(","));
    }
    if (vals.developer) params.set("developer", vals.developer);
    if (vals.publisher) params.set("publisher", vals.publisher);
    if (vals.free) {
      params.set("free", "1");
    } else if (vals.maxPrice < 1000000) {
      params.set("maxPrice", String(vals.maxPrice));
    }
    if (vals.unowned) params.set("unowned", "1");
    if (vals.sort && vals.sort !== "terbaru") params.set("sort", vals.sort);

    const qs = params.toString();
    router.push(qs ? `/store?${qs}` : "/store");
  };

  const toggleGenre = (gid: number) => {
    setGenreIds((prev) =>
      prev.includes(gid) ? prev.filter((id) => id !== gid) : [...prev, gid]
    );
  };

  const handleReset = () => {
    setQ("");
    setGenreIds([]);
    setDeveloper("");
    setPublisher("");
    setMaxPrice(1000000);
    setFree(false);
    setUnowned(false);
    setSort("terbaru");
    setDrawerOpen(false);
    router.push("/store");
  };

  const activeFilterCount =
    genreIds.length +
    (developer ? 1 : 0) +
    (publisher ? 1 : 0) +
    (free ? 1 : 0) +
    (unowned ? 1 : 0) +
    (maxPrice < 1000000 && !free ? 1 : 0);

  const filterBody = (
    <div className="space-y-4">
      {/* Genre Multi-select Chips */}
      <div>
        <p className="mb-2 text-xs font-semibold text-[#A1A1B5]">Genre</p>
        <div className="flex flex-wrap gap-1.5">
          {genres.map((g) => {
            const active = genreIds.includes(g.genre_id);
            return (
              <button
                key={g.genre_id}
                type="button"
                onClick={() => toggleGenre(g.genre_id)}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                  active
                    ? "border-[#F8B91C] bg-[#F8B91C]/20 text-[#F8B91C]"
                    : "border-white/[0.06] bg-[#14141B] text-[#A1A1B5] hover:text-white"
                }`}
              >
                {g.genre_name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Developer, Publisher & Price Slider */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label
            htmlFor="filter-dev"
            className="mb-1 block text-xs font-medium text-[#A1A1B5]"
          >
            Developer
          </label>
          <select
            id="filter-dev"
            value={developer}
            onChange={(e) => setDeveloper(e.target.value)}
            className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3 py-2 text-sm text-white focus:border-[#F8B91C] focus:outline-none"
          >
            <option value="">Semua Developer</option>
            {developers.map((d) => (
              <option key={d.developer_id} value={d.developer_id}>
                {d.developer_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-pub"
            className="mb-1 block text-xs font-medium text-[#A1A1B5]"
          >
            Publisher
          </label>
          <select
            id="filter-pub"
            value={publisher}
            onChange={(e) => setPublisher(e.target.value)}
            className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3 py-2 text-sm text-white focus:border-[#F8B91C] focus:outline-none"
          >
            <option value="">Semua Publisher</option>
            {publishers.map((p) => (
              <option key={p.publisher_id} value={p.publisher_id}>
                {p.publisher_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-xs font-medium text-[#A1A1B5]">
            <label htmlFor="filter-price">Harga Maksimal</label>
            <span className="text-[#F8B91C]">
              {free
                ? "Gratis"
                : maxPrice >= 1000000
                ? "Semua Harga"
                : formatRupiahAlways(maxPrice)}
            </span>
          </div>
          <input
            id="filter-price"
            type="range"
            min={0}
            max={1000000}
            step={25000}
            disabled={free}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#F8B91C] disabled:opacity-40 mt-2"
          />
        </div>
      </div>

      {/* Toggles & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/[0.06]">
        <div className="flex flex-wrap items-center gap-5">
          <label className="flex items-center gap-2 text-xs sm:text-sm text-white cursor-pointer">
            <input
              type="checkbox"
              checked={free}
              onChange={(e) => setFree(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-[#14141B] accent-[#F8B91C]"
            />
            Gratis saja
          </label>

          {isLoggedIn && (
            <label className="flex items-center gap-2 text-xs sm:text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                checked={unowned}
                onChange={(e) => setUnowned(e.target.checked)}
                className="h-4 w-4 rounded border-white/20 bg-[#14141B] accent-[#F8B91C]"
              />
              Belum dimiliki
            </label>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/10 px-3.5 py-2 text-xs font-medium text-[#A1A1B5] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              pushUrl();
            }}
            className="rounded-[10px] bg-[#F8B91C] px-4 py-2 text-xs font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors"
          >
            Terapkan Filter
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pushUrl();
          }}
          className="relative flex-1 min-w-[200px]"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B6B80]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari judul game..."
            aria-label="Cari judul game"
            className="w-full rounded-[12px] border border-white/[0.06] bg-[#1D1D27] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#6B6B80] focus:border-[#F8B91C] focus:outline-none"
          />
        </form>

        <select
          aria-label="Urutkan game"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            pushUrl({ sort: e.target.value });
          }}
          className="rounded-[10px] border border-white/[0.06] bg-[#1D1D27] px-3.5 py-2.5 text-sm text-white focus:border-[#F8B91C] focus:outline-none"
        >
          <option value="terbaru">Terbaru</option>
          <option value="termurah">Termurah</option>
          <option value="termahal">Termahal</option>
          <option value="rating">Rating tertinggi</option>
        </select>

        <button
          type="button"
          onClick={() => setDrawerOpen((p) => !p)}
          className={`inline-flex items-center gap-2 rounded-[10px] border px-4 py-2.5 text-sm font-semibold transition-colors ${
            drawerOpen || activeFilterCount > 0
              ? "border-[#F8B91C] bg-[#F8B91C]/15 text-[#F8B91C]"
              : "border-white/[0.06] bg-[#1D1D27] text-white hover:border-[#F8B91C]/50"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filter
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F8B91C] px-1.5 text-[11px] font-bold text-[#14141B]">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Desktop Collapsible Filter Bar */}
      {drawerOpen && (
        <div className="hidden md:block rounded-[14px] border border-white/[0.06] bg-[#1D1D27] p-5">
          {filterBody}
        </div>
      )}

      {/* Mobile Bottom-Sheet Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter Katalog"
          className="md:hidden fixed inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm"
        >
          <div className="w-full max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-white/10 bg-[#1D1D27] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Filter Game</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup filter"
                className="text-[#A1A1B5] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterBody}
          </div>
        </div>
      )}
    </div>
  );
}
