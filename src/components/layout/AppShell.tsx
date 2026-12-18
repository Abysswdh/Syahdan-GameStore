"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Store,
  Library,
  Heart,
  Receipt,
  Users,
  ShoppingCart,
  ShieldCheck,
  Search,
  User as UserIcon,
  LogOut,
  X,
  ChevronDown,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { searchGamesQuick } from "@/lib/queries/games";
import type { GameWithDetails, User as AppUser } from "@/types/database";
import { formatRupiah, getCoverUrl } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { AuthModal } from "@/components/auth/AuthModal";
import type { AuthMode } from "@/components/auth/AuthCard";

interface AppShellProps {
  user: AppUser | null;
  isAdmin: boolean;
  cartCount: number;
  children: React.ReactNode;
}

export function AppShell({
  user,
  isAdmin,
  cartCount,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { showToast } = useToast();

  const isAdminRoute = pathname.startsWith("/admin");
  const isAuthRoute = pathname === "/login" || pathname === "/register";
  const hidePlayerNav = isAdminRoute || isAuthRoute;

  // Auth modal state (blurred popup when logged out)
  const [authModal, setAuthModal] = useState<{
    mode: AuthMode;
    redirectTo: string;
  } | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GameWithDetails[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Avatar dropdown state
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const avatarMenuRef = useRef<HTMLDivElement>(null);

  // Debounced live search
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      const supabase = createClient();
      const results = await searchGamesQuick(supabase, q);
      setSuggestions(results);
      setShowSuggestions(true);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
      if (
        avatarMenuRef.current &&
        !avatarMenuRef.current.contains(e.target as Node)
      ) {
        setAvatarMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    setMobileSearchOpen(false);
    const q = searchQuery.trim();
    router.push(q ? `/store?q=${encodeURIComponent(q)}` : "/store");
  };

  const handleLogout = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      showToast("Gagal keluar: " + error.message, "error");
      return;
    }
    setAvatarMenuOpen(false);
    showToast("Berhasil keluar dari akun.", "success");
    window.location.assign("/");
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const sidebarItems = [
    { href: "/", label: "Beranda", icon: Home, requiresAuth: false },
    { href: "/store", label: "Toko", icon: Store, requiresAuth: false },
    { href: "/library", label: "Library", icon: Library, requiresAuth: true },
    { href: "/wishlist", label: "Wishlist", icon: Heart, requiresAuth: true },
    { href: "/orders", label: "Riwayat Pesanan", icon: Receipt, requiresAuth: true },
    { href: "/friends", label: "Teman", icon: Users, requiresAuth: true },
    { href: "/cart", label: "Keranjang", icon: ShoppingCart, requiresAuth: true },
  ];

  const handleProtectedClick = (
    e: React.MouseEvent,
    item: { href: string; requiresAuth: boolean }
  ) => {
    if (item.requiresAuth && !user) {
      e.preventDefault();
      setAuthModal({ mode: "login", redirectTo: item.href });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Sticky Topbar */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="flex h-full items-center justify-between gap-3 px-4 lg:px-6">
          {/* Left: Brand */}
          <Link
            href="/"
            className="flex items-center shrink-0 focus:outline-none focus:ring-2 focus:ring-[#1568B8] rounded-lg px-1 py-0.5"
          >
            <BrandLogo variant="horizontal" heightClass="h-10 sm:h-11" />
          </Link>

          {/* Center: Wide Search Bar (Desktop/Tablet) */}
          <div
            ref={searchBoxRef}
            className="hidden md:block relative flex-1 max-w-xl mx-4"
          >
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari game, genre, developer..."
                aria-label="Cari game, genre, developer"
                className="w-full rounded-[12px] border border-[#E2E8F0] bg-[#F1F5F9] py-2 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:bg-white focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 transition-all"
              />
            </form>

            {/* Live Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white shadow-xl shadow-slate-900/10 z-50">
                {suggestions.map((g) => {
                  const thumb = getCoverUrl(g);
                  return (
                    <Link
                      key={g.game_id}
                      href={`/games/${g.game_id}`}
                      onClick={() => setShowSuggestions(false)}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F1F5F9] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-8 rounded bg-[#F1F5F9] border border-[#E2E8F0] overflow-hidden shrink-0 flex items-center justify-center text-[10px] font-bold text-[#475569]">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={g.game_name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            g.game_name.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <span className="truncate text-sm font-medium text-[#0F172A]">
                          {g.game_name}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#1568B8] shrink-0">
                        {formatRupiah(g.price)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Mobile Search Toggle */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((p) => !p)}
              aria-label="Buka pencarian"
              className="md:hidden flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#E2E8F0] bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 transition-colors"
            >
              {mobileSearchOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </button>

            {user ? (
              <>
                <Link
                  href="/cart"
                  aria-label="Keranjang Belanja"
                  className="relative flex h-9 items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-[#0F172A] hover:border-[#1568B8]/50 hover:bg-[#EFF6FF]/50 transition-colors"
                >
                  <ShoppingCart className="h-4 w-4 text-[#1568B8]" />
                  {cartCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1568B8] px-1.5 text-[11px] font-bold text-white">
                      {cartCount}
                    </span>
                  )}
                </Link>

                {/* Avatar Dropdown */}
                <div ref={avatarMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setAvatarMenuOpen((p) => !p)}
                    aria-expanded={avatarMenuOpen}
                    aria-label="Menu pengguna"
                    className="flex items-center gap-2 rounded-[10px] border border-[#E2E8F0] bg-white py-1.5 pl-2 pr-2.5 text-sm font-medium text-[#0F172A] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EFF6FF] overflow-hidden">
                      {user.avatar_url ? (
                        <img
                          src={user.avatar_url}
                          alt={user.username}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserIcon className="h-3.5 w-3.5 text-[#1568B8]" />
                      )}
                    </div>
                    <span className="hidden sm:inline max-w-[100px] truncate text-xs font-semibold text-[#0F172A]">
                      {user.username}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
                  </button>

                  {avatarMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-48 overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white py-1.5 shadow-xl shadow-slate-900/10 z-50">
                      <Link
                        href="/profile"
                        onClick={() => setAvatarMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                      >
                        <UserIcon className="h-4 w-4 text-[#64748B]" />
                        Profil
                      </Link>
                      <Link
                        href="/orders"
                        onClick={() => setAvatarMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                      >
                        <Receipt className="h-4 w-4 text-[#64748B]" />
                        Pesanan
                      </Link>
                      <Link
                        href="/wishlist"
                        onClick={() => setAvatarMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                      >
                        <Heart className="h-4 w-4 text-[#64748B]" />
                        Wishlist
                      </Link>
                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setAvatarMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-[#1568B8] hover:bg-[#EFF6FF] transition-colors"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Panel Admin
                        </Link>
                      )}
                      <div className="my-1 border-t border-[#E2E8F0]" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-medium text-[#DC2626] hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : !isAuthRoute ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setAuthModal({
                      mode: "register",
                      redirectTo: pathname || "/",
                    })
                  }
                  className="rounded-[10px] border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
                >
                  Daftar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAuthModal({
                      mode: "login",
                      redirectTo: pathname || "/",
                    })
                  }
                  className="rounded-[10px] bg-[#1568B8] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors shadow-xs"
                >
                  Masuk
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Mobile Expandable Search */}
        {mobileSearchOpen && (
          <div className="md:hidden border-b border-[#E2E8F0] bg-white px-4 py-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari game, genre, developer..."
                className="w-full rounded-[12px] border border-[#E2E8F0] bg-[#F1F5F9] py-2 pl-9 pr-4 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:bg-white focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20"
              />
            </form>
          </div>
        )}
      </header>

      {/* Main Layout */}
      <div className="flex flex-1">
        {/* Left Navigation Sidebar (Player pages only, hidden on admin & standalone auth routes) */}
        {!hidePlayerNav && (
          <aside
            aria-label="Navigasi Samping"
            className="hidden md:flex flex-col justify-between sticky top-16 h-[calc(100vh-4rem)] w-[68px] lg:w-[228px] shrink-0 border-r border-[#E2E8F0] bg-white py-4"
          >
            <nav className="space-y-1 px-2.5">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                const href =
                  item.requiresAuth && !user
                    ? `/login?next=${encodeURIComponent(item.href)}`
                    : item.href;
                return (
                  <Link
                    key={item.href}
                    href={href}
                    onClick={(e) => handleProtectedClick(e, item)}
                    title={item.label}
                    className={`relative flex items-center justify-center lg:justify-start gap-3 rounded-[10px] px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? "bg-[#EFF6FF] font-semibold text-[#1568B8]"
                        : "font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#1568B8]" />
                    )}
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-[#1568B8]" : "text-[#64748B]"
                      }`}
                    />
                    <span className="hidden lg:inline truncate">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            {isAdmin && (
              <div className="px-2.5 pt-4 border-t border-[#E2E8F0]">
                <Link
                  href="/admin"
                  title="Panel Admin"
                  className="flex items-center justify-center lg:justify-start gap-3 rounded-[10px] px-3 py-2.5 text-sm font-semibold text-[#1568B8] hover:bg-[#EFF6FF] transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span className="hidden lg:inline">Admin</span>
                </Link>
              </div>
            )}
          </aside>
        )}

        {/* Content Area */}
        <main className="flex-1 min-w-0 pb-20 md:pb-8">
          <div
            className={
              isAdminRoute
                ? "w-full"
                : "mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8"
            }
          >
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (<768px) */}
      {!hidePlayerNav && (
        <nav
          aria-label="Navigasi Bawah"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-[#E2E8F0] bg-white/95 backdrop-blur-md px-2"
        >
          {[
            { href: "/", label: "Beranda", icon: Home, requiresAuth: false },
            { href: "/store", label: "Toko", icon: Store, requiresAuth: false },
            { href: "/library", label: "Library", icon: Library, requiresAuth: true },
            { href: "/cart", label: "Keranjang", icon: ShoppingCart, requiresAuth: true },
            { href: "/profile", label: "Profil", icon: UserIcon, requiresAuth: true },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = isActive(tab.href);
            const href =
              tab.requiresAuth && !user
                ? `/login?next=${encodeURIComponent(tab.href)}`
                : tab.href;
            return (
              <Link
                key={tab.href}
                href={href}
                onClick={(e) => handleProtectedClick(e, tab)}
                className={`flex flex-col items-center justify-center gap-1 px-2 py-1 text-[10px] ${
                  active
                    ? "font-semibold text-[#1568B8]"
                    : "font-medium text-[#64748B]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {/* Frosted-blur Auth Modal Popup */}
      {authModal && !user && (
        <AuthModal
          mode={authModal.mode}
          redirectTo={authModal.redirectTo}
          onClose={() => setAuthModal(null)}
          onSwitchMode={(nextMode) =>
            setAuthModal((prev) =>
              prev ? { ...prev, mode: nextMode } : { mode: nextMode, redirectTo: "/" }
            )
          }
        />
      )}
    </div>
  );
}
