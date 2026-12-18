import type { GamePicture } from "@/types/database";

export function formatRupiah(amount: number | null | undefined): string {
  const num = Number(amount ?? 0);
  if (num === 0) return "Gratis";
  return "Rp " + Math.round(num).toLocaleString("id-ID");
}

export function formatRupiahAlways(amount: number | null | undefined): string {
  const num = Number(amount ?? 0);
  return "Rp " + Math.round(num).toLocaleString("id-ID");
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getInitials(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "SG";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

const GRADIENTS = [
  "from-[#1568B8] via-[#0090D1] to-[#0F5298]",
  "from-sky-600 via-[#1568B8] to-slate-800",
  "from-indigo-600 via-blue-700 to-slate-900",
  "from-cyan-600 via-[#0090D1] to-[#1568B8]",
  "from-slate-700 via-slate-800 to-[#0F172A]",
  "from-blue-600 via-indigo-700 to-slate-800",
];

export function getGradientForTitle(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

export function getCoverUrl(
  game: { pictures?: GamePicture[] | null } | null | undefined
): string | null {
  const pics = game?.pictures ?? [];
  if (pics.length === 0) return null;
  const primaryCover = pics.find(
    (p) => p.is_primary && p.picture_type === "cover"
  );
  if (primaryCover) return primaryCover.picture_url;
  const anyCover = pics.find((p) => p.picture_type === "cover");
  if (anyCover) return anyCover.picture_url;
  const primaryAny = pics.find((p) => p.is_primary);
  if (primaryAny) return primaryAny.picture_url;
  return pics[0]?.picture_url ?? null;
}

export function getBannerUrl(
  game: { pictures?: GamePicture[] | null } | null | undefined
): string | null {
  const pics = game?.pictures ?? [];
  if (pics.length === 0) return null;
  const banner = pics.find((p) => p.picture_type === "banner");
  if (banner) return banner.picture_url;
  const screenshot = pics.find((p) => p.picture_type === "screenshot");
  if (screenshot) return screenshot.picture_url;
  return getCoverUrl(game);
}

export function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau kata sandi salah.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Silakan periksa kotak masuk Anda.";
  }
  if (lower.includes("user already registered")) {
    return "Email sudah terdaftar. Silakan masuk menggunakan akun Anda.";
  }
  if (lower.includes("password should be at least")) {
    return "Kata sandi minimal 6 karakter.";
  }
  if (lower.includes("unable to validate email")) {
    return "Format email tidak valid.";
  }
  if (lower.includes("rate limit")) {
    return "Terlalu banyak percobaan. Silakan tunggu beberapa saat.";
  }
  return message;
}
