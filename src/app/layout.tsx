import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { AppShell } from "@/components/layout/AppShell";
import { Footer } from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Syahdan Store — Marketplace Game Digital",
  description:
    "Platform jual beli game digital modern dengan harga Rupiah.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { user, isAdmin } = await getCurrentUser(supabase);

  let cartCount = 0;
  if (user) {
    const { data: cart } = await supabase
      .from("carts")
      .select("cart_id")
      .eq("user_id", user.user_id)
      .single();

    if (cart) {
      const { count } = await supabase
        .from("cart_items")
        .select("*", { count: "exact", head: true })
        .eq("cart_id", cart.cart_id);
      cartCount = count ?? 0;
    }
  }

  return (
    <html lang="id" className={`dark ${poppins.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#14141B] text-white antialiased">
        <ToastProvider>
          <AppShell user={user} isAdmin={isAdmin} cartCount={cartCount}>
            {children}
          </AppShell>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
