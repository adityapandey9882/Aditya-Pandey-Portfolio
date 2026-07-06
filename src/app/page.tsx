import HeroSection from "@/components/sections/hero";
import AboutSection from "@/components/sections/about";
import SkillsSection from "@/components/sections/skills";
import ProjectsSection from "@/components/sections/projects";
import ExperienceSection from "@/components/sections/experience";
import EducationSection from "@/components/sections/education";
import CertificationsSection from "@/components/sections/certifications";
import ResumeSection from "@/components/sections/resume";
import TestimonialsSection from "@/components/sections/testimonials";
import BlogSection from "@/components/sections/blog";
import ContactSection from "@/components/sections/contact";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <EducationSection />
      <CertificationsSection />
      <ResumeSection />
      <TestimonialsSection />
      <BlogSection />
      <ContactSection />
    </>
  );
}
