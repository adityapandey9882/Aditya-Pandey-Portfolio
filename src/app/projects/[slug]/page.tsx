import { Metadata } from "next";
import { defaultPortfolioData } from "@/data/portfolio";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, CheckCircle2, Code2, Layers, Sparkles } from "lucide-react";
import { GithubIcon } from "@/components/ui/social-icons";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return defaultPortfolioData.projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = defaultPortfolioData.projects.find((p) => p.slug === slug);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  const siteUrl = defaultPortfolioData.seoConfig.siteUrl.replace(/\/$/, "");
  const pageUrl = `${siteUrl}/projects/${project.slug}`;

  return {
    title: `${project.title} — Case Study & Project Details | ${defaultPortfolioData.personalInfo.name}`,
    description: `${project.description} Tech stack: ${project.techStack.join(", ")}.`,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${project.title} | ${defaultPortfolioData.personalInfo.name}`,
      description: project.description,
      url: pageUrl,
      images: [
        {
          url: project.imageUrl.startsWith("http") ? project.imageUrl : `${siteUrl}${project.imageUrl}`,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = defaultPortfolioData.projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const { personalInfo, seoConfig } = defaultPortfolioData;
  const siteUrl = seoConfig.siteUrl.replace(/\/$/, "");

  const projectSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    description: project.description,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    author: {
      "@type": "Person",
      name: personalInfo.name,
      url: siteUrl,
    },
    url: project.liveUrl || `${siteUrl}/projects/${project.slug}`,
    codeRepository: project.githubUrl,
  };

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[var(--background)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectSchema) }}
      />

      <div className="container max-w-4xl mx-auto px-4">
        {/* Back Link */}
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Projects
        </Link>

        {/* Hero Section */}
        <div className="card space-y-6 mb-8 border border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
              {project.category}
            </span>
            {project.featured && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Featured Project
              </span>
            )}
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 capitalize">
              Status: {project.status}
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--foreground)] leading-tight">
            {project.title}
          </h1>

          <p className="text-base sm:text-lg text-[var(--muted-foreground)] leading-relaxed">
            {project.description}
          </p>

          {/* Action CTA Buttons */}
          <div className="flex flex-wrap gap-4 pt-2">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary flex items-center gap-2"
              >
                <GithubIcon className="w-4 h-4" />
                View Source Code
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Live Application Demo
              </a>
            )}
          </div>
        </div>

        {/* Problem Solved */}
        {project.problemSolved && (
          <div className="card mb-8 border border-[var(--border)]">
            <h2 className="text-lg font-bold text-[var(--foreground)] mb-3 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              Problem Statement & Solution
            </h2>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed">
              {project.problemSolved}
            </p>
          </div>
        )}

        {/* Features List */}
        {project.features && project.features.length > 0 && (
          <div className="card mb-8 border border-[var(--border)]">
            <h2 className="text-lg font-bold text-[var(--foreground)] mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Key Architectural Features
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.features.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/[0.02] border border-white/5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-[var(--foreground)] font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tech Stack Chips */}
        {project.techStack && project.techStack.length > 0 && (
          <div className="card mb-8 border border-[var(--border)]">
            <h2 className="text-lg font-bold text-[var(--foreground)] mb-4 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-purple-400" />
              Technologies & Frameworks Used
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 text-[var(--foreground)] hover:border-indigo-500/40 transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
