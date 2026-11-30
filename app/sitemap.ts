import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://dessie-market.vercel.app",
      lastModified: new Date(),
    },
    {
        url:"https://dessie-market.vercel.app/about",
        lastModified:new Date(),
    }
  ];
}