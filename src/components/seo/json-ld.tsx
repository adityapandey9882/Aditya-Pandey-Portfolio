"use client";

import { usePortfolio } from "@/lib/portfolio-context";

export default function JsonLd() {
  const { data } = usePortfolio();
  const { personalInfo, socialLinks, seoConfig } = data;

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: personalInfo.name,
    jobTitle: personalInfo.title,
    description: personalInfo.bio,
    email: personalInfo.email,
    url: seoConfig.siteUrl,
    sameAs: [
      socialLinks.github,
      socialLinks.linkedin,
      socialLinks.twitter,
    ].filter(Boolean),
    knowsAbout: [
      "Java",
      "Spring Boot",
      "React",
      "Next.js",
      "TypeScript",
      "MySQL",
      "PostgreSQL",
      "REST APIs",
    ],
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "XYZ University of Technology",
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: seoConfig.siteName,
    url: seoConfig.siteUrl,
    description: seoConfig.description,
    author: {
      "@type": "Person",
      name: personalInfo.name,
    },
  };

  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateCreated: "2024-01-01T00:00:00+05:30",
    mainEntity: {
      "@type": "Person",
      name: personalInfo.name,
      jobTitle: personalInfo.title,
      description: personalInfo.bio,
      identifier: seoConfig.siteUrl,
      image: `${seoConfig.siteUrl}${personalInfo.avatar}`,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: seoConfig.siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "About",
        item: `${seoConfig.siteUrl}/about`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Projects",
        item: `${seoConfig.siteUrl}/projects`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: "Skills",
        item: `${seoConfig.siteUrl}/skills`,
      },
      {
        "@type": "ListItem",
        position: 5,
        name: "Experience",
        item: `${seoConfig.siteUrl}/experience`,
      },
      {
        "@type": "ListItem",
        position: 6,
        name: "Education",
        item: `${seoConfig.siteUrl}/education`,
      },
      {
        "@type": "ListItem",
        position: 7,
        name: "Certifications",
        item: `${seoConfig.siteUrl}/certifications`,
      },
      {
        "@type": "ListItem",
        position: 8,
        name: "Blog",
        item: `${seoConfig.siteUrl}/blog`,
      },
      {
        "@type": "ListItem",
        position: 9,
        name: "Contact",
        item: `${seoConfig.siteUrl}/contact`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
    </>
  );
}
