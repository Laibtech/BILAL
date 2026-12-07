import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Check } from "lucide-react";
import { experience as defaultExperience } from "@/data/portfolio";
import type { ExperienceItem } from "@/lib/portfolio-types";
import { Reveal } from "@/components/ui/reveal";

const practiceAreas = [
  "Functional, automation, API, regression & cross-browser testing",
  "Clear bug reporting and software quality assurance",
  "Amazon PPC, keyword research & listing optimisation",
  "Product research, account health & reporting",
];

export function ExperienceTimeline({
  compact = false,
  items,
}: {
  compact?: boolean;
  items?: ExperienceItem[];
}) {
  const experience = items ?? defaultExperience;
  return (
    <>
      {!compact && (
        <section className="experience-intro">
          <div className="container">
            <Reveal className="experience-summary">
              <p className="eyebrow">PROFESSIONAL EXPERIENCE</p>
              <h2>
                Building across
                <br />
                <span>quality &amp; commerce.</span>
              </h2>
              <p>
                Experience spanning software quality assurance, Amazon PPC and e-commerce
                freelancing.
              </p>
            </Reveal>
          </div>
        </section>
      )}
      <section className={compact ? "ref-band-section" : "experience-section"} id={compact ? "experience" : undefined}>
        <div className="container">
          {compact && (
            <div className="ref-section-head-row">
              <p className="ref-kicker">PROFESSIONAL EXPERIENCE</p>
              <Link className="text-link" href="/experience">
                EXPERIENCE TIMELINE <ArrowRight size={14} />
              </Link>
            </div>
          )}

          <div className="experience-layout">
            <div className="experience-list">
              {experience.map((item, index) => (
                <Reveal className="experience-item" key={item.id} delay={index * 0.08}>
                  <div className="experience-marker">
                    <span>{item.id}</span>
                    <i />
                  </div>
                  <div className="experience-card">
                    <div className="experience-meta">
                      <span>{item.type}</span>
                      <span>{item.dates}</span>
                    </div>
                    <h3>{item.role}</h3>
                    <p className="experience-company">
                      <BriefcaseBusiness size={15} aria-hidden="true" />
                      <span>{item.company}</span>
                    </p>
                    <p className="experience-description">{item.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal className="practice-panel" delay={0.1}>
              <p className="eyebrow">PRACTICE AREAS</p>
              <h3>
                Work grounded in
                <br />
                verified skills.
              </h3>
              <ul>
                {practiceAreas.map((area) => (
                  <li key={area}>
                    <Check size={15} aria-hidden="true" />
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
              <span className="practice-footnote">
                Active across US, UK, UAE, and KSA seller accounts alongside QA engineering.
              </span>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
