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
import Reveal3D from "@/components/ui/reveal-3d";
import ScrollUniverseMount from "@/components/ui/scroll-universe-mount";

export default function HomePage() {
  return (
    <>
      <ScrollUniverseMount />
      <div className="relative z-[1]">
      <HeroSection />
      <Reveal3D><AboutSection /></Reveal3D>
      <Reveal3D><SkillsSection /></Reveal3D>
      <Reveal3D><ProjectsSection /></Reveal3D>
      <Reveal3D><ExperienceSection /></Reveal3D>
      <Reveal3D><EducationSection /></Reveal3D>
      <Reveal3D><CertificationsSection /></Reveal3D>
      <Reveal3D><ResumeSection /></Reveal3D>
      <Reveal3D><TestimonialsSection /></Reveal3D>
      <Reveal3D><BlogSection /></Reveal3D>
      <Reveal3D><ContactSection /></Reveal3D>
      </div>
    </>
  );
}
