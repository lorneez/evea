import { translate, type Vars } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";
import { pageMeta } from "@/lib/site";

/** Metadata for a page whose title and description are translatable strings. */
export async function localizedMeta(
  path: string,
  title: string,
  description: string,
  options: { vars?: Vars; absoluteTitle?: boolean; index?: boolean; image?: string } = {},
) {
  const { locale, dict } = await getI18n();
  const name = translate(dict, title, options.vars);
  return pageMeta({
    locale,
    path,
    title: options.absoluteTitle ? { absolute: `evéa — ${name}` } : name,
    description: translate(dict, description, options.vars),
    index: options.index,
    image: options.image,
  });
}
