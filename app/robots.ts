import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/", // Prevents Google from scanning your secret API routes
    },
    sitemap: "https://dessie-market.vercel.app/sitemap.xml",
  };
}