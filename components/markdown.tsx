import type { ReactNode } from "react";
import Link from "@/components/link";

/** The small slice of Markdown the stories and policies use: ##/### headings,
 *  paragraphs, "-" and "1." lists, **bold**, [links](url) and [BLANKS] still to
 *  be filled. It builds elements, never HTML, so text can't inject markup. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|\[[A-Z][^\]]*\])/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const [, label, href] = link;
      if (href.startsWith("/") && !href.startsWith("//")) {
        return <Link key={i} href={href} className="text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy">{label}</Link>;
      }
      if (/^(https:|mailto:)/.test(href)) {
        return <a key={i} href={href} rel="noopener noreferrer" className="text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy">{label}</a>;
      }
      return label;
    }
    if (/^\[[A-Z][^\]]*\]$/.test(part)) return <mark key={i} className="rounded-sm bg-blush px-1 text-charcoal">{part}</mark>;
    return part;
  });
}

export default function Markdown({ text }: { text: string }) {
  return (
    <div className="text-[16.5px] leading-[1.8] text-charcoal">
      {text.trim().split(/\n{2,}/).map((block, i) => {
        if (block.startsWith("### ")) return <h3 key={i} className="mb-3 mt-8 font-subhead text-[23px] text-charcoal">{inline(block.slice(4))}</h3>;
        if (block.startsWith("## ")) return <h2 key={i} className="mb-4 mt-12 font-display text-[28px] leading-tight text-charcoal">{inline(block.slice(3))}</h2>;
        const lines = block.split("\n");
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i} className="mb-5 list-disc space-y-2 pl-5 marker:text-burgundy">
              {lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+\. /.test(l))) {
          return (
            <ol key={i} className="mb-5 list-decimal space-y-2 pl-5 marker:text-burgundy">
              {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>)}
            </ol>
          );
        }
        return <p key={i} className="mb-5">{inline(block)}</p>;
      })}
    </div>
  );
}
