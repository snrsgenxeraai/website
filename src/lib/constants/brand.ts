/**
 * Single source of truth for approved GENXERAAI identity, contact details,
 * address, and pricing. Governed by `.agents/skills/genxeraai-business-rules/SKILL.md`.
 *
 * Strictly excluded:
 * - Legacy admissions phone number and unconfirmed support email
 * - Superseded historical internship pricing
 * - Unverified statistics, partnerships, or accreditation claims
 */

export const BRAND = {
  name: "GENXERAAI",
  domain: "https://www.genxeraai.com",
  tagline: "Where Curiosity Meets Clarity.",
  description:
    "Hands-on AI and technology education offering structured internships, career-focused courses, and interactive workshops in Hyderabad and online.",
  instagramUrl: "https://www.instagram.com/genxeraai/",
  contacts: [
    {
      name: "Ravi Mahesh Babu",
      phone: "9392352608",
      display: "+91 93923 52608",
      href: "tel:+919392352608",
      whatsappHref:
        "https://wa.me/919392352608?text=Hi%20GENXERAAI%2C%20I%20would%20like%20to%20know%20more%20about%20your%20programs.",
    },
    {
      name: "S. Prasanna Rahul",
      phone: "9392643272",
      display: "+91 93926 43272",
      href: "tel:+919392643272",
      whatsappHref:
        "https://wa.me/919392643272?text=Hi%20GENXERAAI%2C%20I%20would%20like%20to%20know%20more%20about%20your%20programs.",
    },
  ] as const,
  address: {
    lines: [
      "Sharan Residency,",
      "Praneeth Colony,",
      "Kistareddypet,",
      "Beeramguda,",
      "Hyderabad - 502319",
    ] as const,
    singleLine:
      "Sharan Residency, Praneeth Colony, Kistareddypet, Beeramguda, Hyderabad - 502319",
    streetAddress: "Sharan Residency, Praneeth Colony, Kistareddypet, Beeramguda",
    locality: "Hyderabad",
    postalCode: "502319",
    country: "IN",
  },
} as const;

export const APPROVED_PRICING = {
  internship: {
    originalInr: 4000,
    offerInr: 2000,
    originalFormatted: "₹4,000",
    offerFormatted: "₹2,000",
    discountLabel: "50% OFF",
  },
  course: {
    originalInr: 15000,
    offerInr: 9999,
    originalFormatted: "₹15,000",
    offerFormatted: "₹9,999",
    discountLabel: "33% OFF",
  },
} as const;
