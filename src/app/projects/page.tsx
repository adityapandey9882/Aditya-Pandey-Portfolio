import ProjectsSection from "@/components/sections/projects";
import { Metadata } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

const { seoConfig, personalInfo } = defaultPortfolioData;

export const metadata: Metadata = {
  title: `Software Development Projects & Web Applications | ${personalInfo.name}`,
  description: `Explore full-stack web applications, Java Spring Boot services, MERN projects, and GitHub repositories built by ${personalInfo.name}.`,
  alternates: {
    canonical: `${seoConfig.siteUrl}/projects`,
  },
  openGraph: {
    title: `Software Development Projects & Web Applications | ${personalInfo.name}`,
    description: `Explore full-stack web applications, Java Spring Boot services, MERN projects, and GitHub repositories built by ${personalInfo.name}.`,
    url: `${seoConfig.siteUrl}/projects`,
  },
};

export default function ProjectsPage() {
  return (
    <div className="pt-24 min-h-[85vh] flex flex-col justify-center">
      <ProjectsSection />
    </div>
  );
}
