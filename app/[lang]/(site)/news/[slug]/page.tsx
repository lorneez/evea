import type { Metadata } from "next";
import { fetchQuery } from "convex/nextjs";
import { notFound } from "next/navigation";
import { cache } from "react";
import JsonLd from "@/components/json-ld";
import Link from "@/components/link";
import Markdown from "@/components/markdown";
import ProductRow from "@/components/product-chip";
import StoryCard from "@/components/story-card";
import Track from "@/components/track";
import { api } from "@/convex/_generated/api";
import { isLocale, localePath, LOCALES, translate } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { absolute, pageMeta } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

const url = () => process.env.NEXT_PUBLIC_CONVEX_URL!;
const getStory = cache((slug: string, locale: string) => fetchQuery(api.news.bySlug, { slug, locale }, { url: url() }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await getI18n();
  const story = await getStory((await params).slug, locale);
  if (!story) return {};
  return pageMeta({
    locale,
    path: `/news/${story.slug}`,
    title: story.title,
    description: story.excerpt,
    locales: story.translated.filter(isLocale),
    image: story.cover,
    type: "article",
  });
}

export default async function StoryPage({ params }: Props) {
  const { locale, dict } = await getI18n();
  const story = await getStory((await params).slug, locale);
  if (!story) notFound();
  const all = await fetchQuery(api.news.list, { locale }, { url: url() });
  const more = all.filter((s) => s.slug !== story.slug).slice(0, 2);

  const t = (text: string, vars?: Record<string, string | number>) => translate(dict, text, vars);
  const textLocale = story.translated.includes(locale) ? locale : "en";
  const tag = LOCALES.find((l) => l.id === textLocale)!.tag;
  const date = new Intl.DateTimeFormat(LOCALES.find((l) => l.id === locale)!.tag, {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  }).format(story.publishedAt);
  const address = absolute(localePath(textLocale, `/news/${story.slug}`));

  return (
    <>
      <Track name="article_view" value={story.slug} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: story.title,
              description: story.excerpt,
              image: absolute(story.cover),
              datePublished: new Date(story.publishedAt).toISOString(),
              dateModified: new Date(story.updatedAt).toISOString(),
              inLanguage: tag,
              mainEntityOfPage: address,
              author: { "@type": "Organization", name: "evéa", url: absolute("/") },
              publisher: { "@type": "Organization", name: "evéa", logo: { "@type": "ImageObject", url: absolute("/icon.png") } },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: t("newsroom"), item: absolute(localePath(locale, "/news")) },
                { "@type": "ListItem", position: 2, name: story.title, item: address },
              ],
            },
          ],
        }}
      />
      <article className="mx-auto max-w-3xl px-5 pb-8 pt-10 sm:px-8">
        <nav aria-label={t("breadcrumb")} className="text-[13px] text-charcoal-soft">
          <Link href="/news" className="link-u py-2 text-burgundy">{t("newsroom")}</Link>
        </nav>
        <header lang={tag} className="mt-6">
          <p className="eyebrow">{date} · {t("{n} min read", { n: story.minutes })}</p>
          <h1 className="h-section mt-4 text-charcoal">{story.title}</h1>
          <p className="lead mt-5">{story.excerpt}</p>
        </header>
        <div className="glass mt-10 overflow-hidden rounded-[34px] p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- served from public/ */}
          <img src={story.cover} alt={t(story.coverAlt)} className="aspect-[4/3] w-full rounded-[26px] object-cover" />
        </div>
        <div lang={tag} className="mt-4">
          <Markdown text={story.body} />
        </div>
        <p className="mt-10 border-t border-line pt-5 text-[13px] leading-relaxed text-charcoal-soft">
          {t("this story is general information, not medical advice. for a concern about your skin or sleep, speak with a qualified professional.")}
        </p>
      </article>

      <div className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        {story.productIds.length > 0 && (
          <section className="mt-12">
            <p className="eyebrow">{t("in this story")}</p>
            <h2 className="h-card mb-7 mt-3 text-charcoal">{t("the pieces mentioned.")}</h2>
            <ProductRow ids={story.productIds} />
          </section>
        )}
        {more.length > 0 && (
          <section className="mt-16">
            <p className="eyebrow">{t("from the newsroom")}</p>
            <h2 className="h-card mb-7 mt-3 text-charcoal">{t("keep reading.")}</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {more.map((s) => (
                <StoryCard key={s.slug} story={s} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
