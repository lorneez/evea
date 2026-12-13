import type { Metadata } from "next";
import Link from "@/components/link";
import Markdown from "@/components/markdown";
import { translate } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import EnglishLink from "@/components/english-link";
import type { Locale } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n";
import { LEGAL_DOCS, type LegalDoc } from "@/lib/legal/docs";
import { legalTranslation } from "@/lib/legal/translations";
import { pageMeta } from "@/lib/site";

/** The document in the reader's language. English is the version that counts. */
async function inLanguage(doc: LegalDoc, locale: Locale): Promise<LegalDoc> {
  const translated = await legalTranslation(locale);
  if (!translated) return doc;
  const key = (Object.keys(LEGAL_DOCS) as (keyof typeof LEGAL_DOCS)[]).find((k) => LEGAL_DOCS[k].path === doc.path)!;
  return { ...doc, ...translated[key] };
}

export async function legalMeta(source: LegalDoc): Promise<Metadata> {
  const { locale } = await getI18n();
  const doc = await inLanguage(source, locale);
  return pageMeta({ locale, path: doc.path, title: doc.title, description: doc.description, index: !doc.store });
}

export default async function LegalPage({ doc: source }: { doc: LegalDoc }) {
  const { locale, dict } = await getI18n();
  const doc = await inLanguage(source, locale);
  return (
    <article className="mx-auto max-w-3xl px-5 pb-20 pt-10 sm:px-8">
      {locale !== "en" && (
        <p className="mb-6 text-[13px] leading-relaxed text-charcoal-soft">
          {translate(dict, "this is a translation. if it differs from the English version, the English version applies.")}{" "}
          <EnglishLink path={doc.path}>{translate(dict, "read in English")}</EnglishLink>
        </p>
      )}
      <div lang={LOCALES.find((l) => l.id === locale)!.tag} className="paper rounded-[32px] p-7 sm:p-12">
        <h1 className="font-display text-[clamp(32px,5vw,46px)] leading-[1.1] text-charcoal">{doc.title}</h1>
        {doc.notice && <p className="mt-5 rounded-2xl bg-blush/60 px-5 py-3 text-[14px] leading-relaxed text-charcoal">{doc.notice}</p>}
        {doc.path !== "/contact" && (
          <p className="mt-5 text-[13px] text-charcoal-soft">
            {translate(dict, "Effective date:")} <mark className="rounded-sm bg-blush px-1 text-charcoal">[EFFECTIVE DATE]</mark>
          </p>
        )}
        <div className="mt-2">
          <Markdown text={doc.body} />
        </div>
        {doc.path === "/privacy" && (
          <p className="border-t border-line pt-5 text-[14px]">
            <Link href="/privacy/store" className="link-u text-burgundy">{translate(dict, "Draft privacy policy for the future store")}</Link>
          </p>
        )}
        {doc.path === "/terms" && (
          <p className="border-t border-line pt-5 text-[14px]">
            <Link href="/terms/store" className="link-u text-burgundy">{translate(dict, "Draft terms for the future store")}</Link>
          </p>
        )}
      </div>
    </article>
  );
}
