import nodemailer from "nodemailer";

const allowedServices = new Set([
  "Amazon PPC Campaign Management",
  "Keyword Research & Listing SEO",
  "Full Amazon Account Management",
  "Product Research & Launch",
  "Software QA & Testing",
  "Noon Account Management",
  "Other / General Inquiry",
  // Legacy subject options kept for backwards compatibility
  "Amazon PPC & e-commerce",
  "Software QA & testing",
  "Product or account support",
  "Something else",
]);

const allowedBudgets = new Set([
  "",
  "Under AED 3,000 / $800",
  "AED 3,000 – 8,000 / $800 – $2,200",
  "AED 8,000 – 15,000+ / $2,200+",
  "Monthly Retainer / Full-Time Role",
]);

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  service?: unknown;
  subject?: unknown;
  budget?: unknown;
  message?: unknown;
  company?: unknown;
};

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 14_000) {
    return Response.json(
      { message: "The inquiry is too large. Please shorten it and try again." },
      { status: 413 },
    );
  }

  let submitted: unknown;
  try {
    submitted = await request.json();
  } catch {
    return Response.json({ message: "Please submit a valid JSON inquiry." }, { status: 400 });
  }
  if (!submitted || typeof submitted !== "object" || Array.isArray(submitted)) {
    return Response.json({ message: "Please submit a valid inquiry." }, { status: 400 });
  }
  const payload = submitted as ContactPayload;

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
  const rawService =
    typeof payload.service === "string"
      ? payload.service
      : typeof payload.subject === "string"
        ? payload.subject
        : "";
  const budget = typeof payload.budget === "string" ? payload.budget : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const company = typeof payload.company === "string" ? payload.company.trim() : "";

  if (company) {
    return Response.json({ message: "Please review the form and try again." }, { status: 400 });
  }
  if (name.length < 2 || name.length > 100) {
    return Response.json(
      { message: "Enter a full name between 2 and 100 characters." },
      { status: 400 },
    );
  }
  if (!isEmail(email)) {
    return Response.json({ message: "Enter a valid email address." }, { status: 400 });
  }
  if (phone.length > 30) {
    return Response.json(
      { message: "Phone / WhatsApp number must be 30 characters or fewer." },
      { status: 400 },
    );
  }
  if (!allowedServices.has(rawService)) {
    return Response.json({ message: "Choose a valid service from the list." }, { status: 400 });
  }
  if (!allowedBudgets.has(budget)) {
    return Response.json({ message: "Choose a valid project budget option." }, { status: 400 });
  }
  if (message.length < 20 || message.length > 5000) {
    return Response.json(
      { message: "Project details must be between 20 and 5,000 characters." },
      { status: 400 },
    );
  }

  const {
    CONTACT_SMTP_HOST,
    CONTACT_SMTP_PORT,
    CONTACT_SMTP_SECURE,
    CONTACT_SMTP_USER,
    CONTACT_SMTP_PASSWORD,
    CONTACT_FROM_EMAIL,
    CONTACT_TO_EMAIL,
  } = process.env;

  const port = Number(CONTACT_SMTP_PORT);
  if (
    !CONTACT_SMTP_HOST ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !CONTACT_SMTP_USER ||
    !CONTACT_SMTP_PASSWORD ||
    !CONTACT_FROM_EMAIL ||
    !CONTACT_TO_EMAIL
  ) {
    return Response.json(
      {
        message:
          "Message delivery is not configured yet. Please email me directly at arbilal1999@gmail.com.",
      },
      { status: 503 },
    );
  }

  const transporter = nodemailer.createTransport({
    host: CONTACT_SMTP_HOST,
    port,
    secure: CONTACT_SMTP_SECURE === "true",
    auth: { user: CONTACT_SMTP_USER, pass: CONTACT_SMTP_PASSWORD },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  try {
    await transporter.sendMail({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `Portfolio inquiry: ${rawService} — ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone / WhatsApp: ${phone || "Not provided"}`,
        `Service Required: ${rawService}`,
        `Project Budget: ${budget || "Not specified"}`,
        "",
        "Project Details:",
        message,
      ].join("\n"),
    });
  } catch (error) {
    console.error("Contact message delivery failed:", error);
    return Response.json(
      {
        message:
          "The inquiry could not be delivered right now. Please email me directly at arbilal1999@gmail.com.",
      },
      { status: 502 },
    );
  }

  return Response.json(
    { message: "Your project inquiry has been delivered. Thank you for getting in touch." },
    { status: 200 },
  );
}
