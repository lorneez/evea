import { fetchQuery } from "convex/nextjs";
import BagDrawer from "@/components/bag-drawer";
import ControlPanel from "@/components/control-panel";
import MeshBackground from "@/components/mesh-background";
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

  return (
    <SignupBackend>
      <SettingsProvider initial={initial} hasBackend={Boolean(url)}>
        <ShopProvider>
          <TooltipProvider delayDuration={150}>
            <MeshBackground />
            <SiteHeader />
            <main className="relative z-10 flex-1">{children}</main>
            <SiteFooter />
            <BagDrawer />
            <ControlPanel hasBackend={Boolean(url)} />
          </TooltipProvider>
        </ShopProvider>
      </SettingsProvider>
    </SignupBackend>
  );
}
