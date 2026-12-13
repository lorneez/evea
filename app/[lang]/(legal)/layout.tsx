import BackLink from "@/components/back-link";
import Consent from "@/components/consent";
import { I18nProvider } from "@/components/i18n";
import LegalFooter from "@/components/legal-footer";
import Link from "@/components/link";
import Wordmark from "@/components/wordmark";
import { getI18n } from "@/lib/i18n-server";

/** A quiet frame for the policies, which are readable without the preview
 *  password, so nothing here shows the shop. */
export default async function LegalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { locale, dict } = await getI18n();
  return (
    <I18nProvider locale={locale} dict={dict}>
      <header className="page relative flex flex-col items-center gap-5 pt-8 sm:flex-row sm:justify-center">
        <div className="self-start sm:absolute sm:left-8">
          <BackLink />
        </div>
        <Link href="/" aria-label="evéa" className="block">
          <Wordmark name="evéa" className="w-[220px]" />
        </Link>
      </header>
      <main className="flex-1">{children}</main>
      <LegalFooter />
      <Consent />
    </I18nProvider>
  );
}
