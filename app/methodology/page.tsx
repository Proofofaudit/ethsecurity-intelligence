import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "../components/site-layout";
import { METHODOLOGY_VERSION } from "@/lib/metrics/registry";
import { SECURITY_PROBLEMS } from "@/lib/domain/taxonomy";
import { getDataset } from "@/lib/data";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How ETH Security Intelligence collects, grades and displays data for TheDAO Security Fund initiatives.",
};

const sections = [
  {
    id: "purpose",
    heading: "Purpose",
    body: `ETH Security Intelligence provides independent, evidence-graded research on initiatives submitted to TheDAO Security Fund. The goal is to help badge holders make informed voting decisions by surfacing primary-source data that is otherwise scattered across proposal documents, the official API, GitHub and the Ethereum blockchain.

We do not recommend votes. We surface data, label its provenance and grade claims against evidence.`,
  },
  {
    id: "data-sources",
    heading: "Data sources",
    body: `All initiative data is fetched from the official TheDAO Security Fund API (initiatives.thedao.fund/api). The ingestion pipeline records every field verbatim, stores it in a content-addressed object store and publishes a frozen snapshot for each research run.

Supplementary data:
  · GitHub REST API — repository existence, commit activity (90-day window), CI workflow presence
  · Public Ethereum JSON-RPC — transaction receipt verification for recorded donation hashes
  · Proposal text — claims are extracted from the structured markdown sections of each proposal`,
  },
  {
    id: "evidence",
    heading: "Evidence grading",
    body: `Each claim extracted from a proposal is classified into one of these statuses:

  · Independently verified — supported by evidence from a source independent of the applicant
  · Partially supported — some aspects are supported, others cannot be checked
  · Officially reported — a restatement of official TheDAO API data (e.g. funding totals)
  · Future target — describes a planned deliverable, not a current state
  · Unverifiable — cannot be checked with available evidence sources
  · Not yet verified — research not yet run
  · Contradicted — available evidence contradicts the claim
  · Not applicable — the claim type does not require independent verification

The evidence coverage ratio counts only "material, present-tense" claims (excluding future_target, officially_reported, not_applicable) in its denominator.`,
  },
  {
    id: "lifecycle",
    heading: "Security lifecycle classification",
    body: `Each initiative is mapped to one or more security lifecycle stages using rule-based text matching. This classification is deterministic and transparent — the matched terms are recorded alongside the classification and are always labelled "rule-based classification" wherever displayed.

The eleven stages follow the Ethereum security lifecycle as framed by the Ethereum Foundation's Trillion Dollar Security overview.`,
  },
  {
    id: "funding",
    heading: "Funding arithmetic",
    body: `All monetary values are stored and computed in integer US cents to avoid floating-point rounding errors.

  · Goal — the initiative's funding goal from the official API
  · Raised — pledged (outstanding) + donated (confirmed onchain), as the official site counts it
  · Remaining — max(0, goal − raised)
  · Pledged — outstanding pledge commitments not yet received onchain
  · Donated — confirmed onchain donations, including received pledges`,
  },
  {
    id: "limits",
    heading: "Known limitations",
    body: `· Research data updates on a ~72-hour cycle; official API data updates every ~6 hours.
· Claim extraction uses an automated pipeline and may miss nuance or introduce false positives.
· Lifecycle stage classification is text-matching, not human review. Single incidental matches are filtered out.
· GitHub activity metrics are descriptive only — not a proxy for code quality or security.
· Identity resolution uses a curated alias table and may be incomplete.
· All data is provided for research purposes only. Verify claims against primary sources before voting.`,
  },
];

export default function MethodologyPage() {
  const ds = getDataset();
  return (
    <>
      <SiteHeader />
      <main style={{ minHeight: "80dvh" }}>
        <div style={{ borderBottom: "1px solid var(--border-soft)", background: "var(--bg-raised)" }}>
          <div className="page-wrap-sm" style={{ paddingTop: 32, paddingBottom: 24 }}>
            <h1 style={{ fontSize: "1.7rem", fontWeight: 900, letterSpacing: "-0.03em", marginBottom: 6 }}>
              Methodology
            </h1>
            <p style={{ fontSize: "0.82rem", color: "var(--text-faint)" }}>
              Version {METHODOLOGY_VERSION} · Last updated{" "}
              {new Date(ds.meta.generatedAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </div>

        <div className="page-wrap-sm" style={{ paddingTop: 40, paddingBottom: 72 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
            {sections.map((sec) => (
              <section key={sec.id}>
                <h2
                  style={{
                    fontSize: "1rem",
                    fontWeight: 700,
                    letterSpacing: "-0.01em",
                    marginBottom: 12,
                    paddingBottom: 10,
                    borderBottom: "1px solid var(--border)",
                    color: "var(--text)",
                  }}
                >
                  {sec.heading}
                </h2>
                <div
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--text-muted)",
                    lineHeight: 1.75,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {sec.body}
                </div>

                {sec.id === "lifecycle" && (
                  <div
                    style={{
                      marginTop: 16,
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                      gap: 8,
                    }}
                  >
                    {SECURITY_PROBLEMS.map((p) => (
                      <div
                        key={p.id}
                        style={{
                          background: "var(--bg-raised)",
                          border: "1px solid var(--border)",
                          borderRadius: "var(--r-sm)",
                          padding: "10px 12px",
                        }}
                      >
                        <div style={{ fontSize: "0.82rem", fontWeight: 600, marginBottom: 3 }}>
                          {p.label}
                        </div>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-faint)", lineHeight: 1.4 }}>
                          {p.description.length > 90 ? p.description.slice(0, 90) + "…" : p.description}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
