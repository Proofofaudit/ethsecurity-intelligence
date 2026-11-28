"use client";
import { useState, useMemo, useCallback } from "react";
import type {
  SearchableEntity,
  InitiativeIndex,
  RecommendationResult,
} from "@/lib/intelligence/recommend";
import { buildBm25, searchBm25 } from "@/lib/intelligence/similarity";
import { formatUsd, formatPct } from "@/lib/util/money";
import { STAGE_LABEL } from "@/lib/domain/taxonomy";
import type { LifecycleStage } from "@/lib/domain/schemas";

const stageLabel = (s: string): string => STAGE_LABEL[s as LifecycleStage] ?? s;

// ─── Types ───────────────────────────────────────────────────────────────────

interface Props {
  entities: SearchableEntity[];
  initiatives: InitiativeIndex[];
  iniDocTexts: { id: string; text: string }[];
  founderEntityId: string | null;
  founderName: string;
}

// ─── Matching logic (runs in browser) ────────────────────────────────────────

function matchEntities(query: string, entities: SearchableEntity[]): SearchableEntity[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase().trim().replace(/^@/, "");
  return entities
    .filter((e) => e.matchTokens.some((t) => t.includes(q) || q.includes(t)))
    .slice(0, 8);
}

// ─── Score initiatives for a matched entity (client-side BM25) ───────────────

function scoreInitiatives(
  entity: SearchableEntity,
  initiatives: InitiativeIndex[],
  iniDocTexts: { id: string; text: string }[],
): RecommendationResult[] {
  const bm25 = buildBm25(iniDocTexts);
  const results = searchBm25(bm25, entity.profileText, 55);
  const scoreById = new Map(results.map((r) => [r.id, r.score]));
  const matchedById = new Map(results.map((r) => [r.id, r.matched]));

  const proposerSet = new Set(entity.proposerIds);
  const backerSet = new Set(entity.backerIds);

  return initiatives
    .map((ini) => {
      const bm25Score = scoreById.get(ini.id) ?? 0;
      const matched = matchedById.get(ini.id) ?? [];
      const isProposer = proposerSet.has(ini.id);
      const isBacker = backerSet.has(ini.id);
      const conflictOfInterest = isProposer || isBacker;

      const reasons: string[] = [];
      if (isProposer) {
        reasons.push(`${entity.displayName} is the proposing team for this initiative`);
      } else if (isBacker) {
        reasons.push(`${entity.displayName} has pledged to this initiative`);
      } else {
        const domainMatches = entity.domainKeywords.filter((kw) => {
          const stageText = ini.stages.map((s) => stageLabel(s)).join(" ").toLowerCase();
          const iniText = `${ini.title} ${ini.summary}`.toLowerCase();
          return kw.split(" ").some((w) => stageText.includes(w) || iniText.includes(w));
        });
        if (domainMatches.length > 0) {
          reasons.push(`Matches your area: ${domainMatches.slice(0, 2).join(", ")}`);
        }
        const meaningfulTerms = matched.filter((t) => t.length > 4).slice(0, 3);
        if (meaningfulTerms.length > 0) {
          reasons.push(`Shared terms: ${meaningfulTerms.join(", ")}`);
        }
        if (ini.primaryStage) {
          reasons.push(`Covers: ${stageLabel(ini.primaryStage)}`);
        }
      }

      return {
        initiativeId: ini.id,
        score: conflictOfInterest ? -1 : bm25Score,
        reasons,
        conflictOfInterest,
        conflictType: isProposer ? ("proposer" as const) : isBacker ? ("backer" as const) : null,
      };
    })
    .sort((a, b) => {
      if (a.conflictOfInterest && !b.conflictOfInterest) return -1;
      if (!a.conflictOfInterest && b.conflictOfInterest) return 1;
      return b.score - a.score;
    });
}

// ─── Initiative result card ───────────────────────────────────────────────────

