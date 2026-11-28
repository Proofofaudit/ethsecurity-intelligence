"use client";
import { useState } from "react";
import type { Initiative, Claim, Milestone, Pledge, Revision, ChangeRecord } from "@/lib/domain/schemas";
import type { Repository } from "@/lib/domain/schemas";
import { FundingBar, StagePills, StatBlock } from "../../components/initiative";
import { CommunityAsk } from "../../components/community-ask";
import { formatUsd, formatPct } from "@/lib/util/money";
import { STAGE_LABEL } from "@/lib/domain/taxonomy";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const CLAIM_STATUS: Record<string, { label: string; color: string; dot: string }> = {
  independently_verified: { label: "Verified",        color: "var(--green)",        dot: "#34d399" },
  partially_supported:    { label: "Partial",          color: "var(--teal)",         dot: "#2dd4bf" },
  applicant_reported:     { label: "Applicant",        color: "var(--text-muted)",   dot: "#8b929c" },
  not_independently_verified: { label: "Unverified",   color: "var(--text-faint)",   dot: "#4e545c" },
  unverifiable:           { label: "Unverifiable",     color: "var(--text-faint)",   dot: "#4e545c" },
  future_target:          { label: "Future target",    color: "var(--amber)",        dot: "#f59e0b" },
  officially_reported:    { label: "Official record",  color: "var(--text-muted)",   dot: "#8b929c" },
  not_applicable:         { label: "N/A",              color: "var(--text-faint)",   dot: "#4e545c" },
  contradicted:           { label: "Contradicted",     color: "var(--red)",          dot: "#f87171" },
};

function statusOf(s: string) {
  return CLAIM_STATUS[s] ?? { label: s, color: "var(--text-faint)", dot: "#4e545c" };
}

// ─── Tab nav ──────────────────────────────────────────────────────────────────

type Tab = "overview" | "evidence" | "milestones" | "revisions" | "related";

