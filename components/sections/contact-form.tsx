"use client";

import { FormEvent, useState } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { buildProjectInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

type SubmitState = "idle" | "redirected" | "error";

const services = [
  "Amazon PPC Campaign Management",
  "Keyword Research & Listing SEO",
  "Full Amazon Account Management",
  "Product Research & Launch",
  "Software QA & Testing",
  "Noon Account Management",
  "Other / General Inquiry",
] as const;

const budgets = [
  "Under AED 3,000 / $800",
  "AED 3,000 – 8,000 / $800 – $2,200",
  "AED 8,000 – 15,000+ / $2,200+",
  "Monthly Retainer / Full-Time Role",
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ whatsappNumber }: { whatsappNumber?: string }) {
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");
  const [whatsappHref, setWhatsappHref] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const service = String(formData.get("service") ?? "");
    const subject = String(formData.get("subject") ?? "").trim();
    const budget = String(formData.get("budget") ?? "");
    const details = String(formData.get("message") ?? "").trim();
    const honeypot = String(formData.get("company") ?? "").trim();

    if (honeypot) {
      setState("error");
      setMessage("Submission blocked. Please message via WhatsApp directly.");
      return;
    }

    if (name.length < 2 || name.length > 100) {
      setState("error");
      setMessage("Please enter your full name (between 2 and 100 characters).");
      return;
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      setState("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    if (!service) {
      setState("error");
      setMessage("Please select the service you require.");
      return;
    }
    if (details.length < 20 || details.length > 5000) {
      setState("error");
      setMessage("Please share at least 20 characters in Project Details.");
      return;
    }

    const combinedService = subject ? `${service} — ${subject}` : service;
    const formattedText = buildProjectInquiryMessage({
      name,
      email,
      phone,
      service: combinedService,
      budget,
      message: details,
    });
    const url = buildWhatsAppUrl(formattedText, whatsappNumber);
    setWhatsappHref(url);

    // Record lead in Admin Dashboard Inbox (non-blocking)
    void fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        name,
        email,
        phone,
        service: combinedService,
        budget,
        message: details,
        company: honeypot,
      }),
    }).catch(() => {
      // Non-blocking capture; WhatsApp handoff remains primary
    });

    const popup = window.open(url, "_blank", "noopener,noreferrer");
    setState("redirected");
    setMessage(
      popup
        ? "WhatsApp opened with your pre-filled inquiry. Complete sending your message in WhatsApp."
        : "Your popup blocker prevented automatic opening — click 'Continue in WhatsApp' below."
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="form-two-col">
        <div className="form-field">
          <label htmlFor="contact-name">Full Name *</label>
          <input
            id="contact-name"
            name="name"
            placeholder="Your full name"
            autoComplete="name"
            minLength={2}
            maxLength={100}
            required
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-email">Email Address *</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            maxLength={254}
            required
          />
        </div>
      </div>

      <div className="form-two-col">
        <div className="form-field">
          <label htmlFor="contact-phone">Phone / WhatsApp (Optional)</label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            placeholder="+92 300 0000000"
            autoComplete="tel"
            maxLength={30}
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-service">Service Required *</label>
          <select id="contact-service" name="service" defaultValue="" required>
            <option value="" disabled>
              Select a service
            </option>
            {services.map((service) => (
              <option value={service} key={service}>
                {service}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-two-col">
        <div className="form-field">
          <label htmlFor="contact-subject">Inquiry Subject (Optional)</label>
          <input
            id="contact-subject"
            name="subject"
            placeholder="e.g., US Brand PPC Audit / Noon UAE Store"
            maxLength={120}
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-budget">Project Budget (Optional)</label>
          <select id="contact-budget" name="budget" defaultValue="">
            <option value="">Prefer not to specify</option>
            {budgets.map((budget) => (
              <option value={budget} key={budget}>
                {budget}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="contact-message">Project Details *</label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          placeholder="Share your marketplace, product goals, QA scope, or timeline..."
          minLength={20}
          maxLength={5000}
          required
        />
        <span className="field-hint">
          Minimum 20 characters required · Opens directly in WhatsApp with all details pre-filled.
        </span>
      </div>

      <div className="contact-honeypot" aria-hidden="true">
        <label htmlFor="contact-company">Leave this field empty</label>
        <input id="contact-company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-submit-row">
        <button className="button button-primary" type="submit">
          <MessageCircle size={15} />
          SEND VIA WHATSAPP <ArrowUpRight size={15} />
        </button>

        {state === "redirected" && whatsappHref && (
          <a
            className="button button-outline"
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
          >
            Continue in WhatsApp <ArrowUpRight size={14} />
          </a>
        )}

        <p
          className={`form-status ${
            state === "redirected" ? "form-status-sent" : `form-status-${state}`
          }`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      </div>
    </form>
  );
}
