"use client";

import React, { useState } from "react";
import { getGradientForTitle, getInitials } from "@/lib/utils";

interface GameCoverProps {
  title: string;
  coverUrl: string | null | undefined;
  className?: string;
}

export function GameCover({
  title,
  coverUrl,
  className = "aspect-[16/9]",
}: GameCoverProps) {
  const [imgError, setImgError] = useState(false);

  if (coverUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F5F9] ${className}`}>
        <img
          src={coverUrl}
          alt={title}
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  const gradient = getGradientForTitle(title);
  const initials = getInitials(title);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${gradient} ${className}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_60%)]" />
      <span className="relative select-none text-3xl font-extrabold tracking-wider text-white/90 drop-shadow">
        {initials}
      </span>
    </div>
  );
}
