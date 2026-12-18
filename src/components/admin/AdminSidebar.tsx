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
import { BrandLogo } from "@/components/ui/BrandLogo";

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
      <div className="flex items-center gap-3 px-4 py-4 border-b border-[#E2E8F0]">
        <BrandLogo variant="icon-blue" heightClass="h-9" />
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1568B8]">
            Panel Admin
          </p>
          <p className="truncate text-sm font-bold text-[#0F172A]">
            Syahdan Game Store
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5" aria-label="Menu Admin">
        {ADMIN_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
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
                  className={`relative flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm transition-colors ${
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
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-[#E2E8F0]">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Toko
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <div className="lg:hidden flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3">
        <div className="flex items-center gap-2.5">
          <BrandLogo variant="icon-blue" heightClass="h-7" />
          <span className="text-sm font-bold text-[#1568B8]">Panel Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          aria-label="Toggle menu admin"
          className="rounded-[10px] border border-[#E2E8F0] bg-[#F1F5F9] p-1.5 text-[#0F172A]"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-b border-[#E2E8F0] bg-white">
          {navContent}
        </div>
      )}

      <aside className="hidden lg:block w-60 shrink-0 border-r border-[#E2E8F0] bg-white">
        {navContent}
      </aside>
    </>
  );
}
