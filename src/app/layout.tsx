import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { APPROVED_PRICING, BRAND } from "@/lib/constants/brand";
import { COURSE_PROGRAMS, INTERNSHIP_TRACKS } from "@/lib/constants/programs";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { EnrollModalProvider } from "@/components/modals/EnrollModalContext";
import { WhatsAppAssistant } from "@/components/widgets/WhatsAppAssistant";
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
    "GENXERAAI delivers domain-themed internships in Generative AI, DevOps, Java Full Stack, Python Full Stack, Embedded Systems, VLSI, Cloud Azure, Cybersecurity, and Data Science (₹1,999 offer), career courses (₹9,999 offer), and final year project guidance.",
  keywords: [
    "GENXERAAI",
    "Generative AI internship Hyderabad",
    "DevOps internship",
    "Java Full Stack course",
    "Python Full Stack course",
    "Embedded Systems internship",
    "VLSI internship",
    "Cloud Azure internship",
    "Cybersecurity internship",
    "Data Science internship",
    "Final Year Projects Hyderabad",
    "Beeramguda Hyderabad tech education",
  ],
  alternates: { canonical: "/" },
  icons: {
    icon: "/logos/genxeraai-logo.png",
    apple: "/logos/genxeraai-logo.png",
  },
  openGraph: {
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "Domain-themed internships (₹1,999 offer), career courses (₹9,999 offer), and final year project guidance.",
    type: "website",
    url: BRAND.domain,
    locale: "en_IN",
  },
  twitter: {
    card: "summary",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "Practical internships, career courses, and final year project guidance from GENXERAAI.",
  },
};

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('genxeraai-theme');
    var theme = (saved === 'light' || saved === 'dark')
      ? saved
      : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;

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
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <head>
        <meta name="theme-color" content="#05070c" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-ink-primary antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <EnrollModalProvider>
            {children}
            <WhatsAppAssistant />
          </EnrollModalProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
