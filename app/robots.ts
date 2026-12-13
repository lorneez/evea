import type { MetadataRoute } from "next";
import { absolute, isPublic } from "@/lib/site";

export const dynamic = "force-dynamic";

// closed until SITE_PUBLIC=1 (see lib/site.ts)
export default function robots(): MetadataRoute.Robots {
  return isPublic()
    ? { rules: { userAgent: "*", allow: "/", disallow: ["/account", "/auth/", "/api/", "/news/studio"] }, sitemap: absolute("/sitemap.xml") }
    : { rules: { userAgent: "*", disallow: "/" } };
}
