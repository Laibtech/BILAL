import { ImageResponse } from "next/og";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";
export const alt = "Abdul Rauf Bilal — Amazon PPC, Noon Marketplace & Software QA Expert";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const { profile, seo, contactDetails } = await getPortfolioData();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #141820 0%, #1d232e 55%, #252c36 100%)",
          color: "#f4f3f0",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              color: "#cbb99a",
              fontSize: 18,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
            }}
          >
            <div
              style={{
                width: 28,
                height: 2,
                background: "#cbb99a",
              }}
            />
            <span>{seo.siteName}</span>
          </div>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(203,185,154,0.4)",
              color: "#cbb99a",
              fontSize: 16,
            }}
          >
            US · UK · UAE · KSA
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            {profile.fullName}
          </div>
          <div
            style={{
              fontSize: 30,
              color: "#cbb99a",
              fontWeight: 500,
            }}
          >
            {profile.roleTitle}
          </div>
          <div
            style={{
              fontSize: 21,
              color: "#a5aab2",
              lineHeight: 1.45,
              maxWidth: "920px",
            }}
          >
            {seo.ogDescription}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "22px",
            fontSize: 18,
            color: "#a5aab2",
          }}
        >
          <span>50% TACoS Reduction · +40% Organic Rank · Full-Cycle QA</span>
          <span style={{ color: "#f4f3f0" }}>{contactDetails.location}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
