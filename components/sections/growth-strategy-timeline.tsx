"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronRight } from "lucide-react";

const phases = [
  {
    period: "DAYS 01—30",
    title: "Understand & prepare",
    summary: "Build a clear picture of the account, products and current priorities.",
    actions: [
      "Review account and catalogue context",
      "Align on product and marketplace goals",
      "Set an initial measurement baseline",
    ],
  },
  {
    period: "DAYS 31—60",
    title: "Optimise & learn",
    summary: "Apply focused improvements and assess how the account responds.",
    actions: [
      "Refine keyword and campaign structure",
      "Improve listing relevance and clarity",
      "Review emerging performance signals",
    ],
  },
  {
    period: "DAYS 61—90",
    title: "Refine & plan ahead",
    summary: "Consolidate learnings and agree on a practical next-quarter direction.",
    actions: [
      "Revisit priorities with current data",
      "Document what is working and what needs attention",
      "Prepare a focused follow-on plan",
    ],
  },
] as const;

export function GrowthStrategyTimeline({ embedded = false }: { embedded?: boolean }) {
  const [activePhase, setActivePhase] = useState(0);
  const reduceMotion = useReducedMotion();
  const active = phases[activePhase];

  const inner = (
    <>
      <div className="strategy-heading">
        <div>
          <p className="eyebrow">90-DAY EXECUTION FRAMEWORK</p>
          <h2 className="section-heading" style={{ marginTop: "12px" }}>
            A considered <span>90-day direction.</span>
          </h2>
        </div>
        <p>
          A flexible planning framework tailored to account context, product lifecycle, and
          target marketplace priorities.
        </p>
      </div>
      <div className="strategy-layout">
        <div className="strategy-tabs" role="tablist" aria-label="90-day strategy phases">
          {phases.map((phase, index) => (
            <button
              type="button"
              role="tab"
              aria-selected={activePhase === index}
              aria-controls="strategy-panel"
              id={`phase-tab-${index}`}
              className={activePhase === index ? "strategy-tab strategy-tab-active" : "strategy-tab"}
              onClick={() => setActivePhase(index)}
              key={phase.period}
            >
              <span>{phase.period}</span>
              <strong>{phase.title}</strong>
              <ChevronRight size={18} />
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            className="strategy-panel"
            role="tabpanel"
            id="strategy-panel"
            aria-labelledby={`phase-tab-${activePhase}`}
            key={activePhase}
            initial={reduceMotion ? false : { opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -8 }}
            transition={{ duration: reduceMotion ? 0.1 : 0.22 }}
          >
            <span className="strategy-panel-period">{active.period}</span>
            <h3>{active.title}</h3>
            <p>{active.summary}</p>
            <ul>
              {active.actions.map((action) => (
                <li key={action}>
                  <Check size={14} aria-hidden="true" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );

  if (embedded) {
    return <div id="strategy">{inner}</div>;
  }

  return (
    <section className="strategy-section" id="strategy">
      <div className="container">{inner}</div>
    </section>
  );
}
