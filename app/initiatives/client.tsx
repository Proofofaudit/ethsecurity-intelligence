"use client";
import { useState, useMemo } from "react";
import type { Initiative, Claim } from "@/lib/domain/schemas";
import { InitiativeCard } from "../components/initiative";
import { SECURITY_PROBLEMS } from "@/lib/domain/taxonomy";
import { formatUsd } from "@/lib/util/money";

type SortKey = "default" | "funding_pct" | "remaining" | "claims";

const STAGE_OPTIONS = [
  { value: "", label: "All stages" },
  ...SECURITY_PROBLEMS.map((p) => ({ value: p.id, label: p.label })),
];

const TYPE_OPTIONS = [
  { value: "", label: "All types" },
  { value: "grant", label: "Grant" },
  { value: "rfp", label: "RFP" },
];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "default", label: "Default order" },
  { value: "funding_pct", label: "Least funded first" },
  { value: "remaining", label: "Largest gap first" },
  { value: "claims", label: "Most claims first" },
];

export function InitiativesBrowser({
  initiatives,
  claimsByIni,
}: {
  initiatives: Initiative[];
  claimsByIni: Record<string, { total: number; verified: number }>;
}) {
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState<SortKey>("default");

  const filtered = useMemo(() => {
    let list = initiatives.filter((ini) => {
      if (type && ini.type !== type) return false;
      if (stage && !ini.stages.some((s) => s.stage === stage)) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${ini.title} ${ini.shortTitle} ${ini.summary} ${ini.recipientTeam ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "funding_pct") {
      list = [...list].sort((a, b) => {
        const pa = a.funding.goalCents > 0 ? a.funding.officialRaisedCents / a.funding.goalCents : 1;
        const pb = b.funding.goalCents > 0 ? b.funding.officialRaisedCents / b.funding.goalCents : 1;
        return pa - pb;
      });
    } else if (sort === "remaining") {
      list = [...list].sort(
        (a, b) =>
          Math.max(0, b.funding.goalCents - b.funding.officialRaisedCents) -
          Math.max(0, a.funding.goalCents - a.funding.officialRaisedCents),
      );
    } else if (sort === "claims") {
      list = [...list].sort((a, b) => (claimsByIni[b.id]?.total ?? 0) - (claimsByIni[a.id]?.total ?? 0));
    }

    return list;
  }, [initiatives, search, stage, type, sort, claimsByIni]);

  const totalFiltered = filtered.reduce((s, i) => s + i.funding.goalCents, 0);

  const selectStyle: React.CSSProperties = {
    padding: "7px 10px",
    borderRadius: "var(--r-sm)",
    border: "1px solid var(--border)",
    background: "var(--bg-raised)",
    color: "var(--text-muted)",
    fontSize: "0.8rem",
    cursor: "pointer",
    outline: "none",
  };

  return (
    <div>
      {/* Filter bar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 20,
          padding: "14px 16px",
          background: "var(--bg-raised)",
          border: "1px solid var(--border)",
          borderRadius: "var(--r)",
          alignItems: "center",
        }}
      >
        <input
          type="search"
          placeholder="Search name, team or keywords…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: "1 1 200px",
            padding: "7px 12px",
            borderRadius: "var(--r-sm)",
            border: "1px solid var(--border)",
            background: "var(--bg-hover)",
            color: "var(--text)",
            fontSize: "0.82rem",
            outline: "none",
          }}
          onFocus={(e) => (e.target.style.borderColor = "var(--amber)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
        />
        <select value={stage} onChange={(e) => setStage(e.target.value)} style={selectStyle}>
          {STAGE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} style={selectStyle}>
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} style={selectStyle}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <div style={{ marginLeft: "auto", fontSize: "0.72rem", color: "var(--text-faint)", whiteSpace: "nowrap" }}>
          {filtered.length} of {initiatives.length}
          {filtered.length !== initiatives.length && (
            <> · {formatUsd(totalFiltered, { compact: true })} requested</>
          )}
          {(search || stage || type) && (
            <button
              onClick={() => { setSearch(""); setStage(""); setType(""); }}
              style={{
                marginLeft: 8,
                background: "none",
                border: "none",
                color: "var(--amber)",
                cursor: "pointer",
                fontSize: "inherit",
                fontWeight: 600,
              }}
            >
              Clear ×
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "64px 0", color: "var(--text-faint)", fontSize: "0.9rem" }}>
          No initiatives match those filters.
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: 10,
          }}
        >
          {filtered.map((ini) => (
            <InitiativeCard
              key={ini.id}
              initiative={ini}
              claimCount={claimsByIni[ini.id]?.total}
              verifiedCount={claimsByIni[ini.id]?.verified}
            />
          ))}
        </div>
      )}
    </div>
  );
}
