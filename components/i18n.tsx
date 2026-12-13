"use client";

import { createContext, Fragment, useCallback, useContext, type ReactNode } from "react";
import { translate, type Dictionary, type Locale, type Vars } from "@/lib/i18n";

const I18nContext = createContext<{ locale: Locale; dict: Dictionary }>({ locale: "en", dict: {} });

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dictionary; children: ReactNode }) {
  return <I18nContext.Provider value={{ locale, dict }}>{children}</I18nContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale;
}

export function useT() {
  const { dict } = useContext(I18nContext);
  return useCallback((text: string, vars?: Vars) => translate(dict, text, vars), [dict]);
}

/** Fill a translated sentence's {placeholders} with elements. */
export function rich(text: string, parts: Record<string, ReactNode>): ReactNode {
  return text.split(/\{(\w+)\}/).map((s, i) => <Fragment key={i}>{i % 2 ? parts[s] : s}</Fragment>);
}
