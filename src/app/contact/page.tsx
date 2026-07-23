import ContactSection from "@/components/sections/contact";
import { Metadata } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

const { seoConfig, personalInfo } = defaultPortfolioData;

export const metadata: Metadata = {
  title: `Contact ${personalInfo.name} — Hire Software Developer`,
  description: `Get in touch with ${personalInfo.name} for software engineering roles, full-stack projects, tech consultation, or collaboration opportunities.`,
  alternates: {
    canonical: `${seoConfig.siteUrl}/contact`,
  },
  openGraph: {
    title: `Contact ${personalInfo.name} — Hire Software Developer`,
    description: `Get in touch with ${personalInfo.name} for software engineering roles, full-stack projects, tech consultation, or collaboration opportunities.`,
    url: `${seoConfig.siteUrl}/contact`,
  },
};

export default function ContactPage() {
  return (
    <div className="pt-24 min-h-[85vh] flex flex-col justify-center">
      <ContactSection />
    </div>
  );
}
