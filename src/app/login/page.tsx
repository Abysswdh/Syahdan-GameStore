"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Gamepad2, Loader2, LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

function LoginForm() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("next") || searchParams.get("redirect") || "/";
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (authError) {
      const msg = translateAuthError(authError.message);
      setError(msg);
      showToast(msg, "error");
      return;
    }

    showToast("Selamat datang kembali!", "success");
    window.location.assign(redirectTo);
  };

  return (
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
            Ribuan Game Digital Menanti Anda.
          </h2>
          <p className="text-sm text-[#A1A1B5] leading-relaxed">
            Masuk untuk mengakses library game, wishlist, keranjang belanja, dan
            komunitas pemain Syahdan Store.
          </p>
        </div>

        <p className="text-xs text-[#6B6B80]">
          Transaksi aman &amp; instan dalam Rupiah.
        </p>
      </div>

      {/* Right Form */}
      <div className="p-8 sm:p-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Masuk ke Akun</h1>
          <p className="mt-1 text-sm text-[#A1A1B5]">
            Masukkan email dan kata sandi Anda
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
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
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
              <LogIn className="h-4 w-4" />
            )}
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#A1A1B5]">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#F8B91C] hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center py-8">
      <Suspense
        fallback={
          <div className="w-full max-w-4xl h-96 rounded-2xl border border-white/[0.06] bg-[#1D1D27] animate-pulse" />
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