function InitiativeResultCard({
  result,
  ini,
  rank,
}: {
  result: RecommendationResult;
  ini: InitiativeIndex;
  rank: number;
}) {
  const pct = ini.goalCents > 0 ? Math.min(1, ini.raisedCents / ini.goalCents) : null;
  const isConflict = result.conflictOfInterest;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "32px 1fr",
        gap: 14,
        padding: "16px",
        background: isConflict ? "rgba(248,113,113,0.04)" : "var(--bg-panel)",
        border: `1px solid ${isConflict ? "rgba(248,113,113,0.2)" : "var(--border)"}`,
        borderRadius: "var(--r)",
      }}
    >
      {/* Rank number */}
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: "50%",
          background: isConflict ? "rgba(248,113,113,0.1)" : "var(--bg-hover)",
          border: `1px solid ${isConflict ? "rgba(248,113,113,0.2)" : "var(--border)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.72rem",
          fontWeight: 700,
          color: isConflict ? "var(--red)" : "var(--text-faint)",
          flexShrink: 0,
          marginTop: 2,
        }}
      >
        {isConflict ? "!" : rank}
      </div>

      <div>
        {/* Conflict warning */}
        {isConflict && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: "0.68rem",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "var(--red)",
              marginBottom: 6,
              padding: "2px 8px",
              borderRadius: 20,
              background: "rgba(248,113,113,0.08)",
              border: "1px solid rgba(248,113,113,0.2)",
            }}
          >
            {result.conflictType === "proposer" ? "Direct interest — you proposed this" : "Direct interest — you pledged to this"}
          </div>
        )}

        {/* Title */}
        <a
          href={`/initiative/${ini.slug}`}
          style={{
            display: "block",
            fontWeight: 700,
            fontSize: "0.9rem",
            letterSpacing: "-0.01em",
            lineHeight: 1.3,
            color: isConflict ? "var(--red)" : "var(--text)",
            marginBottom: 5,
            textDecoration: "none",
          }}
        >
          {ini.shortTitle}
          <span
            style={{
              marginLeft: 6,
              fontSize: "0.72rem",
              fontWeight: 500,
              color: "var(--teal)",
            }}
          >
            → View dossier
          </span>
        </a>

        {/* Summary */}
        <p
          style={{
            fontSize: "0.78rem",
            color: "var(--text-muted)",
            lineHeight: 1.5,
            marginBottom: 8,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {ini.summary}
        </p>

        {/* Reasons */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 8px", marginBottom: 8 }}>
          {result.reasons.map((r, i) => (
            <span
              key={i}
              style={{
                fontSize: "0.68rem",
                color: isConflict ? "var(--red)" : "var(--teal)",
                background: isConflict ? "rgba(248,113,113,0.06)" : "var(--teal-bg)",
                border: `1px solid ${isConflict ? "rgba(248,113,113,0.15)" : "var(--teal-border)"}`,
                padding: "2px 8px",
                borderRadius: 20,
                fontWeight: 500,
              }}
            >
              {r}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {/* Funding */}
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {pct !== null && (
              <div style={{ width: 80, height: 3, background: "var(--border)", borderRadius: 2, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${(pct * 100).toFixed(0)}%`,
                    background: pct >= 1 ? "var(--green)" : "var(--teal)",
                    borderRadius: 2,
                  }}
                />
              </div>
            )}
            <span style={{ fontSize: "0.68rem", color: "var(--text-faint)" }}>
              {formatUsd(ini.raisedCents, { compact: true })} /{" "}
              {formatUsd(ini.goalCents, { compact: true })}
              {pct !== null && ` (${formatPct(pct, 0)})`}
            </span>
          </div>

          {/* Stage */}
          {ini.primaryStage && (
            <span
              style={{
                fontSize: "0.65rem",
                fontWeight: 500,
                padding: "2px 7px",
                borderRadius: 20,
                border: "1px solid var(--border)",
                color: "var(--text-faint)",
              }}
            >
              {stageLabel(ini.primaryStage)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Entity match card ────────────────────────────────────────────────────────

function EntityMatchCard({
  entity,
  onSelect,
  selected,
}: {
  entity: SearchableEntity;
  onSelect: () => void;
  selected: boolean;
}) {
  return (
    <button
      onClick={onSelect}
      style={{
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        padding: "12px 16px",
        background: selected ? "var(--amber-bg)" : "var(--bg-raised)",
        border: `1px solid ${selected ? "var(--amber-border)" : "var(--border)"}`,
        borderRadius: "var(--r)",
        cursor: "pointer",
        textAlign: "left",
        width: "100%",
        transition: "border-color 0.1s, background 0.1s",
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: "50%",
          background: entity.kind === "org" ? "var(--amber-bg)" : "var(--teal-bg)",
          border: `1px solid ${entity.kind === "org" ? "var(--amber-border)" : "var(--teal-border)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1rem",
          flexShrink: 0,
        }}
      >
        {entity.kind === "org" ? "🏢" : "👤"}
      </div>
      <div style={{ flexGrow: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: "0.88rem", color: selected ? "var(--amber)" : "var(--text)" }}>
          {entity.displayName}
        </div>
        {entity.description && (
          <div
            style={{
              fontSize: "0.72rem",
              color: "var(--text-faint)",
              lineHeight: 1.4,
              marginTop: 2,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {entity.description.length > 80 ? entity.description.slice(0, 80) + "…" : entity.description}
          </div>
        )}
        <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
          {entity.proposerIds.length > 0 && (
            <span
              style={{
                fontSize: "0.65rem",
                padding: "1px 6px",
                borderRadius: 20,
                background: "rgba(248,113,113,0.08)",
                color: "var(--red)",
                border: "1px solid rgba(248,113,113,0.2)",
              }}
            >
              Proposer ({entity.proposerIds.length})
            </span>
          )}
          {entity.backerIds.length > 0 && (
            <span
              style={{
                fontSize: "0.65rem",
                padding: "1px 6px",
                borderRadius: 20,
                background: "var(--amber-bg)",
                color: "var(--amber)",
                border: "1px solid var(--amber-border)",
              }}
            >
              Backer ({entity.backerIds.length})
            </span>
          )}
          {entity.domainKeywords.slice(0, 2).map((kw) => (
            <span
              key={kw}
              style={{
                fontSize: "0.65rem",
                padding: "1px 6px",
                borderRadius: 20,
                background: "var(--teal-bg)",
                color: "var(--teal)",
                border: "1px solid var(--teal-border)",
              }}
            >
              {kw}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ForMeClient({ entities, initiatives, iniDocTexts }: Props) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const matches = useMemo(() => matchEntities(query, entities), [query, entities]);

  const selectedEntity = useMemo(
    () => entities.find((e) => e.id === selectedId) ?? null,
    [selectedId, entities],
  );

  const results = useMemo(() => {
    if (!selectedEntity) return null;
    return scoreInitiatives(selectedEntity, initiatives, iniDocTexts);
  }, [selectedEntity, initiatives, iniDocTexts]);

  const conflicts = results?.filter((r) => r.conflictOfInterest) ?? [];
  const suggestions = results?.filter((r) => !r.conflictOfInterest) ?? [];
  const visibleSuggestions = showAll ? suggestions : suggestions.slice(0, 15);
  const hasResults = results !== null;

  const handleSelect = useCallback(
    (id: string) => {
      setSelectedId((prev) => (prev === id ? null : id));
      setShowAll(false);
    },
    [],
  );

  return (
    <div>
      {/* ── Search input ── */}
      <div
        style={{
          position: "relative",
          marginBottom: 20,
        }}
      >
        <input
          type="search"
          placeholder="Type your name, ENS (.eth), GitHub handle or organisation…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSelectedId(null); setShowAll(false); }}
          style={{
            width: "100%",
            padding: "14px 48px 14px 18px",
            borderRadius: "var(--r)",
            border: "1px solid var(--border)",
            background: "var(--bg-raised)",
            color: "var(--text)",
            fontSize: "1rem",
            outline: "none",
            letterSpacing: "-0.01em",
          }}
          onFocus={(e) => (e.target.style.borderColor = "var(--amber)")}
          onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
          autoComplete="off"
          spellCheck={false}
        />
        {/* Search icon */}
        <div
          style={{
            position: "absolute",
            right: 16,
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--text-faint)",
            pointerEvents: "none",
            fontSize: "1.1rem",
          }}
        >
          ⌕
        </div>
      </div>

      {/* ── Privacy note ── */}
      <div
        style={{
          fontSize: "0.72rem",
          color: "var(--text-faint)",
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: "var(--green)",
            boxShadow: "0 0 4px var(--green)",
            flexShrink: 0,
          }}
        />
        Matching runs in your browser across {entities.length} public listings.
        What you type is not sent anywhere or stored.
      </div>

      {/* ── Entity matches ── */}
      {query.trim().length > 0 && matches.length === 0 && !selectedEntity && (
        <div
          style={{
            padding: "32px 20px",
            textAlign: "center",
            color: "var(--text-faint)",
            fontSize: "0.875rem",
            border: "1px solid var(--border)",
            borderRadius: "var(--r)",
            background: "var(--bg-raised)",
          }}
        >
          <div style={{ fontSize: "1.5rem", marginBottom: 10 }}>🔍</div>
          <div style={{ fontWeight: 600, color: "var(--text-muted)", marginBottom: 6 }}>
            Not found in public records
          </div>
          <div style={{ maxWidth: 360, margin: "0 auto", lineHeight: 1.6 }}>
            We didn&apos;t find a match in the {entities.length} organisations and people cited in the
            initiative records. You can still{" "}
            <a href="/initiatives" style={{ color: "var(--amber)", fontWeight: 600 }}>
              browse all 55 initiatives
            </a>{" "}
            without personalisation.
          </div>
        </div>
      )}

      {matches.length > 0 && !selectedEntity && (
        <div>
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
            {matches.length} match{matches.length !== 1 ? "es" : ""} — select to see suggestions
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {matches.map((e) => (
              <EntityMatchCard
                key={e.id}
                entity={e}
                onSelect={() => handleSelect(e.id)}
                selected={false}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Results for selected entity ── */}
      {selectedEntity && results && (
        <div>
          {/* Selected entity header */}
          <div style={{ marginBottom: 24 }}>
            <EntityMatchCard
              entity={selectedEntity}
              onSelect={() => { setSelectedId(null); setShowAll(false); }}
              selected
            />
            <div
              style={{
                marginTop: 10,
                fontSize: "0.72rem",
                color: "var(--text-faint)",
                lineHeight: 1.5,
              }}
            >
              Showing suggestions based on {selectedEntity.displayName}&apos;s public profile and domain expertise.
              These are starting points for investigation — not recommendations to vote for or against any initiative.
              <button
                onClick={() => { setSelectedId(null); setShowAll(false); }}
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
                Change ×
              </button>
            </div>
          </div>

          {/* Conflict of interest */}
          {conflicts.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <div
                style={{
                  padding: "10px 14px",
                  background: "rgba(248,113,113,0.06)",
                  border: "1px solid rgba(248,113,113,0.2)",
                  borderRadius: "var(--r-sm)",
                  marginBottom: 12,
                  fontSize: "0.8rem",
                  color: "var(--red)",
                  lineHeight: 1.5,
                }}
              >
                <strong>Direct interest detected</strong> — {selectedEntity.displayName} is listed as a
                proposer or backer for {conflicts.length} initiative{conflicts.length !== 1 ? "s" : ""} below.
                Badge holders with direct financial interests are encouraged to declare them before voting.
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {conflicts.map((r) => {
                  const ini = initiatives.find((i) => i.id === r.initiativeId);
                  if (!ini) return null;
                  return (
                    <InitiativeResultCard key={r.initiativeId} result={r} ini={ini} rank={0} />
                  );
                })}
              </div>
            </div>
          )}

          {/* Suggested initiatives */}
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 14,
                gap: 10,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--teal)",
                    marginBottom: 4,
                  }}
                >
                  Suggested — based on expertise match
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-faint)" }}>
                  Ranked by relevance to {selectedEntity.displayName}&apos;s public profile.
                  Reasons shown are factual observations, not endorsements.
                </div>
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-faint)", flexShrink: 0 }}>
                {initiatives.length - conflicts.length} initiatives
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {visibleSuggestions.map((r, i) => {
                const ini = initiatives.find((iv) => iv.id === r.initiativeId);
                if (!ini) return null;
                return (
                  <InitiativeResultCard key={r.initiativeId} result={r} ini={ini} rank={i + 1} />
                );
              })}
            </div>

            {!showAll && suggestions.length > 15 && (
              <button
                onClick={() => setShowAll(true)}
                style={{
                  marginTop: 14,
                  width: "100%",
                  padding: "11px",
                  background: "var(--bg-raised)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--r)",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                }}
              >
                Show all {suggestions.length} initiatives ↓
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
