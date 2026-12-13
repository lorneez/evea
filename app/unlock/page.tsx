import LanguageMenu from "@/components/language-menu";
import Wordmark from "@/components/wordmark";
import { DEFAULT_SITE } from "@/lib/data";
import { translate } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
export const dynamic = "force-dynamic";

export default async function UnlockPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;
  const { locale, dict } = await getI18n();
  const t = (s: string) => translate(dict, s);
  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden px-6">
      {/* one arch: the vanity mirror */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[6svh] h-[88svh] w-[min(94vw,520px)] -translate-x-1/2 rounded-t-arch border border-burgundy/25"
      />
      <LanguageMenu locale={locale} label={t("language")} className="!absolute right-4 top-4 z-10" />
      <form
        method="post"
        action="/api/unlock"
        className="anim-fade-up relative w-full max-w-sm paper rounded-md p-8"
      >
        <Wordmark name={DEFAULT_SITE.siteName} className="-ml-4 w-[210px]" />
        <p className="mt-5 text-[11px] tracking-[0.26em] uppercase text-rose-deep">{t("private preview")}</p>
        <h1 className="mt-2 font-display text-[30px] leading-tight text-charcoal lowercase">
          {t("come on in.")}
        </h1>
        <input type="hidden" name="next" value={next ?? "/"} />
        <label htmlFor="password" className="sr-only">
          {t("password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          autoFocus
          required
          placeholder={t("password")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "pw-error" : undefined}
          className="mt-6 h-12 w-full rounded-sm border border-line bg-ivory px-4 text-[15px] text-charcoal placeholder:text-charcoal-soft focus:border-burgundy focus:outline-none focus:ring-4 focus:ring-burgundy/10"
        />
        {error && (
          <p id="pw-error" role="alert" className="mt-3 text-sm text-raspberry">
            {t("that isn’t it — try again.")}
          </p>
        )}
        <button
          type="submit"
          className="label mt-4 h-12 w-full rounded-sm bg-burgundy text-ivory transition-colors duration-300 hover:bg-burgundy-deep"
        >
          {t("unlock")}
        </button>
      </form>
    </main>
  );
}
