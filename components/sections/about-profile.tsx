import { ArrowUpRight, GraduationCap, MapPin, Sparkles } from "lucide-react";
import { educationDetails as defaultEducation } from "@/data/portfolio";
import { createDefaultCmsContent } from "@/lib/cms-defaults";
import type { CmsContent, EducationDetails } from "@/lib/portfolio-types";
import { getContextualWhatsAppUrl } from "@/lib/whatsapp";
import { Reveal } from "@/components/ui/reveal";

export function AboutProfile({
  education,
  whatsappNumber,
  aboutContent,
}: {
  education?: EducationDetails;
  whatsappNumber?: string;
  aboutContent?: CmsContent["aboutContent"];
}) {
  const edu = education ?? {
    ...defaultEducation,
    focusAreas: [...defaultEducation.focusAreas],
  };
  const about = aboutContent ?? createDefaultCmsContent().aboutContent;

  return (
    <>
      <section className="about-intro section-light">
        <div className="container about-intro-grid">
          <Reveal className="about-lead">
            <p className="eyebrow">{about.pageEyebrow}</p>
            <h2>
              {about.pageTitle}
              <br />
              <span>{about.pageTitleHighlight}</span>
            </h2>
          </Reveal>
          <Reveal className="about-bio" delay={0.12}>
            <p className="about-bio-lede">{about.bioLede}</p>
            <p>{about.bioParagraph1}</p>
            <p>{about.bioParagraph2}</p>
            <a
              className="text-link"
              href={getContextualWhatsAppUrl("general", undefined, whatsappNumber)}
              target="_blank"
              rel="noreferrer"
            >
              Get in touch <ArrowUpRight size={15} />
            </a>
          </Reveal>
        </div>
      </section>

      <section className="section-light about-details">
        <div className="container about-detail-grid">
          <Reveal className="education-card">
            <div className="detail-icon"><GraduationCap size={22} /></div>
            <p className="eyebrow">EDUCATION</p>
            <h3>{edu.degree}</h3>
            <p className="education-school">{edu.institution}</p>
            <div className="education-meta">
              <span>Graduated {edu.graduated}</span>
              <span>CGPA <strong>{edu.cgpa}</strong></span>
            </div>
          </Reveal>
          <Reveal className="markets-card" delay={0.1}>
            <div className="detail-icon"><MapPin size={20} /></div>
            <p className="eyebrow">MARKETS SERVED</p>
            <h3>Seller support across<br />four marketplaces.</h3>
            <div className="market-list">
              {about.markets.map((market, index) => (
                <span key={market}><i>0{index + 1}</i>{market}</span>
              ))}
            </div>
          </Reveal>
        </div>
        <div className="container expertise-tags-block">
          <Reveal>
            <div className="expertise-tags-head">
              <div><Sparkles size={17} /><span>PROFESSIONAL EXPERTISE</span></div>
              <span>GROWTH × QUALITY</span>
            </div>
            <div className="expertise-tags">
              {about.expertiseTags.map((item) => <span key={item}>{item}</span>)}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
