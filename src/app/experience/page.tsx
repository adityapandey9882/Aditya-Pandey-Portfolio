import ExperienceSection from "@/components/sections/experience";
import { Metadata } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

const { seoConfig, personalInfo } = defaultPortfolioData;

export const metadata: Metadata = {
  title: `Work Experience & Professional Career | ${personalInfo.name}`,
  description: `Browse the software engineering work history, developer roles, internships, and key achievements of ${personalInfo.name}.`,
  alternates: {
    canonical: `${seoConfig.siteUrl}/experience`,
  },
  openGraph: {
    title: `Work Experience & Professional Career | ${personalInfo.name}`,
    description: `Browse the software engineering work history, developer roles, internships, and key achievements of ${personalInfo.name}.`,
    url: `${seoConfig.siteUrl}/experience`,
  },
};

export default function ExperiencePage() {
  return (
    <div className="pt-24 min-h-[85vh] flex flex-col justify-center">
      <ExperienceSection />
    </div>
  );
}
