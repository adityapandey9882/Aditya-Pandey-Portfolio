import BlogSection from "@/components/sections/blog";
import { Metadata } from "next";
import { defaultPortfolioData } from "@/data/portfolio";

const { seoConfig, personalInfo } = defaultPortfolioData;

export const metadata: Metadata = {
  title: `Developer Blog & Technical Articles | ${personalInfo.name}`,
  description: `Read technical blog posts, Spring Boot best practices, React architecture guides, and software engineering articles written by ${personalInfo.name}.`,
  alternates: {
    canonical: `${seoConfig.siteUrl}/blog`,
  },
  openGraph: {
    title: `Developer Blog & Technical Articles | ${personalInfo.name}`,
    description: `Read technical blog posts, Spring Boot best practices, React architecture guides, and software engineering articles written by ${personalInfo.name}.`,
    url: `${seoConfig.siteUrl}/blog`,
  },
};

export default function BlogPage() {
  return (
    <div className="pt-24 min-h-[85vh] flex flex-col justify-center">
      <BlogSection />
    </div>
  );
}
