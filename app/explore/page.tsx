import type { Metadata } from "next";
import { getDataset } from "@/lib/data";
import { SiteHeader, SiteFooter } from "../components/site-layout";
import { SECURITY_PROBLEMS } from "@/lib/domain/taxonomy";
import { formatUsd } from "@/lib/util/money";

export const metadata: Metadata = {
  title: "Explore — Coverage & Relationships",
  description: "Cohort coverage heatmap across 11 security lifecycle stages, plus overlap and complement relationship map between initiatives.",
};

export default function ExplorePage() {
  const ds = getDataset();
  const { initiatives, relationships } = ds;

  // ── Coverage heatmap data ──────────────────────────────────────────────────
  // For each stage: count initiatives, sum goal, sum raised
  const stageData = SECURITY_PROBLEMS.map((p) => {
    const inis = initiatives.filter((i) => i.stages.some((s) => s.stage === p.id));
    const goal   = inis.reduce((s, i) => s + i.funding.goalCents, 0);
    const raised = inis.reduce((s, i) => s + i.funding.officialRaisedCents, 0);
    return {
      id: p.id,
      label: p.label,
      description: p.description,
      count: inis.length,
      goal,
      raised,
      fundedPct: goal > 0 ? raised / goal : 0,
    };
  });

  const maxCount = Math.max(...stageData.map((s) => s.count));

  // ── Overlap / complement lists ─────────────────────────────────────────────
  const slugById: Record<string, string>  = {};
  const titleById: Record<string, string> = {};
  for (const i of initiatives) { slugById[i.id] = i.slug; titleById[i.id] = i.shortTitle; }

  const overlaps = relationships
    .filter((r) => r.type === "potentially_overlaps")
    .map((r) => ({
      aSlug: slugById[r.from.id] ?? "",
      aTitle: titleById[r.from.id] ?? r.from.id,
      bSlug: slugById[r.to.id] ?? "",
      bTitle: titleById[r.to.id] ?? r.to.id,
      reason: r.reason ?? "",
      confidence: r.confidence ?? "low",
    }))
    .filter((r) => r.aSlug && r.bSlug);

  const complements = relationships
    .filter((r) => r.type === "potentially_complements")
    .map((r) => ({
      aSlug: slugById[r.from.id] ?? "",
      aTitle: titleById[r.from.id] ?? r.from.id,
      bSlug: slugById[r.to.id] ?? "",
      bTitle: titleById[r.to.id] ?? r.to.id,
      reason: r.reason ?? "",
    }))
    .filter((r) => r.aSlug && r.bSlug);

  return (
    <>
      <SiteHeader />

      <main style={{ minHeight: "80dvh" }}>
        {/* Page header */}
        <div style={{ borderBottom: "1px solid var(--border-soft)", background: "var(--bg-raised)" }}>
          <div className="page-wrap" style={{ paddingTop: 32, paddingBottom: 24 }}>
            <h1 style={{ fontSize: "1.7rem", fontWeight: 900, letterSpacing: "-0.03em", marginBottom: 6 }}>
              Explore
            </h1>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", maxWidth: 560 }}>
              Security lifecycle coverage heatmap, initiative overlap analysis and complement pairs — features not
              available on TheDAO&apos;s own site.
            </p>
          </div>
        </div>

        <div className="page-wrap" style={{ paddingTop: 40, paddingBottom: 72 }}>

          {/* ── HEATMAP ─────────────────────────────────────────────────────── */}
          <section style={{ marginBottom: 56 }}>
            <div style={{ marginBottom: 20 }}>
              <div
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--teal)",
                  marginBottom: 8,
                }}
              >
                Exclusive
              </div>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6 }}>
                Security Lifecycle Coverage Heatmap
              </h2>
              <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", maxWidth: 540 }}>
                How many initiatives address each of the 11 Ethereum security lifecycle stages, how much is requested
                and how funded each stage is. Colour intensity = initiative count relative to the most-covered stage.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                gap: 8,
              }}
            >
              {stageData.map((s) => {
                const intensity = maxCount > 0 ? s.count / maxCount : 0;
                const isGap = s.count === 0;
                const isOverfunded = s.count > 0 && s.count >= maxCount * 0.8;

                return (
                  <div
                    key={s.id}
                    style={{
                      background: isGap
                        ? "rgba(248,113,113,0.05)"
                        : `rgba(45,212,191,${0.04 + intensity * 0.12})`,
                      border: `1px solid ${
                        isGap
                          ? "rgba(248,113,113,0.2)"
                          : isOverfunded
                          ? "var(--teal-border)"
                          : "var(--border)"
                      }`,
                      borderRadius: "var(--r)",
                      padding: "14px 16px",
                    }}
                  >
                    {/* Stage header */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                      <div style={{ fontWeight: 700, fontSize: "0.85rem", lineHeight: 1.2, flex: 1, marginRight: 8 }}>
                        {s.label}
                      </div>
                      <div
                        style={{
                          fontSize: "1.3rem",
                          fontWeight: 900,
                          letterSpacing: "-0.03em",
                          lineHeight: 1,
                          color: isGap ? "var(--red)" : isOverfunded ? "var(--teal)" : "var(--text)",
                          flexShrink: 0,
                        }}
                      >
                        {s.count}
                      </div>
                    </div>

                    {/* Bar */}
                    {s.count > 0 && (
                      <div style={{ marginBottom: 8 }}>
                        <div
                          style={{
                            height: 3,
                            background: "var(--border)",
                            borderRadius: 2,
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              height: "100%",
                              width: `${(intensity * 100).toFixed(0)}%`,
                              background: isOverfunded ? "var(--teal)" : "rgba(45,212,191,0.5)",
                              borderRadius: 2,
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Numbers */}
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.68rem" }}>
                      {s.goal > 0 ? (
                        <>
                          <span style={{ color: "var(--text-faint)" }}>
                            {formatUsd(s.raised, { compact: true })} /{" "}
                            {formatUsd(s.goal, { compact: true })}
                          </span>
                          <span
                            style={{
                              color:
                                s.fundedPct >= 1
                                  ? "var(--green)"
                                  : s.fundedPct >= 0.5
                                  ? "var(--teal)"
                                  : "var(--text-faint)",
                              fontWeight: 600,
                            }}
                          >
                            {(s.fundedPct * 100).toFixed(0)}%
                          </span>
                        </>
                      ) : (
                        <span style={{ color: isGap ? "var(--red)" : "var(--text-faint)" }}>
                          {isGap ? "⚠ No initiatives" : "No goal set"}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <div
                      style={{
                        marginTop: 8,
                        fontSize: "0.68rem",
                        color: "var(--text-faint)",
                        lineHeight: 1.5,
                      }}
                    >
                      {s.description.length > 80 ? s.description.slice(0, 80) + "…" : s.description}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ── OVERLAPS ─────────────────────────────────────────────────────── */}
          <section style={{ marginBottom: 56 }}>
            <div style={{ marginBottom: 20 }}>
              <div
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--amber)",
                  marginBottom: 8,
                }}
              >
                Exclusive · {overlaps.length} pairs
              </div>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6 }}>
                Potential Overlaps
              </h2>
              <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", maxWidth: 500 }}>
                Initiative pairs with similar scope based on shared terms. These aren&apos;t necessarily duplicates —
                both may be funded, but badge holders should understand the overlap.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {overlaps.map((r, i) => (
                <div
                  key={i}
                  style={{
                    background: "var(--bg-panel)",
                    border: "1px solid var(--amber-border)",
                    borderRadius: "var(--r)",
                    padding: "14px 16px",
                    display: "grid",
                    gridTemplateColumns: "1fr 24px 1fr",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <a
                    href={`/initiative/${r.aSlug}`}
                    style={{ fontWeight: 600, fontSize: "0.85rem", color: "var(--text)", lineHeight: 1.3 }}
                  >
                    {r.aTitle}
                  </a>
                  <div
                    style={{
                      textAlign: "center",
                      fontSize: "0.9rem",
                      color: "var(--amber)",
                      fontWeight: 700,
                    }}
                  >
                    ↔
                  </div>
                  <a
                    href={`/initiative/${r.bSlug}`}
                    style={{ fontWeight: 600, fontSize: "0.85rem", color: "var(--text)", lineHeight: 1.3 }}
                  >
                    {r.bTitle}
                  </a>
                  {r.reason && (
                    <div
                      style={{
                        gridColumn: "1 / -1",
                        fontSize: "0.72rem",
                        color: "var(--text-faint)",
                        paddingTop: 8,
                        borderTop: "1px solid var(--border-soft)",
                      }}
                    >
                      {r.reason.length > 120 ? r.reason.slice(0, 120) + "…" : r.reason}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* ── COMPLEMENTS ──────────────────────────────────────────────────── */}
          <section>
            <div style={{ marginBottom: 20 }}>
              <div
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--green)",
                  marginBottom: 8,
                }}
              >
                Exclusive · {complements.length} pairs
              </div>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6 }}>
                Complementary Pairs
              </h2>
              <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", maxWidth: 500 }}>
                Initiatives that reinforce each other — where funding one increases the value of another.
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
                gap: 8,
              }}
            >
              {complements.map((r, i) => (
                <div
                  key={i}
                  style={{
                    background: "var(--bg-panel)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--r)",
                    padding: "14px 16px",
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                  }}
                >
                  <a
                    href={`/initiative/${r.aSlug}`}
                    style={{
                      fontWeight: 600,
                      fontSize: "0.82rem",
                      color: "var(--teal)",
                      lineHeight: 1.3,
                      flex: 1,
                    }}
                  >
                    {r.aTitle}
                  </a>
                  <span style={{ fontSize: "0.75rem", color: "var(--green)", fontWeight: 700, flexShrink: 0 }}>
                    →
                  </span>
                  <a
                    href={`/initiative/${r.bSlug}`}
                    style={{
                      fontWeight: 600,
                      fontSize: "0.82rem",
                      color: "var(--teal)",
                      lineHeight: 1.3,
                      flex: 1,
                    }}
                  >
                    {r.bTitle}
                  </a>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
