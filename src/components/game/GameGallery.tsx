"use client";

import React, { useState } from "react";
import { Expand, X } from "lucide-react";
import type { GamePicture } from "@/types/database";
import { GameCover } from "@/components/store/GameCover";

interface GameGalleryProps {
  title: string;
  fallbackCoverUrl: string | null;
  pictures: GamePicture[];
}

export function GameGallery({
  title,
  fallbackCoverUrl,
  pictures,
}: GameGalleryProps) {
  const screenshots = pictures.filter((p) => p.picture_type === "screenshot");
  const displayList = screenshots.length > 0 ? screenshots : pictures;

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (displayList.length === 0) {
    return (
      <div className="overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white">
        <GameCover
          title={title}
          coverUrl={fallbackCoverUrl}
          className="aspect-[16/9] w-full"
        />
      </div>
    );
  }

  const active = displayList[selectedIdx] ?? displayList[0];

  return (
    <div className="space-y-3">
      <div className="group relative overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white">
        <GameCover
          title={title}
          coverUrl={active.picture_url}
          className="aspect-[16/9] w-full"
        />
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Perbesar gambar"
          className="absolute right-3 top-3 flex items-center gap-1.5 rounded-lg bg-[#0F172A]/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs hover:bg-[#1568B8] transition-colors"
        >
          <Expand className="h-3.5 w-3.5" />
          Perbesar
        </button>
      </div>

      {displayList.length > 1 && (
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {displayList.map((pic, idx) => (
            <button
              key={pic.picture_id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              aria-label={`Lihat gambar ${idx + 1}`}
              className={`relative h-16 w-28 shrink-0 overflow-hidden rounded-[10px] border-2 transition-all ${
                idx === selectedIdx
                  ? "border-[#1568B8] ring-2 ring-[#1568B8]/20"
                  : "border-[#E2E8F0] opacity-75 hover:opacity-100"
              }`}
            >
              <img
                src={pic.picture_url}
                alt={`${title} screenshot ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Tutup lightbox"
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={active.picture_url}
            alt={title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
