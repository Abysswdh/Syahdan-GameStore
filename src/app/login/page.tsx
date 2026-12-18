"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthCard } from "@/components/auth/AuthCard";

function LoginFormWrapper() {
  const searchParams = useSearchParams();
  const redirectTo =
    searchParams.get("next") || searchParams.get("redirect") || "/";

  return <AuthCard mode="login" redirectTo={redirectTo} />;
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-12rem)] flex-col items-center justify-center py-6">
      <div className="w-full max-w-4xl space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] hover:text-[#1568B8] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <Suspense
          fallback={
            <div className="w-full max-w-4xl h-96 rounded-2xl border border-[#E2E8F0] bg-white animate-pulse" />
          }
        >
          <LoginFormWrapper />
        </Suspense>
      </div>
    </div>
  );
}
