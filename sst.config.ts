/// <reference path="./.sst/platform/config.d.ts" />

/**
 * Hosting for the site on AWS (CloudFront + Lambda via OpenNext).
 *
 *   AWS_PROFILE=evea-deploy NEXT_PUBLIC_CONVEX_URL=<convex url> npx sst deploy --stage dev
 *
 * The Convex URL is passed in explicitly on purpose: `next build` would
 * otherwise pick up .env.local and bake the DEV Convex deployment into a
 * production build.
 */
export default $config({
  app(input) {
    return {
      // Neutral name: the brand name is an unannounced placeholder.
      name: "night-ritual",
      removal: input?.stage === "production" ? "retain" : "remove",
      home: "aws",
      providers: { aws: { region: "us-east-1" } },
    };
  },
  async run() {
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!convexUrl) {
      throw new Error("Set NEXT_PUBLIC_CONVEX_URL for the deploy (the Convex deployment this stage should use).");
    }
    const sitePassword = process.env.SITE_PASSWORD;
    if (!sitePassword) {
      throw new Error("Set SITE_PASSWORD: the site is private and fails closed without it.");
    }
    const site = new sst.aws.Nextjs("Site", {
      // SST's bundled OpenNext (3.9.x) can't bundle Next 16.5's image optimizer.
      openNextVersion: "4.3.0",
      environment: {
        NEXT_PUBLIC_CONVEX_URL: convexUrl,
        SITE_PASSWORD: sitePassword,
        // unset = password gate stays up and search engines are told to stay out
        ...(process.env.SITE_PUBLIC ? { SITE_PUBLIC: process.env.SITE_PUBLIC } : {}),
        ...(process.env.NEXT_PUBLIC_SITE_URL ? { NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL } : {}),
      },
    });
    return { url: site.url };
  },
});
