"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Gamepad2, Loader2, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

export default function RegisterPage() {
  const { showToast } = useToast();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUsername = username.trim();
    if (trimmedUsername.length < 3) {
      setError("Username minimal 3 karakter.");
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      setError("Username hanya boleh berisi huruf, angka, dan garis bawah (_).");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          username: trimmedUsername,
        },
      },
    });
    setLoading(false);

    if (authError) {
      const msg = translateAuthError(authError.message);
      setError(msg);
      showToast(msg, "error");
      return;
    }

    if (data.session) {
      showToast("Pendaftaran berhasil! Selamat datang di Syahdan Store.", "success");
      window.location.assign("/");
    } else {
      showToast(
        "Pendaftaran berhasil! Silakan periksa email Anda untuk verifikasi.",
        "info"
      );
      window.location.assign("/login");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center py-8">
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-white/[0.06] bg-[#1D1D27] shadow-2xl md:grid-cols-2">
        {/* Left Brand Showcase */}
        <div className="relative hidden md:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F8B91C]/20 via-[#1D1D27] to-[#101016] p-8 border-r border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#F8B91C] text-[#14141B]">
              <Gamepad2 className="h-6 w-6" />
            </div>
            <span className="text-xl font-bold text-white">
              Syahdan <span className="text-[#F8B91C]">Store</span>
            </span>
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-white leading-snug">
              Mulai Koleksi Game Digital Anda.
            </h2>
            <p className="text-sm text-[#A1A1B5] leading-relaxed">
              Buat akun gratis untuk membeli game, menyimpan wishlist, menulis
              ulasan, dan terhubung dengan teman.
            </p>
          </div>

          <p className="text-xs text-[#6B6B80]">
            Gratis selamanya &middot; Tanpa biaya berlangganan.
          </p>
        </div>

        {/* Right Form */}
        <div className="p-8 sm:p-10">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">Buat Akun Baru</h1>
            <p className="mt-1 text-sm text-[#A1A1B5]">
              Lengkapi data di bawah ini untuk mendaftar
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-[10px] border border-[#FF5C6C]/40 bg-[#FF5C6C]/10 px-4 py-3 text-sm text-[#FF5C6C]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-xs font-medium text-[#A1A1B5]"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="gamer_keren"
                className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3.5 py-2.5 text-sm text-white placeholder-[#6B6B80] focus:border-[#F8B91C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium text-[#A1A1B5]"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@contoh.com"
                className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3.5 py-2.5 text-sm text-white placeholder-[#6B6B80] focus:border-[#F8B91C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium text-[#A1A1B5]"
              >
                Kata Sandi
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3.5 py-2.5 text-sm text-white placeholder-[#6B6B80] focus:border-[#F8B91C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-medium text-[#A1A1B5]"
              >
                Konfirmasi Kata Sandi
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi"
                className="w-full rounded-[10px] border border-white/[0.06] bg-[#14141B] px-3.5 py-2.5 text-sm text-white placeholder-[#6B6B80] focus:border-[#F8B91C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#F8B91C] px-4 py-2.5 text-sm font-bold text-[#14141B] hover:bg-[#FFC93D] transition-colors disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              {loading ? "Mendaftar..." : "Daftar"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#A1A1B5]">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#F8B91C] hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
