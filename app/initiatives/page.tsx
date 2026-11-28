import type { Metadata } from "next";
import { getDataset } from "@/lib/data";
import { SiteHeader, SiteFooter } from "../components/site-layout";
import { InitiativesBrowser } from "./client";
import { formatUsd } from "@/lib/util/money";

export const metadata: Metadata = {
  title: "Browse Initiatives",
  description: "All 55 TheDAO Security Fund ballot initiatives with funding, evidence grading and lifecycle stage.",
};

export default function InitiativesPage() {
  const ds = getDataset();
  const { initiatives, claims } = ds;

  // Pre-compute claim stats per initiative for the cards
  const claimsByIni: Record<string, { total: number; verified: number }> = {};
  for (const c of claims) {
    if (!c.material) continue;
    if (!claimsByIni[c.initiativeId]) claimsByIni[c.initiativeId] = { total: 0, verified: 0 };
    claimsByIni[c.initiativeId]!.total++;
    if (c.status === "independently_verified" || c.status === "partially_supported") {
      claimsByIni[c.initiativeId]!.verified++;
    }
  }

  const totalGoal  = initiatives.reduce((s, i) => s + i.funding.goalCents, 0);
  const totalRaised = initiatives.reduce((s, i) => s + i.funding.officialRaisedCents, 0);
  const remaining  = Math.max(0, totalGoal - totalRaised);

  return (
    <>
      <SiteHeader />

      <main style={{ minHeight: "80dvh" }}>
        {/* Page header */}
        <div
          style={{
            borderBottom: "1px solid var(--border-soft)",
            background: "var(--bg-raised)",
          }}
        >
          <div className="page-wrap" style={{ paddingTop: 32, paddingBottom: 24 }}>
            <h1
              style={{
                fontSize: "1.7rem",
                fontWeight: 900,
                letterSpacing: "-0.03em",
                marginBottom: 6,
              }}
            >
              Ballot Initiatives
            </h1>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", maxWidth: 520 }}>
              {initiatives.length} initiatives in the research cohort. Each card links to a full dossier with
              evidence-graded claims, milestone analysis and proposal revision diffs.
            </p>

            {/* Summary strip */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0",
                marginTop: 20,
                border: "1px solid var(--border)",
                borderRadius: "var(--r)",
                overflow: "hidden",
                width: "fit-content",
              }}
            >
              {[
                { label: "Requested", val: formatUsd(totalGoal, { compact: true }), color: "var(--text)" },
                { label: "Raised", val: formatUsd(totalRaised, { compact: true }), color: "var(--teal)" },
                { label: "Remaining gap", val: formatUsd(remaining, { compact: true }), color: "var(--red)" },
              ].map((s, i) => (
                <div
                  key={s.label}
                  style={{
                    padding: "10px 20px",
                    borderRight: i < 2 ? "1px solid var(--border)" : undefined,
                    background: "var(--bg-panel)",
                  }}
                >
                  <div style={{ fontSize: "1.1rem", fontWeight: 800, letterSpacing: "-0.02em", color: s.color }}>
                    {s.val}
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "var(--text-faint)", marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="page-wrap" style={{ paddingTop: 24, paddingBottom: 64 }}>
          <InitiativesBrowser initiatives={initiatives} claimsByIni={claimsByIni} />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
