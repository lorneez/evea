import type { MetadataRoute } from "next";

// Design preview under a placeholder name: keep it out of search engines.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
