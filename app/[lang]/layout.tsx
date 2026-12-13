import { isLocale, LOCALES, translate } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { ConvexAuthNextjsServerProvider } from "@/lib/convex-auth";
import { isPublic, SITE_URL } from "@/lib/site";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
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
import "../globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: translate(dict, "evéa — the art of taking care."), template: "%s — evéa" },
    description: translate(dict, "the night ritual — considered nighttime beauty maintenance."),
    robots: isPublic() ? { index: true, follow: true } : { index: false, follow: false },
    other: { "color-scheme": "light" },
  };
}

export const viewport: Viewport = { themeColor: "#f6f1ec" };

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!isLocale(await lang())) notFound();
  const { locale } = await getI18n();
  const tag = LOCALES.find((l) => l.id === locale)!.tag;
  return (
    <html lang={tag} className="h-full" data-scroll-behavior="smooth" style={{ colorScheme: "light" }}>
      <body className="flex min-h-full flex-col bg-ivory font-sans text-charcoal antialiased">
        <ConvexAuthNextjsServerProvider>{children}</ConvexAuthNextjsServerProvider>
      </body>
    </html>
  );
}
