import { BrandLogo } from "@/components/ui/BrandLogo";

interface LoadingScreenProps {
  label?: string;
  fullscreen?: boolean;
  className?: string;
}

export function LoadingScreen({
  label = "Memuat...",
  fullscreen = false,
  className = "",
}: LoadingScreenProps) {
  const containerClass = fullscreen
    ? "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F8FAFC]"
    : "flex min-h-[60vh] w-full flex-col items-center justify-center py-16";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${containerClass} ${className}`.trim()}
    >
      <div className="relative flex flex-col items-center gap-6 px-6">
        {/* Subtle ambient blue glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 h-32 w-56 rounded-full bg-[#1568B8]/10 blur-3xl"
        />

        {/* Brand logo */}
        <div className="relative animate-pulse [animation-duration:2s]">
          <BrandLogo variant="stacked" heightClass="h-32 sm:h-36" />
        </div>

        {/* Progress bar & label */}
        <div className="flex flex-col items-center gap-3">
          <div className="h-1.5 w-48 overflow-hidden rounded-full bg-[#E2E8F0]">
            <div className="h-full w-full rounded-full bg-gradient-to-r from-transparent via-[#1568B8] to-[#0090D1] animate-loading-bar" />
          </div>

          <p className="text-xs sm:text-sm font-medium text-[#475569]">
            {label}
          </p>
        </div>
      </div>
    </div>
  );
}
