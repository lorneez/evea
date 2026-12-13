import NextLink from "next/link";
import { localePath, translate } from "@/lib/i18n";
import { getI18n } from "@/lib/i18n-server";

export default async function NotFound() {
  const { locale, dict } = await getI18n();
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="h-section mt-4">{translate(dict, "this page isn’t here.")}</h1>
      <NextLink href={localePath(locale, "/")} className="link-u mt-8 py-2 text-burgundy">
        {translate(dict, "return home")}
      </NextLink>
    </main>
  );
}
