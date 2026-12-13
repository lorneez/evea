import { LOCALES } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import type { Metadata, Viewport } from "next";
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
import "./globals.css";

export const metadata: Metadata = {
  title: "evéa — the art of taking care.",
  description: "the night ritual — considered nighttime beauty maintenance.",
  robots: { index: false, follow: false },
  other: { "color-scheme": "light" },
};

export const viewport: Viewport = { themeColor: "#f6f1ec" };

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { locale } = await getI18n();
  const lang = LOCALES.find((l) => l.id === locale)!.tag;
  return (
    <html lang={lang} className="h-full" data-scroll-behavior="smooth" style={{ colorScheme: "light" }}>
      <body className="flex min-h-full flex-col bg-ivory font-sans text-charcoal antialiased">
        {children}
      </body>
    </html>
  );
}