function TabNav({
  active,
  set,
  tabs,
}: {
  active: Tab;
  set: (t: Tab) => void;
  tabs: { id: Tab; label: string; count?: number }[];
}) {
  return (
    <div className="tab-nav">
      {tabs.map((t) => (
        <button
          key={t.id}
          className={`tab-btn${active === t.id ? " active" : ""}`}
          onClick={() => set(t.id)}
        >
          {t.label}
          {t.count !== undefined && (
            <span
              style={{
                marginLeft: 5,
                fontSize: "0.68rem",
                padding: "1px 5px",
                borderRadius: 10,
                background: active === t.id ? "var(--amber-bg)" : "var(--bg-hover)",
                color: active === t.id ? "var(--amber)" : "var(--text-faint)",
                border: `1px solid ${active === t.id ? "var(--amber-border)" : "var(--border)"}`,
              }}
            >
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

// ─── Claim row ────────────────────────────────────────────────────────────────

function ClaimRow({ claim }: { claim: Claim }) {
  const st = statusOf(claim.status);
  return (
    <div
      style={{
        padding: "10px 16px",
        borderBottom: "1px solid var(--border-soft)",
        display: "grid",
        gridTemplateColumns: "88px 1fr",
        gap: 12,
        alignItems: "baseline",
      }}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          fontSize: "0.68rem",
          fontWeight: 600,
          color: st.color,
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: st.dot,
            flexShrink: 0,
            boxShadow: `0 0 4px ${st.dot}`,
          }}
        />
        {st.label}
      </span>
      <div>
        <span style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
          {claim.assertion.length > 280 ? claim.assertion.slice(0, 280) + "…" : claim.assertion}
        </span>
        {claim.sourceUrls && claim.sourceUrls.length > 0 && (
          <div style={{ marginTop: 3, display: "flex", gap: 6, flexWrap: "wrap" }}>
            {claim.sourceUrls.slice(0, 2).map((url) => {
              const host = (() => { try { return new URL(url).hostname.replace("www.", ""); } catch { return url.slice(0, 30); } })();
              return (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: "0.68rem", color: "var(--teal)", textDecoration: "none" }}
                >
                  ↗ {host}
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Milestone row ────────────────────────────────────────────────────────────

function MilestoneCard({ m, goal }: { m: Milestone; goal: number }) {
  const pct = goal > 0 ? m.amountCents / goal : null;
  return (
    <div
      style={{
        background: "var(--bg-raised)",
        border: "1px solid var(--border)",
        borderRadius: "var(--r)",
        padding: "16px",
        borderLeft: `3px solid ${m.done ? "var(--green)" : m.adoption ? "var(--amber)" : "var(--border)"}`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 10 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span
            style={{
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: m.done ? "var(--green)" : "var(--bg-hover)",
              border: `1px solid ${m.done ? "var(--green)" : "var(--border)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.65rem",
              color: m.done ? "#000" : "var(--text-faint)",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {m.done ? "✓" : m.index + 1}
          </span>
          <span style={{ fontWeight: 700, fontSize: "0.9rem", letterSpacing: "-0.01em" }}>{m.name}</span>
          {m.adoption && (
            <span className="badge badge-amber" style={{ fontSize: "0.65rem" }}>Adoption</span>
          )}
          {m.done && (
            <span className="badge badge-green" style={{ fontSize: "0.65rem" }}>Done</span>
          )}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontWeight: 800, fontSize: "0.95rem", letterSpacing: "-0.02em" }}>
            {formatUsd(m.amountCents, { compact: true })}
          </div>
          {pct !== null && (
            <div style={{ fontSize: "0.68rem", color: "var(--text-faint)" }}>
              {formatPct(pct, 0)} of goal
            </div>
          )}
        </div>
      </div>

      {m.criteria.length > 0 && (
        <ul style={{ paddingLeft: 20, marginBottom: 8 }}>
          {m.criteria.map((c, i) => (
            <li key={i} style={{ fontSize: "0.78rem", color: "var(--text-muted)", lineHeight: 1.55, marginBottom: 2 }}>
              {c}
            </li>
          ))}
        </ul>
      )}

      {m.questions.length > 0 && (
        <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 4 }}>
          {m.questions.map((q) => (
            <div key={q.code} style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
              <span style={{ color: "var(--amber)", flexShrink: 0, fontSize: "0.75rem", marginTop: 1 }}>⚠</span>
              <span style={{ fontSize: "0.75rem", color: "var(--amber)" }}>{q.question}</span>
            </div>
          ))}
        </div>
      )}

      {m.targetMonth && (
        <div style={{ marginTop: 6, fontSize: "0.68rem", color: "var(--text-faint)" }}>
          Target: {m.targetMonth}
        </div>
      )}
    </div>
  );
}

// ─── Revision diff row ────────────────────────────────────────────────────────

function RevisionRow({ change }: { change: ChangeRecord }) {
  return (
    <div
      style={{
        padding: "12px 16px",
        borderBottom: "1px solid var(--border-soft)",
        display: "flex",
        gap: 14,
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          flexShrink: 0,
          width: 32,
          height: 32,
          borderRadius: "50%",
          border: "1px solid var(--border)",
          background: "var(--bg-raised)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.72rem",
          fontWeight: 700,
          color: "var(--amber)",
        }}
      >
        {typeof change.after === "object" && change.after !== null && "n" in change.after
          ? String((change.after as { n: unknown }).n)
          : "—"}
      </div>
      <div style={{ flexGrow: 1 }}>
        <div style={{ fontSize: "0.85rem", color: "var(--text)", lineHeight: 1.4, fontWeight: 500 }}>
          {change.summary}
        </div>
        <div style={{ fontSize: "0.68rem", color: "var(--text-faint)", marginTop: 3 }}>
          {new Date(change.detectedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Main dossier client ──────────────────────────────────────────────────────

export function DossierClient({
  ini,
  milestones,
  pledges,
  claims,
  changes,
  repos,
  relationships,
  slugById,
}: {
  ini: Initiative;
  milestones: Milestone[];
  pledges: Pledge[];
  claims: Claim[];
  changes: ChangeRecord[];
  repos: Repository[];
  relationships: { type: string; otherSlug: string; otherTitle: string; reason: string }[];
  slugById: Record<string, string>;
}) {
  const [tab, setTab] = useState<Tab>("overview");

  const verifiable = claims.filter(
    (c) => c.material && !["future_target", "officially_reported", "not_applicable"].includes(c.status),
  );
  const supported = verifiable.filter(
    (c) => c.status === "independently_verified" || c.status === "partially_supported",
  );
  const evidencePct = verifiable.length ? supported.length / verifiable.length : null;
  const doneMilestones = milestones.filter((m) => m.done).length;
  const openQuestions = milestones.reduce((s, m) => s + m.questions.length, 0);
  const adoptionBudget = milestones.filter((m) => m.adoption).reduce((s, m) => s + m.amountCents, 0);
  const remaining = Math.max(0, ini.funding.goalCents - ini.funding.officialRaisedCents);

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "overview",   label: "Overview" },
    { id: "evidence",   label: "Evidence Trail",    count: claims.length },
    { id: "milestones", label: "Milestone X-Ray",   count: milestones.length },
    { id: "revisions",  label: "Revision Diff",     count: changes.length },
    { id: "related",    label: "Related",           count: relationships.length },
  ];

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ marginBottom: 28 }}>
        {/* Status row */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 10 }}>
          {ini.onBallot && <span className="badge badge-teal">On ballot</span>}
          {ini.approvalStatus && (
            <span
              className={`badge ${ini.approvalStatus === "approved" ? "badge-green" : "badge-muted"}`}
            >
              {ini.approvalStatus}
            </span>
          )}
          {ini.revision !== null && (
            <span className="badge badge-muted">Rev {ini.revision}</span>
          )}
          <a
            href={ini.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{ marginLeft: "auto", fontSize: "0.78rem", color: "var(--teal)", fontWeight: 600 }}
          >
            Official page ↗
          </a>
        </div>

        <h1
          style={{
            fontSize: "clamp(1.3rem, 3.5vw, 2rem)",
            fontWeight: 900,
            letterSpacing: "-0.03em",
            lineHeight: 1.2,
            marginBottom: 8,
          }}
        >
          {ini.title}
        </h1>

        {ini.recipientTeam && (
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            by{" "}
            {ini.recipientUrl ? (
              <a
                href={ini.recipientUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--teal)", fontWeight: 600 }}
              >
                {ini.recipientTeam} ↗
              </a>
            ) : (
              <strong style={{ color: "var(--text)" }}>{ini.recipientTeam}</strong>
            )}
          </div>
        )}
      </div>

      {/* ── Summary ── */}
      {ini.summary && (
        <div
          style={{
            background: "var(--bg-raised)",
            border: "1px solid var(--border)",
            borderRadius: "var(--r)",
            padding: "14px 18px",
            marginBottom: 20,
            fontSize: "0.875rem",
            lineHeight: 1.65,
            color: "var(--text-muted)",
          }}
        >
          {ini.summary}
        </div>
      )}

      {/* ── Stages ── */}
      {ini.stages.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--text-faint)",
              marginBottom: 6,
            }}
          >
            Security lifecycle stage <span style={{ fontWeight: 400 }}>(rule-based)</span>
          </div>
          <StagePills stages={ini.stages} limit={5} />
        </div>
      )}

      {/* ── KPI bar ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          border: "1px solid var(--border)",
          borderRadius: "var(--r)",
          overflow: "hidden",
          marginBottom: 24,
        }}
      >
        {[
          {
            val: formatUsd(ini.funding.goalCents, { compact: true }),
            label: "Goal",
            color: "var(--text)",
          },
          {
            val: formatUsd(ini.funding.officialRaisedCents, { compact: true }),
            label: "Raised",
            color: "var(--teal)",
          },
          {
            val: formatUsd(remaining, { compact: true }),
            label: "Still needed",
            color: remaining > 0 ? "var(--red)" : "var(--green)",
          },
          {
            val: evidencePct !== null ? formatPct(evidencePct, 0) : "—",
            label: "Evidence coverage",
            color: evidencePct !== null && evidencePct > 0.5 ? "var(--green)" : "var(--text-muted)",
          },
          {
            val: `${doneMilestones}/${milestones.length}`,
            label: "Milestones done",
            color: doneMilestones === milestones.length && milestones.length > 0 ? "var(--green)" : "var(--text)",
          },
        ].map((s, i) => (
          <div
            key={s.label}
            style={{
              padding: "14px 16px",
              borderRight: i < 4 ? "1px solid var(--border)" : undefined,
              background: "var(--bg-panel)",
            }}
          >
            <div style={{ fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1, color: s.color }}>
              {s.val}
            </div>
            <div style={{ fontSize: "0.68rem", color: "var(--text-faint)", marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Funding bar ── */}
      <div
        style={{
          background: "var(--bg-raised)",
          border: "1px solid var(--border)",
          borderRadius: "var(--r)",
          padding: "14px 18px",
          marginBottom: 24,
        }}
      >
        <FundingBar funding={ini.funding} />
        {pledges.length > 0 && (
          <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: "6px 16px" }}>
            {pledges.map((p) => (
              <div key={p.id} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: p.status === "received" ? "var(--green)" : "var(--amber)",
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  {p.company} — {formatUsd(p.amountCents, { compact: true })}{" "}
                  <span
                    style={{
                      fontSize: "0.65rem",
                      color: p.status === "received" ? "var(--green)" : "var(--amber)",
                    }}
                  >
                    ({p.status})
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Tabs ── */}
      <div style={{ marginBottom: 0 }}>
        <TabNav active={tab} set={setTab} tabs={tabs} />
      </div>

      {/* ── Tab content ── */}
      <div style={{ paddingTop: 20 }}>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
            {/* Sections */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {ini.sections.map((sec) => (
                <div key={sec.key}>
                  <div
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "var(--text-faint)",
                      marginBottom: 8,
                    }}
                  >
                    {sec.heading}
                  </div>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-muted)",
                      lineHeight: 1.7,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {sec.markdown.length > 1000
                      ? sec.markdown.slice(0, 1000) + "\n\n[…see full text on official page]"
                      : sec.markdown}
                  </div>
                </div>
              ))}
            </div>

            {/* Sidebar */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Quick facts */}
              <div
                style={{
                  background: "var(--bg-raised)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--r)",
                  padding: "14px",
                }}
              >
                <div
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--text-faint)",
                    marginBottom: 12,
                  }}
                >
                  Quick Facts
                </div>
                <dl style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { label: "Type", value: ini.type },
                    { label: "Duration", value: ini.durationMonths ? `${ini.durationMonths} mo` : "—" },
                    { label: "Categories", value: ini.categories.map((c) => c.label).join(", ") || "—" },
                    { label: "Standards", value: ini.standards.length ? ini.standards.join(", ") : "—" },
                    { label: "Repositories", value: `${repos.length}` },
                    { label: "Pledges", value: `${pledges.length}` },
                    { label: "Open reviewer Qs", value: `${openQuestions}` },
                  ].map(({ label, value }) => (
                    <div
                      key={label}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "110px 1fr",
                        gap: 8,
                        alignItems: "baseline",
                        paddingBottom: 7,
                        borderBottom: "1px solid var(--border-soft)",
                      }}
                    >
                      <dt style={{ fontSize: "0.72rem", color: "var(--text-faint)" }}>{label}</dt>
                      <dd style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--text)" }}>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Safe */}
              {ini.safeAddress && (
                <div
                  style={{
                    background: "var(--bg-raised)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--r)",
                    padding: "12px 14px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.65rem",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--text-faint)",
                      marginBottom: 7,
                    }}
                  >
                    Safe Address
                  </div>
                  <a
                    href={`https://app.safe.global/home?safe=eth:${ini.safeAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontFamily: "monospace",
                      fontSize: "0.72rem",
                      color: "var(--teal)",
                      wordBreak: "break-all",
                      display: "block",
                    }}
                  >
                    {ini.safeAddress}
                  </a>
                </div>
              )}

              {/* Repos */}
              {repos.length > 0 && (
                <div
                  style={{
                    background: "var(--bg-raised)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--r)",
                    padding: "12px 14px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.65rem",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--text-faint)",
                      marginBottom: 10,
                    }}
                  >
                    Repositories
                  </div>
                  {repos.map((r) => (
                    <div key={r.id} style={{ marginBottom: 8 }}>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: "0.78rem",
                          color: "var(--teal)",
                          fontWeight: 600,
                          wordBreak: "break-word",
                          display: "block",
                        }}
                      >
                        {r.fullName}
                      </a>
                      <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
                        {r.exists && (
                          <span style={{ fontSize: "0.65rem", color: "var(--green)" }}>✓ Public</span>
                        )}
                        {r.commitsLast90d !== null && r.commitsLast90d !== undefined && (
                          <span
                            style={{
                              fontSize: "0.65rem",
                              color: r.commitsLast90d > 0 ? "var(--green)" : "var(--text-faint)",
                            }}
                          >
                            {r.commitsLast90d} commits (90d)
                          </span>
                        )}
                        {r.hasCiWorkflows && (
                          <span style={{ fontSize: "0.65rem", color: "var(--teal)" }}>CI</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* EVIDENCE TRAIL */}
        {tab === "evidence" && (
          <div>
            {/* Legend */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "6px 16px",
                marginBottom: 16,
                padding: "10px 16px",
                background: "var(--bg-raised)",
                border: "1px solid var(--border)",
                borderRadius: "var(--r-sm)",
              }}
            >
              {Object.entries(CLAIM_STATUS).map(([k, v]) => {
                const count = claims.filter((c) => c.status === k).length;
                if (!count) return null;
                return (
                  <span key={k} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.72rem" }}>
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: v.dot,
                        boxShadow: `0 0 4px ${v.dot}`,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ color: v.color }}>{v.label}</span>
                    <span style={{ color: "var(--text-faint)" }}>{count}</span>
                  </span>
                );
              })}
            </div>

            <div
              style={{
                border: "1px solid var(--border)",
                borderRadius: "var(--r)",
                overflow: "hidden",
              }}
            >
              {claims.map((c) => (
                <ClaimRow key={c.id} claim={c} />
              ))}
            </div>

            {evidencePct !== null && (
              <div
                style={{
                  marginTop: 14,
                  fontSize: "0.78rem",
                  color: "var(--text-muted)",
                  padding: "10px 14px",
                  background: "var(--bg-raised)",
                  borderRadius: "var(--r-sm)",
                  border: "1px solid var(--border)",
                }}
              >
                Evidence coverage: <strong style={{ color: "var(--teal)" }}>{formatPct(evidencePct, 1)}</strong> of{" "}
                {verifiable.length} verifiable claims ({supported.length} supported, future targets excluded from denominator)
              </div>
            )}
          </div>
        )}

        {/* MILESTONES */}
        {tab === "milestones" && (
          <div>
            {adoptionBudget > 0 && (
              <div
                style={{
                  padding: "10px 16px",
                  background: "var(--amber-bg)",
                  border: "1px solid var(--amber-border)",
                  borderRadius: "var(--r-sm)",
                  marginBottom: 16,
                  fontSize: "0.8rem",
                  color: "var(--amber)",
                }}
              >
                <strong>{formatUsd(adoptionBudget, { compact: true })}</strong> in adoption-dependent milestones — paid
                only on verified third-party uptake, not on delivery alone.
              </div>
            )}
            {openQuestions > 0 && (
              <div
                style={{
                  padding: "10px 16px",
                  background: "rgba(245,158,11,0.05)",
                  border: "1px solid var(--amber-border)",
                  borderRadius: "var(--r-sm)",
                  marginBottom: 16,
                  fontSize: "0.8rem",
                  color: "var(--amber)",
                }}
              >
                ⚠ {openQuestions} auto-generated reviewer question{openQuestions !== 1 ? "s" : ""} — not failures, but items worth checking.
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {milestones.map((m) => (
                <MilestoneCard key={m.id} m={m} goal={ini.funding.goalCents} />
              ))}
            </div>
          </div>
        )}

        {/* REVISION DIFF */}
        {tab === "revisions" && (
          <div>
            <div
              style={{
                padding: "10px 16px",
                background: "var(--bg-raised)",
                border: "1px solid var(--border)",
                borderRadius: "var(--r-sm)",
                marginBottom: 16,
                fontSize: "0.8rem",
                color: "var(--text-muted)",
              }}
            >
              {changes.length} recorded changes to this proposal across {ini.revision ?? "?"} revisions.
              Each entry shows what officially changed in that revision.
            </div>
            {changes.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px", color: "var(--text-faint)" }}>
                No recorded changes.
              </div>
            ) : (
              <div
                style={{
                  border: "1px solid var(--border)",
                  borderRadius: "var(--r)",
                  overflow: "hidden",
                }}
              >
                {changes.map((c) => (
                  <RevisionRow key={c.id} change={c} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* RELATED */}
        {tab === "related" && (
          <div>
            {relationships.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px", color: "var(--text-faint)" }}>
                No relationships mapped for this initiative.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {["potentially_overlaps", "potentially_complements", "addresses", "references", "develops"].map(
                  (relType) => {
                    const rels = relationships.filter((r) => r.type === relType);
                    if (!rels.length) return null;
                    const typeLabel: Record<string, string> = {
                      potentially_overlaps: "⚠ Potentially overlapping",
                      potentially_complements: "✚ Potentially complementary",
                      addresses: "◎ Addresses",
                      references: "→ References",
                      develops: "⚙ Develops",
                    };
                    return (
                      <div key={relType}>
                        <div
                          style={{
                            fontSize: "0.68rem",
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            color: relType === "potentially_overlaps" ? "var(--amber)" : "var(--text-faint)",
                            marginBottom: 8,
                            marginTop: 8,
                          }}
                        >
                          {typeLabel[relType] ?? relType} ({rels.length})
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          {rels.map((r, i) => (
                            <a
                              key={i}
                              href={`/initiative/${r.otherSlug}`}
                              style={{
                                display: "flex",
                                gap: 10,
                                alignItems: "flex-start",
                                padding: "10px 14px",
                                background: "var(--bg-raised)",
                                border: `1px solid ${relType === "potentially_overlaps" ? "var(--amber-border)" : "var(--border)"}`,
                                borderRadius: "var(--r-sm)",
                                textDecoration: "none",
                              }}
                            >
                              <div style={{ flexGrow: 1 }}>
                                <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text)" }}>
                                  {r.otherTitle}
                                </div>
                                {r.reason && (
                                  <div style={{ fontSize: "0.75rem", color: "var(--text-faint)", marginTop: 2 }}>
                                    {r.reason.length > 100 ? r.reason.slice(0, 100) + "…" : r.reason}
                                  </div>
                                )}
                              </div>
                              <span style={{ fontSize: "0.75rem", color: "var(--teal)", flexShrink: 0 }}>→</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Community ask ── */}
      <div style={{ marginTop: 48 }}>
        <CommunityAsk compact />
      </div>
    </div>
  );
}
