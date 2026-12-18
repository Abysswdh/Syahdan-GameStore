"use client";

import React, { useEffect } from "react";
import { AuthCard, type AuthMode } from "@/components/auth/AuthCard";

interface AuthModalProps {
  mode: AuthMode;
  redirectTo?: string;
  onClose: () => void;
  onSwitchMode: (mode: AuthMode) => void;
}

export function AuthModal({
  mode,
  redirectTo = "/",
  onClose,
  onSwitchMode,
}: AuthModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === "login" ? "Masuk ke Akun" : "Buat Akun Baru"}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/35 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl my-auto"
      >
        <AuthCard
          mode={mode}
          redirectTo={redirectTo}
          onClose={onClose}
          onSwitchMode={onSwitchMode}
        />
      </div>
    </div>
  );
}
