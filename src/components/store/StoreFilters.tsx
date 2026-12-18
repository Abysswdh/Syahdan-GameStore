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
        <p className="mb-2 text-xs font-semibold text-[#475569]">Genre</p>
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
                    ? "border-[#1568B8] bg-[#EFF6FF] text-[#1568B8] font-semibold"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]"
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
            className="mb-1 block text-xs font-semibold text-[#475569]"
          >
            Developer
          </label>
          <select
            id="filter-dev"
            value={developer}
            onChange={(e) => setDeveloper(e.target.value)}
            className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20"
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
            className="mb-1 block text-xs font-semibold text-[#475569]"
          >
            Publisher
          </label>
          <select
            id="filter-pub"
            value={publisher}
            onChange={(e) => setPublisher(e.target.value)}
            className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20"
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
          <div className="mb-1 flex justify-between text-xs font-semibold text-[#475569]">
            <label htmlFor="filter-price">Harga Maksimal</label>
            <span className="text-[#1568B8]">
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
            className="w-full accent-[#1568B8] disabled:opacity-40 mt-2"
          />
        </div>
      </div>

      {/* Toggles & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E2E8F0]">
        <div className="flex flex-wrap items-center gap-5">
          <label className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={free}
              onChange={(e) => setFree(e.target.checked)}
              className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1568B8]"
            />
            Gratis saja
          </label>

          {isLoggedIn && (
            <label className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={unowned}
                onChange={(e) => setUnowned(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1568B8]"
              />
              Belum dimiliki
            </label>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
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
            className="rounded-[10px] bg-[#1568B8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F5298] transition-colors"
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
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari judul game..."
            aria-label="Cari judul game"
            className="w-full rounded-[12px] border border-[#E2E8F0] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 transition-all"
          />
        </form>

        <select
          aria-label="Urutkan game"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            pushUrl({ sort: e.target.value });
          }}
          className="rounded-[10px] border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20"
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
              ? "border-[#1568B8] bg-[#EFF6FF] text-[#1568B8]"
              : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filter
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1568B8] px-1.5 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Desktop Collapsible Filter Bar */}
      {drawerOpen && (
        <div className="hidden md:block rounded-[14px] border border-[#E2E8F0] bg-white p-5 shadow-xs">
          {filterBody}
        </div>
      )}

      {/* Mobile Bottom-Sheet Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter Katalog"
          className="md:hidden fixed inset-0 z-50 flex items-end bg-slate-900/40 backdrop-blur-xs"
        >
          <div className="w-full max-h-[85vh] overflow-y-auto rounded-t-2xl border-t border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F172A]">
                Filter Game
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup filter"
                className="text-[#94A3B8] hover:text-[#0F172A]"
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
