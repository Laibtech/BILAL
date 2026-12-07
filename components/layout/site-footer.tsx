import Link from "next/link";
import { ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";
import { contactDetails as defaultContactDetails, navigation } from "@/data/portfolio";
import type { ContactDetails } from "@/lib/portfolio-types";
import { getContextualWhatsAppUrl } from "@/lib/whatsapp";

export function SiteFooter({
  contactDetails,
  footerCopyright,
}: {
  contactDetails?: ContactDetails;
  footerCopyright?: string;
}) {
  const details = contactDetails ?? defaultContactDetails;
  const whatsappNumber = contactDetails?.whatsappNumber;
  return (
    <footer className="site-footer">
      <div className="container footer-compact">
        <div className="footer-left">
          <span>
            © {new Date().getFullYear()} {footerCopyright || "Abdul Rauf Bilal. All rights reserved."}
          </span>
          <nav className="footer-inline-links" aria-label="Footer navigation">
            {navigation.slice(1).map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="footer-right">
          <span>Let&apos;s Connect</span>
          <div className="footer-social-icons">
            <a
              className="footer-icon-btn"
              href={getContextualWhatsAppUrl("general", undefined, whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat on WhatsApp"
              title="WhatsApp"
            >
              <MessageCircle size={15} />
            </a>
            <a
              className="footer-icon-btn"
              href={`mailto:${details.email}`}
              aria-label={`Email ${details.email}`}
              title={details.email}
            >
              <Mail size={15} />
            </a>
            <a
              className="footer-icon-btn"
              href={`tel:${details.phoneHref}`}
              aria-label={`Call ${details.phone}`}
              title={details.phone}
            >
              <Phone size={15} />
            </a>
            <a
              className="footer-icon-btn"
              href={details.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              title="LinkedIn"
            >
              <ExternalLink size={15} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
