import type { Metadata } from "next";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/bodoni-moda/400-italic.css";
import "@fontsource/bodoni-moda/500.css";
import "@fontsource/bodoni-moda/500-italic.css";
import "@fontsource/bodoni-moda/600.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import BagDrawer from "@/components/bag-drawer";
import MeshBackground from "@/components/mesh-background";
import SignupBackend from "@/components/signup-backend";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { ShopProvider } from "@/lib/store";
import "./globals.css";

export const metadata: Metadata = {
  title: "evéa — the art of taking care.",
  description:
    "evéa. the night ritual — considered nighttime beauty maintenance. modern feminine luxury, quietly radiant.",
  robots: { index: false, follow: false },
  other: { "color-scheme": "light" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full" data-scroll-behavior="smooth" style={{ colorScheme: "light" }}>
      <body className="flex min-h-full flex-col bg-ivory font-sans text-charcoal antialiased">
        <ShopProvider>
          <SignupBackend>
          <MeshBackground />
          <SiteHeader />
          <main className="relative z-10 flex-1">{children}</main>
          <SiteFooter />
          <BagDrawer />
          </SignupBackend>
        </ShopProvider>
      </body>
    </html>
  );
}
