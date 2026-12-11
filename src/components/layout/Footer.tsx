import Link from "next/link";
import { Gamepad2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#101016] text-[#A1A1B5]">
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-white font-bold">
              <Gamepad2 className="h-5 w-5 text-[#F8B91C]" />
              <span>Syahdan Store</span>
            </div>
            <p className="text-xs text-[#6B6B80] max-w-md">
              Marketplace game digital terpercaya dengan harga Rupiah. Temukan,
              beli, dan mainkan game favoritmu secara instan.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-medium">
            <Link href="/store" className="hover:text-[#F8B91C] transition-colors">
              Katalog Toko
            </Link>
            <Link href="/library" className="hover:text-[#F8B91C] transition-colors">
              Library
            </Link>
            <Link href="/wishlist" className="hover:text-[#F8B91C] transition-colors">
              Wishlist
            </Link>
            <Link href="/orders" className="hover:text-[#F8B91C] transition-colors">
              Riwayat Pesanan
            </Link>
          </div>
        </div>
        <div className="mt-6 border-t border-white/[0.06] pt-5 text-[11px] text-[#6B6B80] flex flex-col sm:flex-row justify-between gap-2">
          <p>&copy; {new Date().getFullYear()} Syahdan Store. Semua hak dilindungi.</p>
          <p>Mata uang: IDR (Rupiah) &middot; Bahasa Indonesia</p>
        </div>
      </div>
    </footer>
  );
}
