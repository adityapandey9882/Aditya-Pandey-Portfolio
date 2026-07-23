import type { MetadataRoute } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${defaultPortfolioData.personalInfo.name} — Software Developer Portfolio`,
    short_name: `${defaultPortfolioData.personalInfo.name} Portfolio`,
    description: defaultPortfolioData.seoConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#6366f1",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-large.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
