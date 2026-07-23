import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { PortfolioProvider } from "@/lib/portfolio-context";
import { defaultPortfolioData } from "@/data/portfolio";
import ConditionalLayout from "@/components/providers/conditional-layout";
import JsonLd from "@/components/seo/json-ld";

const { seoConfig, personalInfo } = defaultPortfolioData;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#030712" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(seoConfig.siteUrl),
  title: {
    default: seoConfig.title,
    template: `%s | ${personalInfo.name}`,
  },
  description: seoConfig.description,
  keywords: seoConfig.keywords,
  authors: [{ name: personalInfo.name, url: seoConfig.siteUrl }],
  creator: personalInfo.name,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: seoConfig.siteUrl,
    siteName: seoConfig.siteName,
    title: seoConfig.title,
    description: seoConfig.description,
    images: [
      {
        url: seoConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${personalInfo.name} — ${personalInfo.title}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seoConfig.title,
    description: seoConfig.description,
    images: [seoConfig.ogImage],
    creator: seoConfig.twitterHandle,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/icon.png",
  },
  alternates: {
    canonical: seoConfig.siteUrl,
  },
  category: "technology",
  ...(seoConfig.googleVerification ? {
    verification: {
      google: seoConfig.googleVerification,
    },
  } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <ThemeProvider>
          <PortfolioProvider>
            <ConditionalLayout>{children}</ConditionalLayout>
            <JsonLd />
          </PortfolioProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
