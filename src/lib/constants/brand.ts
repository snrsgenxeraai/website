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
    "Hands-on AI and technology education offering structured internships, career-focused courses, and final year project guidance in Hyderabad and online.",
  instagramUrl: "https://www.instagram.com/genxeraai/",
  contacts: [
    {
      name: "Ravi Mahesh Babu",
      phone: "9392352608",
      display: "+91 93923 52608",
      href: "tel:+919392352608",
      waBase: "https://wa.me/919392352608",
      whatsappHref:
        "https://wa.me/919392352608?text=Hi%20GENXERAAI%2C%20I%20would%20like%20to%20know%20more%20about%20your%20programs.",
    },
    {
      name: "S. Prasanna Rahul",
      phone: "9392643272",
      display: "+91 93926 43272",
      href: "tel:+919392643272",
      waBase: "https://wa.me/919392643272",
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
    offerInr: 1999,
    originalFormatted: "₹4,000",
    offerFormatted: "₹1,999",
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

export const FINAL_YEAR_PROJECT_WHATSAPP_MESSAGE =
  "Hello GENXERAAI Team, I would like to discuss my final year project requirements. Please share the available options.";

export const PAYMENT_CONFIG = {
  qrImagePath: "/images/payment/phonepe-qr.jpg",
  qrImageWidth: 832,
  qrImageHeight: 1600,
  accountDisplayName: "RAVI MAHESH BABU",
  whatsappBaseUrl: "https://wa.me/919392352608",
  receiptWhatsAppMessage:
    "Hello GENXERAAI Team, I have completed the payment for my GENXERAAI registration. I am attaching my payment receipt screenshot for manual verification and confirmation. Thank you.",
} as const;

export function buildPaymentReceiptWhatsAppUrl(registrationId?: string): string {
  const baseMessage = registrationId
    ? `${PAYMENT_CONFIG.receiptWhatsAppMessage}\n\nRegistration ID: ${registrationId}`
    : PAYMENT_CONFIG.receiptWhatsAppMessage;
  return `${PAYMENT_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(
    baseMessage
  )}`;
}

export function buildEnrollWhatsAppUrl(
  contactIndex: number,
  details: {
    fullName: string;
    rollNumber: string;
    collegeName: string;
    programName: string;
    mobileNumber: string;
  }
): string {
  const contact = BRAND.contacts[contactIndex] ?? BRAND.contacts[0];
  const message = [
    "Hello GENXERAAI Team,",
    "",
    "I would like to enroll in your program.",
    "",
    "Student Details:",
    `Full Name: ${details.fullName}`,
    `Roll Number: ${details.rollNumber}`,
    `College Name: ${details.collegeName}`,
    `Selected Program: ${details.programName}`,
    `Mobile Number: ${details.mobileNumber}`,
    "",
    "Please share the next steps for registration.",
    "",
    "Thank you.",
  ].join("\n");

  return `${contact.waBase}?text=${encodeURIComponent(message)}`;
}
