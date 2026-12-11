"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Gamepad2,
  Code2,
  Building2,
  Tag,
  Users,
  Shield,
  UserCheck,
  Receipt,
  CreditCard,
  Library,
  MessageSquare,
  ShoppingCart,
  Heart,
  UserPlus,
  Image as ImageIcon,
  Menu,
  X,
  ArrowLeft,
} from "lucide-react";

const ADMIN_GROUPS = [
  {
    label: "Utama",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Katalog",
    items: [
      { href: "/admin/games", label: "Games", icon: Gamepad2 },
      { href: "/admin/pictures", label: "Gambar Game", icon: ImageIcon },
      { href: "/admin/developers", label: "Developer", icon: Code2 },
      { href: "/admin/publishers", label: "Publisher", icon: Building2 },
      { href: "/admin/genres", label: "Genre", icon: Tag },
    ],
  },
  {
    label: "Pengguna",
    items: [
      { href: "/admin/players", label: "Users", icon: Users },
      { href: "/admin/roles", label: "Roles", icon: Shield },
      { href: "/admin/user-roles", label: "User Roles", icon: UserCheck },
      { href: "/admin/library", label: "Library", icon: Library },
      { href: "/admin/friendships", label: "Teman", icon: UserPlus },
    ],
  },
  {
    label: "Transaksi",
    items: [
      { href: "/admin/orders", label: "Orders", icon: Receipt },
      { href: "/admin/payments", label: "Payments", icon: CreditCard },
      { href: "/admin/carts", label: "Carts", icon: ShoppingCart },
      { href: "/admin/wishlists", label: "Wishlists", icon: Heart },
      { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-white/[0.06]">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#F8B91C]">
          Panel Admin
        </p>
        <p className="text-sm font-semibold text-white mt-0.5">Syahdan Store</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5" aria-label="Menu Admin">
        {ADMIN_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#6B6B80]">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`relative flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#1D1D27] text-[#F8B91C]"
                      : "text-[#A1A1B5] hover:bg-[#1D1D27]/60 hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#F8B91C]" />
                  )}
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/[0.06]">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-xs font-medium text-[#A1A1B5] hover:bg-[#1D1D27] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Toko
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <div className="lg:hidden flex items-center justify-between border-b border-white/[0.06] bg-[#101016] px-4 py-3">
        <span className="text-sm font-bold text-[#F8B91C]">Panel Admin</span>
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          aria-label="Toggle menu admin"
          className="rounded-[10px] border border-white/[0.06] bg-[#1D1D27] p-1.5 text-white"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-b border-white/[0.06] bg-[#101016]">
          {navContent}
        </div>
      )}

      <aside className="hidden lg:block w-60 shrink-0 border-r border-white/[0.06] bg-[#101016]">
        {navContent}
      </aside>
    </>
  );
}
