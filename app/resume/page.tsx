import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { getPortfolioData } from "@/lib/portfolio-store";
import { buildBreadcrumbStructuredData, buildPageMetadata } from "@/lib/seo";
import { ResumePrintButton } from "@/components/sections/resume-print-button";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolioData();
  return buildPageMetadata(portfolio, "/resume");
}

export default async function ResumePage() {
  const portfolio = await getPortfolioData();
  const {
    profile,
    achievements,
    contactDetails,
    educationDetails,
    experience,
    serviceAreas,
    skillGroups,
  } = portfolio;

  return (
    <main className="resume-page">
      <JsonLd
        data={buildBreadcrumbStructuredData(portfolio, [
          { name: "Home", path: "/" },
          { name: "Resume", path: "/resume" },
        ])}
      />
      <div className="container">
        <div className="resume-top-actions">
          <Link href="/" className="text-link">
            <ArrowLeft size={15} /> Back to portfolio
          </Link>
          <ResumePrintButton />
        </div>

        <article className="resume-sheet">
          <header style={{ marginBottom: "22px" }}>
            <p className="eyebrow">CURRICULUM VITAE</p>
            <h1 style={{ margin: "10px 0 4px", fontSize: "34px" }}>{profile.fullName}</h1>
            <p style={{ margin: 0, color: "var(--accent-light)", fontSize: "15px", fontWeight: 500 }}>
              {profile.roleTitle}
            </p>
            <p style={{ margin: "10px 0 0", color: "var(--text-secondary)", fontSize: "13px" }}>
              {contactDetails.location} · {contactDetails.email} · {contactDetails.phone} ·{" "}
              {contactDetails.linkedinLabel}
            </p>
          </header>

          <section className="resume-block">
            <h2>Experience</h2>
            <div style={{ display: "grid", gap: "16px" }}>
              {experience.map((item) => (
                <div key={item.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "15px" }}>
                      {item.role} — {item.company}
                    </strong>
                    <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>{item.dates}</span>
                  </div>
                  <p style={{ margin: "6px 0 0", color: "var(--text-secondary)", fontSize: "13.5px" }}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="resume-block">
            <h2>Education</h2>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
              <strong style={{ fontSize: "15px" }}>
                {educationDetails.degree} — {educationDetails.institution}
              </strong>
              <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
                Graduated {educationDetails.graduated} · CGPA {educationDetails.cgpa}
              </span>
            </div>
          </section>

          <section className="resume-block">
            <h2>Verified Portfolio Outcomes</h2>
            <ul style={{ margin: 0, paddingLeft: "18px", display: "grid", gap: "6px", color: "var(--text-secondary)", fontSize: "13.5px" }}>
              {achievements.map((item) => (
                <li key={item.label}>
                  <strong style={{ color: "var(--text-main)" }}>{item.display}</strong> — {item.label}
                </li>
              ))}
            </ul>
          </section>

          <section className="resume-block">
            <h2>Skills &amp; Tools</h2>
            <p style={{ margin: "0 0 8px", fontSize: "13.5px", color: "var(--text-secondary)" }}>
              <strong style={{ color: "var(--text-main)" }}>Amazon &amp; E-Commerce:</strong>{" "}
              {skillGroups.ecommerce.tools.join(", ")} · {skillGroups.ecommerce.skills.join(", ")}
            </p>
            <p style={{ margin: 0, fontSize: "13.5px", color: "var(--text-secondary)" }}>
              <strong style={{ color: "var(--text-main)" }}>QA &amp; Technical:</strong>{" "}
              {skillGroups.qa.tools.join(", ")} · {skillGroups.qa.skills.join(", ")}
            </p>
          </section>

          <section className="resume-block" style={{ paddingBottom: 0 }}>
            <h2>Service Areas</h2>
            <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.7 }}>
              {serviceAreas.map((s) => s.title).join(" · ")}
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
