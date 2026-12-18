import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { SplashScreen } from "@/components/ui/SplashScreen";
import { AppShell } from "@/components/layout/AppShell";
import { Footer } from "@/components/layout/Footer";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/queries/auth";

export const metadata: Metadata = {
  title: "Syahdan Game Store — Marketplace Game Digital",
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
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,300..800&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] antialiased">
        <SplashScreen />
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
