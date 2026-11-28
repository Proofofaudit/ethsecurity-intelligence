import type { Metadata } from "next";
import { getDataset } from "@/lib/data";
import { buildRecommendationIndex } from "@/lib/intelligence/recommend";
import { SiteHeader, SiteFooter } from "../components/site-layout";
import { ForMeClient } from "./client";

export const metadata: Metadata = {
  title: "For Me — Initiative Suggestions",
  description:
    "Type your name, ENS or GitHub handle and see which of the 55 ballot initiatives are most relevant to your background. Runs entirely in your browser — nothing is sent anywhere.",
};

// ─── Founder profile (shown as the demo/example) ──────────────────────────────
const FOUNDER = {
  name: "M K Veerendra Vamshi",
  shortName: "Veerendravamshi",
  role: "Smart-contract security researcher · Founder, Proof of Audits",
  avatarUrl: "https://unavatar.io/twitter/Veerendravamshi",
  avatarFallback: "VV",
  xHandle: "Veerendravamshi",
  linkedinHandle: "Veerendravamshi",
  initiativeSlug: "proof-of-audits-proof-before-sign-for-ethereum-wallets-and-a",
  initiativeTitle: "Proof of Audits",
  bio: "I placed first in Sherlock's Allbridge Core Yield audit contest in 2025. I built Proof of Audits to solve what I kept seeing in Web3 security: teams spend heavily on audits, but users still can't verify the code they're signing against the code that was audited.",
};

export default function ForMePage() {
  const ds = getDataset();
  const index = buildRecommendationIndex(ds);

  // Build initiative document texts server-side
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

  // Find Proof of Audits in the index for the demo
  const founderEntityId =
    index.entities.find((e) =>
      e.matchTokens.some((t) => t.includes("proof of audits") || t.includes("proofofaudits")),
    )?.id ?? null;

  return (
    <>
      <SiteHeader />

      <main style={{ minHeight: "80dvh" }}>
        {/* ── Page header ── */}
        <div
          style={{
            borderBottom: "1px solid var(--border-soft)",
            background:
              "radial-gradient(ellipse 60% 60% at 50% 0%, rgba(245,158,11,0.05) 0%, transparent 70%)",
          }}
        >
          <div
            className="page-wrap"
            style={{
              paddingTop: 48,
              paddingBottom: 40,
              display: "grid",
              gridTemplateColumns: "1fr auto",
              gap: 40,
              alignItems: "start",
            }}
          >
            {/* Left — headline */}
            <div>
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
                  fontSize: "clamp(1.6rem, 4vw, 2.4rem)",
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
                  maxWidth: 500,
                  marginBottom: 8,
                }}
              >
                Type your name, ENS address, GitHub handle or organisation. We&apos;ll match you
                against{" "}
                <strong style={{ color: "var(--text)" }}>{index.entities.length} public listings</strong>{" "}
                and rank all 55 initiatives by relevance to your background — with a plain-English
                reason for each.
              </p>

              <p
                style={{
                  fontSize: "0.78rem",
                  color: "var(--text-faint)",
                  lineHeight: 1.6,
                  maxWidth: 480,
                }}
              >
                Research tool, not a voting guide. Direct conflicts of interest are flagged clearly.
                Nothing you type is sent anywhere.
              </p>
            </div>

            {/* Right — Founder card (example) */}
            <div style={{ flexShrink: 0, maxWidth: 280 }}>
              <div
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--text-faint)",
                  marginBottom: 8,
                }}
              >
                Built by
              </div>
              <div
                style={{
                  background: "var(--bg-panel)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--r)",
                  padding: "16px",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Amber top line */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: "linear-gradient(90deg, var(--amber-dim), var(--amber))",
                  }}
                />

                {/* Avatar + name */}
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      overflow: "hidden",
                      border: "2px solid var(--amber-border)",
                      flexShrink: 0,
                      background: "var(--amber-bg)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1rem",
                      fontWeight: 800,
                      color: "var(--amber)",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={FOUNDER.avatarUrl}
                      alt={FOUNDER.shortName}
                      width={44}
                      height={44}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: "0.9rem",
                        letterSpacing: "-0.01em",
                        lineHeight: 1.2,
                      }}
                    >
                      {FOUNDER.shortName}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: 1 }}>
                      {FOUNDER.role}
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <p
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    lineHeight: 1.55,
                    marginBottom: 10,
                  }}
                >
                  {FOUNDER.bio.length > 160 ? FOUNDER.bio.slice(0, 160) + "…" : FOUNDER.bio}
                </p>

                {/* Links */}
                <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                  <a
                    href={`https://x.com/${FOUNDER.xHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: "0.68rem",
                      fontWeight: 600,
                      color: "var(--text-muted)",
                      padding: "3px 8px",
                      borderRadius: 20,
                      border: "1px solid var(--border)",
                      background: "var(--bg-raised)",
                      textDecoration: "none",
                    }}
                  >
                    𝕏 @{FOUNDER.xHandle}
                  </a>
                  <a
                    href={`https://linkedin.com/in/${FOUNDER.linkedinHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: "0.68rem",
                      fontWeight: 600,
                      color: "var(--text-muted)",
                      padding: "3px 8px",
                      borderRadius: 20,
                      border: "1px solid var(--border)",
                      background: "var(--bg-raised)",
                      textDecoration: "none",
                    }}
                  >
                    in LinkedIn
                  </a>
                </div>

                {/* Initiative link */}
                <a
                  href={`/initiative/${FOUNDER.initiativeSlug}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "8px 10px",
                    background: "var(--amber-bg)",
                    border: "1px solid var(--amber-border)",
                    borderRadius: "var(--r-sm)",
                    textDecoration: "none",
                    gap: 6,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "0.65rem",
                        fontWeight: 700,
                        letterSpacing: "0.07em",
                        textTransform: "uppercase",
                        color: "var(--amber-dim)",
                        marginBottom: 1,
                      }}
                    >
                      Our initiative
                    </div>
                    <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--amber)" }}>
                      {FOUNDER.initiativeTitle}
                    </div>
                  </div>
                  <span style={{ color: "var(--amber)", fontSize: "0.8rem" }}>→</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main content ── */}
        <div className="page-wrap" style={{ paddingTop: 32, paddingBottom: 72 }}>
          <div style={{ maxWidth: 760 }}>
            <ForMeClient
              entities={index.entities}
              initiatives={index.initiatives}
              iniDocTexts={iniDocTexts}
              founderEntityId={founderEntityId}
              founderName={FOUNDER.shortName}
            />
          </div>
        </div>
      </main>

      <SiteFooter />

      <style>{`
        @media (max-width: 800px) {
          .for-me-header { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}
