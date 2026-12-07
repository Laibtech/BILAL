"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { skillGroups as defaultSkillGroups } from "@/data/portfolio";
import type { SkillGroups } from "@/lib/portfolio-types";
import { getContextualWhatsAppUrl } from "@/lib/whatsapp";
import { BrandLogo } from "@/components/ui/brand-logos";
import { Reveal } from "@/components/ui/reveal";

type SkillTab = keyof SkillGroups;

const tabOrder: SkillTab[] = ["ecommerce", "qa"];

export function SkillsTabs({
  groups,
  whatsappNumber,
}: {
  groups?: SkillGroups;
  whatsappNumber?: string;
}) {
  const skillGroups = groups ?? {
    ecommerce: {
      label: defaultSkillGroups.ecommerce.label,
      tools: [...defaultSkillGroups.ecommerce.tools],
      skills: [...defaultSkillGroups.ecommerce.skills],
    },
    qa: {
      label: defaultSkillGroups.qa.label,
      tools: [...defaultSkillGroups.qa.tools],
      skills: [...defaultSkillGroups.qa.skills],
    },
  };
  const [active, setActive] = useState<SkillTab>("ecommerce");
  const reduceMotion = useReducedMotion();
  const group = skillGroups[active];

  return (
    <>
      <section className="skills-content section-light" id="tools">
        <div className="container">
          <div className="skills-tabs" role="tablist" aria-label="Skill categories">
            {tabOrder.map((key) => (
              <button
                type="button"
                role="tab"
                id={`skills-tab-${key}`}
                aria-controls="skills-panel"
                aria-selected={active === key}
                className={active === key ? "skills-tab skills-tab-active" : "skills-tab"}
                key={key}
                onClick={() => setActive(key)}
              >
                {skillGroups[key].label}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              className="skills-panel"
              id="skills-panel"
              role="tabpanel"
              aria-labelledby={`skills-tab-${active}`}
              key={active}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: reduceMotion ? 0.1 : 0.22 }}
            >
              <div className="skills-panel-intro">
                <div><span className="eyebrow">{group.label}</span><h2>{active === "ecommerce" ? "Marketplace toolkit" : "Quality & technical toolkit"}</h2></div>
              </div>
              <div className="skills-columns">
                <div className="skills-list">
                  <h3>Tools & platforms</h3>
                  <div className="tool-chip-grid">
                    {group.tools.map((tool, index) => (
                      <Reveal className="tool-chip" delay={index * 0.035} key={tool}>
                        <BrandLogo name={tool} size={18} />
                        <span>{tool}</span>
                      </Reveal>
                    ))}
                  </div>
                </div>
                <div className="skills-list skills-core">
                  <h3>Core skills</h3>
                  <ul>
                    {group.skills.map((skill) => <li key={skill}>{skill}</li>)}
                  </ul>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="skills-disclaimer">
            <span>TOOLS & DISCIPLINES</span>
            <p>Capabilities and platforms listed as provided; tools are applied according to each project’s needs.</p>
            <a
              href={getContextualWhatsAppUrl(active === "qa" ? "qa" : "amazon", undefined, whatsappNumber)}
              target="_blank"
              rel="noreferrer"
            >
              Discuss a project <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
