import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white text-[#475569]">
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandLogo variant="horizontal" heightClass="h-10" />
            <p className="text-xs text-[#475569] max-w-md leading-relaxed">
              Marketplace game digital terpercaya dengan harga Rupiah. Temukan,
              beli, dan mainkan game favoritmu secara instan.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-medium text-[#475569]">
            <Link
              href="/store"
              className="hover:text-[#1568B8] transition-colors"
            >
              Katalog Toko
            </Link>
            <Link
              href="/library"
              className="hover:text-[#1568B8] transition-colors"
            >
              Library
            </Link>
            <Link
              href="/wishlist"
              className="hover:text-[#1568B8] transition-colors"
            >
              Wishlist
            </Link>
            <Link
              href="/orders"
              className="hover:text-[#1568B8] transition-colors"
            >
              Riwayat Pesanan
            </Link>
          </div>
        </div>
        <div className="mt-6 border-t border-[#E2E8F0] pt-5 text-[11px] text-[#94A3B8] flex flex-col sm:flex-row justify-between gap-2">
          <p>
            &copy; {new Date().getFullYear()} Syahdan Game Store. Semua hak
            dilindungi.
          </p>
          <p>Mata uang: IDR (Rupiah) &middot; Bahasa Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
