import { ArrowUpRight, ChartNoAxesCombined } from "lucide-react";
import { achievements as defaultAchievements } from "@/data/portfolio";
import type { AchievementItem } from "@/lib/portfolio-types";
import { AnimatedNumber, Reveal } from "@/components/ui/reveal";

export function AchievementsGrid({ items }: { items?: AchievementItem[] }) {
  const achievements = items ?? defaultAchievements;
  return (
    <>
      <section className="achievements-section section-light">
        <div className="container">
          <div className="achievement-grid">
            {achievements.map((item, index) => (
              <Reveal className={`achievement-card${index === 0 ? " achievement-card-featured" : ""}`} delay={(index % 3) * 0.07} key={item.label}>
                <div className="achievement-card-top">
                  <span>0{index + 1} / OUTCOME</span>
                  <ChartNoAxesCombined size={17} />
                </div>
                {item.value !== null ? (
                  <AnimatedNumber className="achievement-value" value={item.value} suffix={item.suffix} />
                ) : (
                  <span className="achievement-value achievement-value-range">{item.display}</span>
                )}
                <h2>{item.label}</h2>
                <div className="achievement-card-bottom"><span>SELECTED PORTFOLIO FIGURE</span><ArrowUpRight size={14} /></div>
              </Reveal>
            ))}
          </div>
          <Reveal className="achievement-disclaimer">
            <span className="disclaimer-mark">i</span>
            <div>
              <strong>Important note on results</strong>
              <p>
                Figures are portfolio results supplied for presentation and reflect specific
                projects and conditions. Outcomes can vary by product, market, competition
                and account context; past performance does not guarantee future results.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
