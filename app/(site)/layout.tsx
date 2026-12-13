import { I18nProvider } from "@/components/i18n";
import { getI18n } from "@/lib/i18n-server";
import { fetchQuery } from "convex/nextjs";
import BagDrawer from "@/components/bag-drawer";
import ControlPanel from "@/components/control-panel";
import Ambience from "@/components/ambience";
import SignupBackend from "@/components/signup-backend";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { TooltipProvider } from "@/components/ui/tooltip";
import { api } from "@/convex/_generated/api";
import { SettingsProvider, type SiteOverrides } from "@/lib/settings";
import { ShopProvider } from "@/lib/store";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Saved control-panel settings are rendered on the server so the first paint
  // already has the right name and prices; Convex then keeps them live.
  const url = process.env.NEXT_PUBLIC_CONVEX_URL;
  let initial: SiteOverrides | null = null;
  if (url) {
    try {
      initial = await fetchQuery(api.settings.get, {}, { url });
    } catch {
      initial = null;
    }
  }

  const { locale, dict } = await getI18n();

  return (
    <I18nProvider dict={dict}>
    <SignupBackend>
      <SettingsProvider initial={initial} hasBackend={Boolean(url)}>
        <ShopProvider>
          <TooltipProvider delayDuration={150}>
            <Ambience />
            <SiteHeader locale={locale} />
            <main className="relative z-10 flex-1">{children}</main>
            <SiteFooter />
            <BagDrawer />
            <ControlPanel hasBackend={Boolean(url)} />
          </TooltipProvider>
        </ShopProvider>
      </SettingsProvider>
    </SignupBackend>
    </I18nProvider>
  );
}
