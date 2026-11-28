import { formatUsd, formatPct } from "@/lib/util/money";
import type { Initiative } from "@/lib/domain/schemas";
import { STAGE_LABEL } from "@/lib/domain/taxonomy";

// ─── Funding bar ─────────────────────────────────────────────────────────────
export function FundingBar({ funding }: { funding: Initiative["funding"] }) {
  const pct = funding.goalCents > 0 ? Math.min(1, funding.officialRaisedCents / funding.goalCents) : null;
  const isFull = pct !== null && pct >= 1;
  return (
    <div>
      {pct !== null ? (
        <>
          <div className="progress-track" style={{ marginBottom: 5 }}>
            <div
              className={`progress-fill${isFull ? " full" : ""}`}
              style={{ width: `${(pct * 100).toFixed(1)}%` }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem" }}>
            <span style={{ color: "var(--text-faint)" }}>
              {formatUsd(funding.officialRaisedCents, { compact: true })}{" "}
              <span style={{ color: "var(--text-faint)" }}>of {formatUsd(funding.goalCents, { compact: true })}</span>
            </span>
            <span style={{ fontWeight: 700, color: isFull ? "var(--green)" : "var(--teal)" }}>
              {formatPct(pct, 0)}
            </span>
          </div>
        </>
      ) : (
        <span style={{ fontSize: "0.72rem", color: "var(--text-faint)" }}>Goal not set</span>
      )}
    </div>
  );
}

// ─── Stage pills ─────────────────────────────────────────────────────────────
export function StagePills({ stages, limit = 3 }: { stages: Initiative["stages"]; limit?: number }) {
  if (!stages.length) return null;
  const show = stages.slice(0, limit);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
      {show.map((s, i) => (
        <span key={s.stage} className={`stage-pill${i === 0 ? " primary" : ""}`}>
          {STAGE_LABEL[s.stage] ?? s.stage}
        </span>
      ))}
      {stages.length > limit && (
        <span className="stage-pill" style={{ color: "var(--text-faint)", borderColor: "transparent" }}>
          +{stages.length - limit}
        </span>
      )}
    </div>
  );
}

// ─── Status dot ──────────────────────────────────────────────────────────────
export function StatusDot({ status }: { status: string }) {
  const map: Record<string, { color: string; label: string }> = {
    approved: { color: "var(--green)", label: "Approved" },
    pending: { color: "var(--amber)", label: "Pending" },
    rejected: { color: "var(--red)", label: "Rejected" },
  };
  const s = map[status.toLowerCase()] ?? { color: "var(--text-faint)", label: status };
  return (
    <span
      style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: "0.72rem", color: "var(--text-muted)" }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: s.color,
          boxShadow: `0 0 4px ${s.color}`,
          flexShrink: 0,
        }}
      />
      {s.label}
    </span>
  );
}

// ─── Stat block ──────────────────────────────────────────────────────────────
export function StatBlock({
  stats,
}: {
  stats: { label: string; value: string; note?: string; color?: string }[];
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${stats.length}, 1fr)`,
        border: "1px solid var(--border)",
        borderRadius: "var(--r)",
        overflow: "hidden",
      }}
    >
      {stats.map((s, i) => (
        <div
          key={s.label}
          style={{
            padding: "14px 16px",
            borderRight: i < stats.length - 1 ? "1px solid var(--border)" : undefined,
            background: "var(--bg-raised)",
          }}
        >
          <div
            className="stat-val"
            style={{ color: s.color ?? "var(--text)" }}
          >
            {s.value}
          </div>
          <div className="stat-label">{s.label}</div>
          {s.note && <div className="stat-note">{s.note}</div>}
        </div>
      ))}
    </div>
  );
}

// ─── Initiative card ─────────────────────────────────────────────────────────
export function InitiativeCard({
  initiative,
  claimCount,
  verifiedCount,
}: {
  initiative: Initiative;
  claimCount?: number;
  verifiedCount?: number;
}) {
  const { slug, shortTitle, title, summary, stages, funding, approvalStatus, onBallot, type } = initiative;
  const evidencePct = claimCount && claimCount > 0 ? (verifiedCount ?? 0) / claimCount : null;

  return (
    <a
      href={`/initiative/${slug}`}
      className="card card-hover"
      style={{ display: "block", padding: "18px", textDecoration: "none" }}
    >
      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.95rem", lineHeight: 1.3, letterSpacing: "-0.01em" }}>
            {shortTitle}
          </div>
          {shortTitle !== title && (
            <div style={{ fontSize: "0.72rem", color: "var(--text-faint)", marginTop: 1, lineHeight: 1.3 }}>
              {title.length > 60 ? title.slice(0, 60) + "…" : title}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 4, flexShrink: 0, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {onBallot && <span className="badge badge-teal">Ballot</span>}
          <StatusDot status={approvalStatus} />
        </div>
      </div>

      {/* Summary */}
      <p
        style={{
          fontSize: "0.8rem",
          color: "var(--text-muted)",
          lineHeight: 1.55,
          marginBottom: 12,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {summary}
      </p>

      {/* Funding */}
      <div style={{ marginBottom: 12 }}>
        <FundingBar funding={funding} />
      </div>

      {/* Footer row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <StagePills stages={stages} limit={2} />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {evidencePct !== null && (
            <span style={{ fontSize: "0.68rem", color: "var(--text-faint)" }}>
              {formatPct(evidencePct, 0)} evidence
            </span>
          )}
          <span style={{ fontSize: "0.68rem", color: "var(--text-faint)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            {type}
          </span>
        </div>
      </div>
    </a>
  );
}
