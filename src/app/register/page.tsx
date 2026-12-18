"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthCard } from "@/components/auth/AuthCard";

export default function RegisterPage() {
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

        <AuthCard mode="register" redirectTo="/" />
      </div>
    </div>
  );
}
