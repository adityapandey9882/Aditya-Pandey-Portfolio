import CertificationsSection from "@/components/sections/certifications";
import { Metadata } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

const { seoConfig, personalInfo } = defaultPortfolioData;

export const metadata: Metadata = {
  title: `Certifications — Java, Spring Boot, Full Stack & AWS | ${personalInfo.name}`,
  description: `Professional certifications earned by ${personalInfo.name} — covering Java Masterclass, Spring Boot, Full Stack Web Development, and AWS Cloud Essentials.`,
  alternates: {
    canonical: `${seoConfig.siteUrl}/certifications`,
  },
  openGraph: {
    title: `Certifications — Java, Spring Boot, Full Stack & AWS | ${personalInfo.name}`,
    description: `Professional certifications earned by ${personalInfo.name} — covering Java Masterclass, Spring Boot, Full Stack Web Development, and AWS Cloud Essentials.`,
    url: `${seoConfig.siteUrl}/certifications`,
  },
};

export default function CertificationsPage() {
  return (
    <div className="pt-24 min-h-[85vh] flex flex-col justify-center">
      <CertificationsSection />
    </div>
  );
}
