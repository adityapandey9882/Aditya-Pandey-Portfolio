import SkillsSection from "@/components/sections/skills";
import { Metadata } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

const { seoConfig, personalInfo } = defaultPortfolioData;

export const metadata: Metadata = {
  title: `Technical Skills & Tech Stack — Java, Spring Boot, React, Next.js | ${personalInfo.name}`,
  description: `Detailed tech stack and skill proficiencies of ${personalInfo.name} — including Java, Spring Boot, React, Next.js, TypeScript, REST APIs, and databases.`,
  alternates: {
    canonical: `${seoConfig.siteUrl}/skills`,
  },
  openGraph: {
    title: `Technical Skills & Tech Stack | ${personalInfo.name}`,
    description: `Detailed tech stack and skill proficiencies of ${personalInfo.name} — including Java, Spring Boot, React, Next.js, TypeScript, REST APIs, and databases.`,
    url: `${seoConfig.siteUrl}/skills`,
  },
};

export default function SkillsPage() {
  return (
    <div className="pt-24 min-h-[85vh] flex flex-col justify-center">
      <SkillsSection />
    </div>
  );
}
