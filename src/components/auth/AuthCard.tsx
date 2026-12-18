"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, LogIn, UserPlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";
import { BrandLogo } from "@/components/ui/BrandLogo";

export type AuthMode = "login" | "register";

interface AuthCardProps {
  mode: AuthMode;
  redirectTo?: string;
  onClose?: () => void;
  onSwitchMode?: (mode: AuthMode) => void;
}

export function AuthCard({
  mode,
  redirectTo = "/",
  onClose,
  onSwitchMode,
}: AuthCardProps) {
  const { showToast } = useToast();

  // Login & shared fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register-only fields
  const [username, setUsername] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  const handleModeSwitch = (nextMode: AuthMode) => {
    setError(null);
    onSwitchMode?.(nextMode);
  };

  const handleLogin = async (e: React.FormEvent) => {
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

  const handleRegister = async (e: React.FormEvent) => {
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
      showToast(
        "Pendaftaran berhasil! Selamat datang di Syahdan Store.",
        "success"
      );
      window.location.assign(redirectTo);
    } else {
      showToast(
        "Pendaftaran berhasil! Silakan periksa email Anda untuk verifikasi.",
        "info"
      );
      if (onSwitchMode) {
        handleModeSwitch("login");
      } else {
        window.location.assign("/login");
      }
    }
  };

  return (
    <div className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_20px_50px_-15px_rgba(15,23,42,0.18)] md:grid-cols-2">
      {/* Optional Close Button (Modal mode) */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup jendela masuk"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white/90 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors focus:outline-none focus:ring-2 focus:ring-[#1568B8]"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {/* Left Brand Showcase */}
      <div className="relative hidden md:flex flex-col justify-between overflow-hidden bg-[#F4F7FB] p-8 border-r border-[#E2E8F0]">
        {/* Subtle geometric pixel trail accents echoing logo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-6 grid grid-cols-4 gap-1.5 opacity-60"
        >
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#1568B8]/20" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-transparent" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#0090D1]/25" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#94A3B8]/30" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-transparent" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#94A3B8]/25" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#1568B8]/15" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-transparent" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-transparent" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-transparent" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#94A3B8]/20" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#0090D1]/20" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-[#1568B8]/[0.06] blur-2xl"
        />

        <div className="relative">
          <BrandLogo variant="horizontal" heightClass="h-12" />
        </div>

        <div className="relative space-y-3 my-8">
          <h2 className="text-2xl font-bold text-[#0F172A] leading-snug tracking-tight">
            {isLogin
              ? "Ribuan Game Digital Menanti Anda."
              : "Mulai Koleksi Game Digital Anda."}
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            {isLogin
              ? "Masuk untuk mengakses library game, wishlist, keranjang belanja, dan komunitas pemain Syahdan Store."
              : "Buat akun gratis untuk membeli game, menyimpan wishlist, menulis ulasan, dan terhubung dengan teman."}
          </p>
        </div>

        <p className="relative text-xs font-medium text-[#94A3B8]">
          {isLogin
            ? "Transaksi aman & instan dalam Rupiah."
            : "Gratis selamanya · Tanpa biaya berlangganan."}
        </p>
      </div>

      {/* Right Form */}
      <div className="bg-white p-7 sm:p-10">
        <div className="mb-6 pr-8">
          <div className="mb-4 md:hidden">
            <BrandLogo variant="horizontal" heightClass="h-10" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            {isLogin ? "Masuk ke Akun" : "Buat Akun Baru"}
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            {isLogin
              ? "Masukkan email dan kata sandi Anda"
              : "Lengkapi data di bawah ini untuk mendaftar"}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-[#DC2626]"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={isLogin ? handleLogin : handleRegister}
          className="space-y-4"
        >
          {!isLogin && (
            <div>
              <label
                htmlFor="auth-username"
                className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
              >
                Username
              </label>
              <input
                id="auth-username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="gamer_keren"
                className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 transition-all"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@contoh.com"
              className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 transition-all"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
            >
              Kata Sandi
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isLogin ? "••••••••" : "Minimal 6 karakter"}
              className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 transition-all"
            />
          </div>

          {!isLogin && (
            <div>
              <label
                htmlFor="auth-confirm-password"
                className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
              >
                Konfirmasi Kata Sandi
              </label>
              <input
                id="auth-confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi"
                className="w-full rounded-[10px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1568B8] focus:outline-none focus:ring-2 focus:ring-[#1568B8]/20 transition-all"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#1568B8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F5298] transition-colors disabled:opacity-60 shadow-xs"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isLogin ? (
              <LogIn className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {loading
              ? isLogin
                ? "Memproses..."
                : "Mendaftar..."
              : isLogin
              ? "Masuk"
              : "Daftar"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#475569]">
          {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
          {onSwitchMode ? (
            <button
              type="button"
              onClick={() => handleModeSwitch(isLogin ? "register" : "login")}
              className="font-semibold text-[#1568B8] hover:text-[#0F5298] hover:underline"
            >
              {isLogin ? "Daftar sekarang" : "Masuk di sini"}
            </button>
          ) : (
            <Link
              href={isLogin ? "/register" : "/login"}
              className="font-semibold text-[#1568B8] hover:text-[#0F5298] hover:underline"
            >
              {isLogin ? "Daftar sekarang" : "Masuk di sini"}
            </Link>
          )}
        </p>
      </div>
    </div>
  );
}
