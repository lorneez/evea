import { DEFAULT_SITE } from "@/lib/data";
import { cn } from "@/lib/utils";

/** The brand's written name. Give it a height or a width; the other follows.
 *  If the name is changed in the control panel the artwork no longer says it,
 *  so the new name is set in type instead. */
export default function Wordmark({ name, className, shine = false }: { name: string; className?: string; shine?: boolean }) {
  if (name !== DEFAULT_SITE.siteName) return <span className={cn("font-display lowercase", className)}>{name}</span>;
  return (
    <span className={cn("wordmark", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- public/ files are served directly (see design-system.md) */}
      <img src="/brand/wordmark-burgundy.png" alt={name} width={2018} height={500} />
      {shine && <span aria-hidden="true" className="wordmark-shine" />}
    </span>
  );
}
