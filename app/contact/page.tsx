import type { Metadata } from "next";
import { ArrowUpRight, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHeading } from "@/components/ui/page-heading";
import { ContactForm } from "@/components/sections/contact-form";
import { JsonLd } from "@/components/seo/json-ld";
import { getPortfolioData } from "@/lib/portfolio-store";
import { buildBreadcrumbStructuredData, buildPageMetadata } from "@/lib/seo";
import { getContextualWhatsAppUrl } from "@/lib/whatsapp";
import { Reveal } from "@/components/ui/reveal";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolioData();
  return buildPageMetadata(portfolio, "/contact");
}

export default async function ContactPage() {
  const portfolio = await getPortfolioData();
  const { contactDetails, profile } = portfolio;

  const contactLinks = [
    { icon: MessageCircle, label: "WHATSAPP", value: contactDetails.phone, href: getContextualWhatsAppUrl("general", undefined, contactDetails.whatsappNumber), external: true },
    { icon: Mail, label: "EMAIL", value: contactDetails.email, href: `mailto:${contactDetails.email}`, external: false },
    { icon: Phone, label: "PHONE", value: contactDetails.phone, href: `tel:${contactDetails.phoneHref}`, external: false },
    { icon: ExternalLink, label: "LINKEDIN", value: contactDetails.linkedinLabel, href: contactDetails.linkedin, external: true },
    { icon: MapPin, label: "LOCATION", value: contactDetails.location, href: `https://maps.google.com/?q=${encodeURIComponent(contactDetails.location)}`, external: true },
  ];

  return (
    <main className="min-h-screen">
      <JsonLd
        data={buildBreadcrumbStructuredData(portfolio, [
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <PageHeading
        eyebrow="CONTACT"
        title="Let’s talk about what’s next."
        description="Share a little about your project or question. I’ll get back to you as soon as I can."
      />
      <section className="contact-page-section section-light">
        <div className="container contact-page-grid">
          <Reveal className="contact-information">
            <p className="eyebrow">DIRECT CONTACT</p>
            <h2>Make the first<br />connection.</h2>
            <p className="contact-info-intro">
              For Amazon growth, software quality assurance or e-commerce support, choose
              whichever way works best for you.
            </p>
            <div className="contact-detail-list">
              {contactLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    className="contact-detail"
                    href={item.href}
                    key={item.label}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                  >
                    <span className="contact-detail-icon"><Icon size={16} /></span>
                    <span><small>{item.label}</small><strong>{item.value}</strong></span>
                    <ArrowUpRight size={14} />
                  </a>
                );
              })}
            </div>
            <div className="contact-availability">
              <span className="availability-light" />
              <div><strong>Availability</strong><span>{profile.availability}</span></div>
            </div>
          </Reveal>
          <Reveal className="contact-form-card" delay={0.1}>
            <div className="contact-form-heading">
              <span className="eyebrow">SEND A MESSAGE</span>
              <h2>Tell me a little<br />about it.</h2>
            </div>
            <ContactForm whatsappNumber={contactDetails.whatsappNumber} />
          </Reveal>
        </div>
      </section>
    </main>
  );
}
