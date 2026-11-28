import type { Metadata } from "next";
import { getDataset } from "@/lib/data";
import { buildRecommendationIndex } from "@/lib/intelligence/recommend";
import { SiteHeader, SiteFooter } from "../components/layout";
import { ForMeClient } from "./client";

export const metadata: Metadata = {
  title: "For Me — Initiative Suggestions",
  description:
    "Type your name, ENS or GitHub handle and see which of the 55 ballot initiatives are most relevant to your background. Runs entirely in your browser — nothing is sent anywhere.",
};

export default function ForMePage() {
  const ds = getDataset();
  const index = buildRecommendationIndex(ds);

  // Build initiative document texts server-side so the client doesn't need the full dataset
  const iniDocTexts = ds.initiatives.map((ini) => ({
    id: ini.id,
    text: [
      ini.title,
      ini.summary,
      ...ini.sections
        .filter((s) => ["why", "in_scope", "requirements", "deliverables"].includes(s.key))
        .map((s) => s.markdown),
      ...ini.stages.map((s) => s.stage),
      ...ini.categories.map((c) => c.label),
    ].join(" "),
  }));

  return (
    <>
      <SiteHeader />

      <main style={{ minHeight: "80dvh" }}>
        {/* Page header */}
        <div
          style={{
            borderBottom: "1px solid var(--border-soft)",
            background:
              "radial-gradient(ellipse 60% 60% at 50% 0%, rgba(245,158,11,0.05) 0%, transparent 70%)",
          }}
        >
          <div className="page-wrap" style={{ paddingTop: 48, paddingBottom: 40 }}>
            <div
              style={{
                fontSize: "0.68rem",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--amber)",
                marginBottom: 12,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "3px 10px",
                borderRadius: 20,
                border: "1px solid var(--amber-border)",
                background: "var(--amber-bg)",
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: "var(--amber)",
                  boxShadow: "0 0 5px var(--amber)",
                }}
              />
              Personalised · Runs in your browser
            </div>

            <h1
              style={{
                fontSize: "clamp(1.6rem, 4vw, 2.5rem)",
                fontWeight: 900,
                letterSpacing: "-0.035em",
                lineHeight: 1.15,
                marginBottom: 14,
              }}
            >
              Which initiatives
              <br />
              <span
                style={{
                  background: "linear-gradient(135deg, var(--amber) 0%, var(--teal) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                matter to your work?
              </span>
            </h1>

            <p
              style={{
                fontSize: "0.95rem",
                color: "var(--text-muted)",
                lineHeight: 1.65,
                maxWidth: 520,
                marginBottom: 8,
              }}
            >
              Type your name, ENS address, GitHub handle or organisation. We&apos;ll match you against{" "}
              <strong style={{ color: "var(--text)" }}>{index.entities.length} public listings</strong> in
              the initiative records and rank all 55 initiatives by relevance to your background —
              with a plain-English reason for each.
            </p>

            <p
              style={{
                fontSize: "0.78rem",
                color: "var(--text-faint)",
                lineHeight: 1.6,
                maxWidth: 480,
              }}
            >
              This is a research tool, not a voting guide. It helps you identify which initiatives address
              problems you know, so you can read their dossiers with the right questions in mind.
              Direct conflicts of interest (you proposed or backed an initiative) are flagged clearly.
            </p>
          </div>
        </div>

        <div className="page-wrap" style={{ paddingTop: 32, paddingBottom: 72 }}>
          <div style={{ maxWidth: 760 }}>
            <ForMeClient
              entities={index.entities}
              initiatives={index.initiatives}
              iniDocTexts={iniDocTexts}
            />
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
