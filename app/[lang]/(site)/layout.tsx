import { I18nProvider } from "@/components/i18n";
import { getI18n } from "@/lib/i18n-server";
import { fetchQuery } from "convex/nextjs";
import BagDrawer from "@/components/bag-drawer";
import Consent from "@/components/consent";
import ControlPanel from "@/components/control-panel";
import Ambience from "@/components/ambience";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ViewerProvider, type Viewer } from "@/components/viewer";
import { api } from "@/convex/_generated/api";
import { convexAuthNextjsAccessToken } from "@/lib/convex-auth";
import { SettingsProvider, type SiteOverrides } from "@/lib/settings";
import { ShopProvider } from "@/lib/store";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Saved control-panel settings and the signed-in person are read on the server
  // so the first paint is already right; Convex then keeps them live.
  const url = process.env.NEXT_PUBLIC_CONVEX_URL!;
  const token = await convexAuthNextjsAccessToken();
  const [initial, viewer] = await Promise.all([
    fetchQuery(api.settings.get, {}, { url }).catch((): SiteOverrides | null => null),
    token ? fetchQuery(api.users.viewer, {}, { url, token }).catch((): Viewer => null) : null,
  ]);

  const { locale, dict } = await getI18n();

  return (
    <I18nProvider locale={locale} dict={dict}>
      <ViewerProvider initial={viewer}>
        <SettingsProvider initial={initial} hasBackend>
          <ShopProvider>
            <TooltipProvider delayDuration={150}>
              <Ambience />
              <SiteHeader locale={locale} />
              <main className="relative z-10 flex-1">{children}</main>
              <SiteFooter />
              <BagDrawer />
              <ControlPanel hasBackend />
              <Consent />
            </TooltipProvider>
          </ShopProvider>
        </SettingsProvider>
      </ViewerProvider>
    </I18nProvider>
  );
}
