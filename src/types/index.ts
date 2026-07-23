// ============================================================
// Portfolio Type Definitions
// All data structures used across the portfolio
// ============================================================

export interface PersonalInfo {
  name: string;
  title: string;
  tagline: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  careerObjective: string;
  avatar: string;
  resumeUrl: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  twitter?: string;
  youtube?: string;
  website?: string;
}

export interface HeroContent {
  headline: string;
  subheadline: string;
  description: string;
  ctaPrimary: string;
  ctaSecondary: string;
  ctaTertiary: string;
  techBadges: string[];
  typingTitles: string[];
  showProfileBlock?: boolean;
}

export interface AboutContent {
  story: string;
  strengths: string[];
  interests: string[];
  funFacts: string[];
}

export interface Skill {
  id: string;
  name: string;
  level: number; // 0–100
  category: "frontend" | "backend" | "database" | "tools" | "soft";
  icon?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  problemSolved: string;
  features: string[];
  techStack: string[];
  category: "fullstack" | "frontend" | "backend" | "mobile" | "other";
  featured: boolean;
  githubUrl: string;
  liveUrl: string;
  imageUrl: string;
  screenshots: string[];
  status: "completed" | "in-progress" | "planned";
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  companyUrl?: string;
  location: string;
  type: "internship" | "full-time" | "part-time" | "freelance" | "contract";
  startDate: string;
  endDate: string | "Present";
  responsibilities: string[];
  techUsed: string[];
  logo?: string;
}

export interface Education {
  id: string;
  degree: string;
  field: string;
  institution: string;
  location: string;
  startYear: string;
  endYear: string;
  cgpa?: string;
  percentage?: string;
  coursework: string[];
  achievements: string[];
  logo?: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  credentialUrl?: string;
  logo?: string;
  description?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar?: string;
  content: string;
  linkedinUrl?: string;
  rating: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  url?: string; // external blog URL (e.g. Medium, Dev.to)
  tags: string[];
  category: string;
  publishedAt: string;
  readingTime: string;
  coverImage?: string;
  featured: boolean;
}

export interface SEOConfig {
  siteUrl: string;
  siteName: string;
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  twitterHandle?: string;
  googleAnalyticsId?: string;
  googleVerification?: string;
}

export interface PortfolioData {
  personalInfo: PersonalInfo;
  socialLinks: SocialLinks;
  heroContent: HeroContent;
  aboutContent: AboutContent;
  skills: Skill[];
  projects: Project[];
  experiences: Experience[];
  education: Education[];
  certifications: Certification[];
  testimonials: Testimonial[];
  blogPosts: BlogPost[];
  seoConfig: SEOConfig;
  stats: {
    projectsCompleted: number;
    technologiesUsed: number;
    coffeeConsumed: number;
    githubCommits: number;
  };
}
