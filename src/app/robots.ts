import type { MetadataRoute } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = defaultPortfolioData.seoConfig.siteUrl.replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/admin/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
