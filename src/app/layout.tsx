import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { APPROVED_PRICING, BRAND } from "@/lib/constants/brand";
import { COURSE_PROGRAMS, INTERNSHIP_TRACKS } from "@/lib/constants/programs";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.domain),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline} | AI & Tech Education`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "GENXERAAI delivers hands-on internships in AI/ML, Data Science, Cloud, DevOps, Full-Stack, IoT, Embedded Systems, and VLSI (₹2,000 offer) plus career-focused courses (₹9,999 offer).",
  keywords: [
    "GENXERAAI",
    "AI internships Hyderabad",
    "machine learning internship",
    "data science internship",
    "cloud computing internship",
    "Python full stack course",
    "Java full stack course",
    "C programming course",
    "VLSI internship",
    "IoT internship",
    "Beeramguda Hyderabad tech education",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "Hands-on internships (₹2,000 offer) and career-focused technology courses (₹9,999 offer) in Hyderabad and online.",
    type: "website",
    url: BRAND.domain,
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "12 practical internship tracks and structured programming & full-stack courses.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "EducationalOrganization",
      "@id": `${BRAND.domain}/#organization`,
      name: BRAND.name,
      url: BRAND.domain,
      description: BRAND.description,
      address: {
        "@type": "PostalAddress",
        streetAddress: BRAND.address.streetAddress,
        addressLocality: BRAND.address.locality,
        postalCode: BRAND.address.postalCode,
        addressCountry: BRAND.address.country,
      },
      contactPoint: BRAND.contacts.map((c) => ({
        "@type": "ContactPoint",
        name: c.name,
        telephone: `+91-${c.phone}`,
        contactType: "admissions",
        availableLanguage: ["English", "Hindi", "Telugu"],
      })),
      sameAs: [BRAND.instagramUrl],
    },
    {
      "@type": "WebSite",
      "@id": `${BRAND.domain}/#website`,
      url: BRAND.domain,
      name: BRAND.name,
      publisher: { "@id": `${BRAND.domain}/#organization` },
    },
    {
      "@type": "ItemList",
      name: "GENXERAAI Internship Tracks",
      itemListElement: INTERNSHIP_TRACKS.map((track, idx) => ({
        "@type": "Course",
        position: idx + 1,
        name: track.title,
        description: track.shortDesc,
        provider: { "@id": `${BRAND.domain}/#organization` },
        offers: {
          "@type": "Offer",
          price: String(APPROVED_PRICING.internship.offerInr),
          priceCurrency: "INR",
        },
      })),
    },
    {
      "@type": "ItemList",
      name: "GENXERAAI Career Courses",
      itemListElement: COURSE_PROGRAMS.map((course, idx) => ({
        "@type": "Course",
        position: idx + 1,
        name: course.title,
        description: course.shortDesc,
        provider: { "@id": `${BRAND.domain}/#organization` },
        offers: {
          "@type": "Offer",
          price: String(APPROVED_PRICING.course.offerInr),
          priceCurrency: "INR",
        },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <body className="min-h-screen bg-canvas font-sans text-ink-primary antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
