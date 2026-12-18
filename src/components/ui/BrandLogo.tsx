export type BrandLogoVariant =
  | "horizontal"
  | "stacked"
  | "horizontal-dark"
  | "icon-blue"
  | "icon-white";

const LOGO_SRC: Record<BrandLogoVariant, string> = {
  horizontal: "/images/brand/logo-horizontal.png",
  stacked: "/images/brand/logo-stacked.png",
  "horizontal-dark": "/images/brand/logo-horizontal-dark.png",
  "icon-blue": "/images/brand/icon-blue.png",
  "icon-white": "/images/brand/icon-white.png",
};

interface BrandLogoProps {
  variant?: BrandLogoVariant;
  className?: string;
  heightClass?: string;
}

export function BrandLogo({
  variant = "horizontal",
  className = "",
  heightClass = "h-9 sm:h-10",
}: BrandLogoProps) {
  return (
    <img
      src={LOGO_SRC[variant]}
      alt="Syahdan Game Store"
      className={`${heightClass} w-auto object-contain select-none ${className}`.trim()}
    />
  );
}
