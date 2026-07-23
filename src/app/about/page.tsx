import AboutSection from "@/components/sections/about";
import { Metadata } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

const { seoConfig, personalInfo } = defaultPortfolioData;

export const metadata: Metadata = {
  title: `About ${personalInfo.name} — Software Developer & Engineer`,
  description: `Learn more about ${personalInfo.name} — Software Developer background, full-stack tech stack, engineering values, and core capabilities.`,
  alternates: {
    canonical: `${seoConfig.siteUrl}/about`,
  },
  openGraph: {
    title: `About ${personalInfo.name} — Software Developer & Engineer`,
    description: `Learn more about ${personalInfo.name} — Software Developer background, full-stack tech stack, engineering values, and core capabilities.`,
    url: `${seoConfig.siteUrl}/about`,
  },
};

export default function AboutPage() {
  return (
    <div className="pt-24 min-h-[85vh] flex flex-col justify-center">
      <AboutSection />
    </div>
  );
}
