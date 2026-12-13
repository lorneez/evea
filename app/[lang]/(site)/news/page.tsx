import { fetchQuery } from "convex/nextjs";
import { PageHero } from "@/components/page-hero";
import StoryCard from "@/components/story-card";
import { api } from "@/convex/_generated/api";
import { translate } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { localizedMeta } from "@/lib/seo";

export const generateMetadata = () =>
  localizedMeta("/news", "newsroom", "stories on skin, sleep and the evening routine: the biology behind the ritual, with sources.");

export default async function NewsPage() {
  const { locale, dict } = await getI18n();
  const stories = await fetchQuery(api.news.list, { locale }, { url: process.env.NEXT_PUBLIC_CONVEX_URL! }).catch(() => null);
  const [first, ...rest] = stories ?? [];

  return (
    <>
      <PageHero eyebrow="newsroom" title="things worth" accent="being particular about.">
        the biology behind the evening routine, with sources.
      </PageHero>
      <div className="mx-auto max-w-6xl px-5 pb-28 pt-10 sm:px-8">
        {first ? (
          <>
            <StoryCard story={first} feature />
            {rest.length > 0 && (
              <div className={`mt-6 grid gap-6 sm:grid-cols-2 ${rest.length > 2 ? "lg:grid-cols-3" : ""}`}>
                {rest.map((s) => (
                  <StoryCard key={s.slug} story={s} />
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="lead">{translate(dict, stories ? "the first stories are on their way." : "the newsroom couldn’t be reached. please try again in a moment.")}</p>
        )}
      </div>
    </>
  );
}
