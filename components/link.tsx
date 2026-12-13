"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLocale } from "@/components/i18n";
import { localePath } from "@/lib/i18n";

/** next/link that stays in the reader's language. Use this for links within the site. */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink> & { href: string }) {
  const locale = useLocale();
  return <NextLink href={localePath(locale, href)} {...props} />;
}
