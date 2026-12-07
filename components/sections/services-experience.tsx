import { ArrowUpRight } from "lucide-react";
import { serviceAreas as defaultServiceAreas } from "@/data/portfolio";
import type { ServiceAreaItem } from "@/lib/portfolio-types";
import { getContextualWhatsAppUrl } from "@/lib/whatsapp";
import { Reveal } from "@/components/ui/reveal";
import { GrowthStrategyTimeline } from "@/components/sections/growth-strategy-timeline";

export function ServicesExperience({
  items,
  whatsappNumber,
}: {
  items?: ServiceAreaItem[];
  whatsappNumber?: string;
}) {
  const serviceAreas = items ?? defaultServiceAreas;
  return (
    <>
      <section className="services-grid-section section-light">
        <div className="container">
          <div className="service-cards-grid">
            {serviceAreas.map((service, index) => (
              <Reveal className="premium-service-card" key={`${service.number}-${service.title}`} delay={(index % 4) * 0.045}>
                <div className="premium-service-top"><span>{service.number}</span><span>{service.category}</span></div>
                <h2>{service.title}</h2>
                <p>{service.description}</p>
                <div className="premium-service-bottom">
                  <a
                    className="learn-more-btn"
                    href={getContextualWhatsAppUrl("amazon", service.title, whatsappNumber)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Inquire via WhatsApp <ArrowUpRight size={15} />
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <GrowthStrategyTimeline />
    </>
  );
}
