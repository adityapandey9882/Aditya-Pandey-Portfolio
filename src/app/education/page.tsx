import EducationSection from "@/components/sections/education";
import { Metadata } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

const { seoConfig, personalInfo } = defaultPortfolioData;

export const metadata: Metadata = {
  title: `Academic Education & CS Coursework | ${personalInfo.name}`,
  description: `Explore the Computer Science & Engineering degree, academic distinctions, and coursework of ${personalInfo.name}.`,
  alternates: {
    canonical: `${seoConfig.siteUrl}/education`,
  },
  openGraph: {
    title: `Academic Education & CS Coursework | ${personalInfo.name}`,
    description: `Explore the Computer Science & Engineering degree, academic distinctions, and coursework of ${personalInfo.name}.`,
    url: `${seoConfig.siteUrl}/education`,
  },
};

export default function EducationPage() {
  return (
    <div className="pt-24 min-h-[85vh] flex flex-col justify-center">
      <EducationSection />
    </div>
  );
}
