export const WHATSAPP_NUMBER = "923270022868";

export type WhatsAppInquiryContext =
  | "general"
  | "amazon"
  | "noon"
  | "qa"
  | "consultation"
  | "hero";

export interface ProjectInquiryFields {
  name: string;
  email: string;
  phone?: string;
  service: string;
  budget?: string;
  message: string;
}

/**
 * Build a properly URL-encoded WhatsApp click-to-chat link for Abdul Rauf Bilal.
 */
export function buildWhatsAppUrl(message: string, whatsappNumber = WHATSAPP_NUMBER): string {
  const cleanMessage = message.trim();
  const cleanNumber = whatsappNumber.replace(/[^\d]/g, "") || WHATSAPP_NUMBER;
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(cleanMessage)}`;
}

/**
 * Generate a contextual pre-filled WhatsApp URL for quick CTAs across the portfolio.
 */
export function getContextualWhatsAppUrl(
  context: WhatsAppInquiryContext,
  serviceTitle?: string,
  whatsappNumber = WHATSAPP_NUMBER,
): string {
  if (serviceTitle) {
    return buildWhatsAppUrl(
      `Hello Abdul Rauf Bilal,\n\nI would like to inquire about "${serviceTitle}" for my brand/project.\n\nPlease share your availability and next steps.`,
      whatsappNumber,
    );
  }

  switch (context) {
    case "amazon":
      return buildWhatsAppUrl(
        "Hello Abdul Rauf Bilal,\n\nI'm interested in your Amazon marketplace management, PPC optimization, and SEO growth services. Could we discuss my store?",
        whatsappNumber,
      );
    case "noon":
      return buildWhatsAppUrl(
        "Hello Abdul Rauf Bilal,\n\nI'm looking for dedicated Noon marketplace management, catalog optimization, and UAE/KSA account growth support. Let's discuss.",
        whatsappNumber,
      );
    case "qa":
      return buildWhatsAppUrl(
        "Hello Abdul Rauf Bilal,\n\nI'd like to discuss Software Quality Assurance (SQA), manual/API testing, or automation engineering support for our product.",
        whatsappNumber,
      );
    case "consultation":
      return buildWhatsAppUrl(
        "Hello Abdul Rauf Bilal,\n\nI'd like to book a strategy consultation regarding e-commerce growth and marketplace optimization.",
        whatsappNumber,
      );
    case "hero":
      return buildWhatsAppUrl(
        "Hello Abdul Rauf Bilal,\n\nI came across your portfolio and would like to work together on an upcoming e-commerce / marketplace project.",
        whatsappNumber,
      );
    case "general":
    default:
      return buildWhatsAppUrl(
        "Hello Abdul Rauf Bilal,\n\nI'd like to discuss an e-commerce, Amazon/Noon marketplace, or QA project with you.",
        whatsappNumber,
      );
  }
}

/**
 * Format a complete validated project inquiry form submission into a clear WhatsApp message.
 */
export function buildProjectInquiryMessage({
  name,
  email,
  phone,
  service,
  budget,
  message,
}: ProjectInquiryFields): string {
  const lines = [
    "Hello Abdul Rauf Bilal,",
    "",
    "I'm submitting a new project inquiry from your portfolio:",
    `• Name: ${name}`,
    `• Email: ${email}`,
  ];

  if (phone && phone.trim()) {
    lines.push(`• Phone / WhatsApp: ${phone.trim()}`);
  }

  lines.push(`• Service / Subject: ${service}`);

  if (budget && budget.trim()) {
    lines.push(`• Project Budget: ${budget.trim()}`);
  }

  lines.push("", "Project Details:", message.trim());

  return lines.join("\n");
}
