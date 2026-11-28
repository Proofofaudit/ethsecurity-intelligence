/**
 * Recommendation engine for badge holders.
 *
 * Runs entirely at build/request time on the server; the resulting typed index
 * is passed as props to the client component.  Zero external calls, no embeddings.
 *
 * Scoring: BM25 search of initiative text using the matched entity's description,
 * org name, website domain and org category keywords as the query.
 * Each scored result carries a plain-English reason so the UI can explain it.
 */
import { buildBm25, searchBm25 } from "@/lib/intelligence/similarity";
import { tokenize } from "@/lib/util/text";
import type { Dataset, Initiative, Organization, Person, LifecycleStage } from "@/lib/domain/schemas";
import { STAGE_LABEL } from "@/lib/domain/taxonomy";
import { identityDomain } from "@/lib/domain/identity";
import { formatUsd } from "@/lib/util/money";

const stageLabel = (s: string): string => STAGE_LABEL[s as LifecycleStage] ?? s;

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SearchableEntity {
  id: string;
  kind: "org" | "person";
  /** Display name shown to the user */
  displayName: string;
  /** All strings we match against typed query (lowercased) */
  matchTokens: string[];
  /** Initiative IDs this entity proposes/receives */
  proposerIds: string[];
  /** Initiative IDs this entity has pledged to */
  backerIds: string[];
  /** Text used to generate initiative recommendations */
  profileText: string;
  /** Short description shown in search results */
  description: string | null;
  /** Security domain keywords inferred from description */
  domainKeywords: string[];
}

export interface InitiativeIndex {
  id: string;
  slug: string;
  shortTitle: string;
  title: string;
  summary: string;
  goalCents: number;
  raisedCents: number;
  stages: string[];
  primaryStage: string | null;
  onBallot: boolean;
  recipientOrg: string | null;
}

export interface RecommendationResult {
  initiativeId: string;
  score: number;
  reasons: string[];
  conflictOfInterest: boolean;
  conflictType: "proposer" | "backer" | null;
}

export interface RecommendationIndex {
  entities: SearchableEntity[];
  initiatives: InitiativeIndex[];
}

// ─── Domain keyword extraction ────────────────────────────────────────────────

const DOMAIN_SIGNALS: { keywords: string[]; label: string; weight: number }[] = [
  { keywords: ["audit", "audits", "auditing", "auditor", "review", "security review"], label: "audit", weight: 1.5 },
  { keywords: ["fuzzing", "fuzz", "fuzzer", "symbolic", "formal verification", "property testing"], label: "testing & verification", weight: 1.5 },
  { keywords: ["wallet", "wallets", "signing", "hardware wallet", "clear signing", "blind signing", "key management"], label: "wallets & signing", weight: 1.5 },
  { keywords: ["monitoring", "monitor", "alert", "alerts", "dashboard", "incident", "response", "forensics"], label: "monitoring & IR", weight: 1.3 },
  { keywords: ["phishing", "scam", "drainer", "poisoning", "threat intelligence", "malicious", "dprk"], label: "threat detection", weight: 1.4 },
  { keywords: ["bug bounty", "bounty", "disclosure", "whitehat", "safe harbor"], label: "bug bounties & disclosure", weight: 1.3 },
  { keywords: ["smart contract", "solidity", "evm", "bytecode", "compiler", "language", "tooling"], label: "smart contract tooling", weight: 1.3 },
  { keywords: ["infrastructure", "node", "nodes", "rpc", "opsec", "operational security", "devops"], label: "infrastructure & opsec", weight: 1.2 },
  { keywords: ["recovery", "rescue", "revoke", "approvals", "freeze", "emergency"], label: "recovery", weight: 1.2 },
  { keywords: ["l2", "rollup", "bridge", "execution client", "consensus client", "client"], label: "protocol & L2", weight: 1.2 },
  { keywords: ["ai", "llm", "agent", "machine learning", "model"], label: "AI security", weight: 1.1 },
  { keywords: ["defi", "protocol", "liquidity", "lending", "swap", "amm"], label: "DeFi", weight: 1.0 },
];

function extractDomainKeywords(text: string): string[] {
  const lower = text.toLowerCase();
  const hits: string[] = [];
  for (const { keywords, label } of DOMAIN_SIGNALS) {
    if (keywords.some((k) => lower.includes(k))) hits.push(label);
  }
  return hits;
}

// ─── Build searchable entity list ─────────────────────────────────────────────

function orgMatchTokens(org: Organization): string[] {
  const tokens: string[] = [];
  // All known names
  for (const n of org.names) tokens.push(n.toLowerCase());
  // Website domain variations
  if (org.website) {
    const d = identityDomain(org.website);
    if (d) tokens.push(d.toLowerCase());
    // Also try just the registrable domain without subdomain
    try {
      const host = new URL(org.website).hostname.replace(/^www\./, "");
      tokens.push(host.toLowerCase());
    } catch {}
  }
  // GitHub handle
  if (org.github) {
    tokens.push(org.github.toLowerCase());
    tokens.push(`github.com/${org.github}`.toLowerCase());
  }
  return [...new Set(tokens)];
}

function personMatchTokens(person: Person): string[] {
  const tokens = [person.name.toLowerCase()];
  for (const url of person.publicProfiles ?? []) {
    // Extract handle from x.com/handle, github.com/handle
    const m = /(?:x\.com|twitter\.com|github\.com)\/([^/?#]+)/i.exec(url);
    if (m?.[1]) {
      tokens.push(m[1].toLowerCase());
      tokens.push(`@${m[1].toLowerCase()}`);
      // Also match without @
    }
    // ENS names
    const ens = /([a-z0-9-]+\.eth)/i.exec(url);
    if (ens?.[1]) tokens.push(ens[1].toLowerCase());
  }
  return [...new Set(tokens)];
}

function orgProfileText(org: Organization, ds: Dataset): string {
  const parts: string[] = [org.name];
  if (org.description) parts.push(org.description);
  if (org.website) parts.push(org.website);
  // Add title+summary from initiatives they propose
  for (const id of org.initiativeIds.slice(0, 3)) {
    const ini = ds.initiatives.find((i) => i.id === id);
    if (ini) parts.push(`${ini.title}. ${ini.summary}`);
  }
  return parts.join(" ");
}

function personProfileText(person: Person, ds: Dataset): string {
  const parts: string[] = [person.name];
  // Find their org
  const org = ds.organizations.find((o) => o.id === person.organizationId);
  if (org?.description) parts.push(org.description);
  if (org?.name) parts.push(org.name);
  // Initiative summaries they're on
  for (const id of (person.initiativeIds ?? []).slice(0, 3)) {
    const ini = ds.initiatives.find((i) => i.id === id);
    if (ini) parts.push(ini.summary);
  }
  return parts.join(" ");
}

// ─── Build the full recommendation index ─────────────────────────────────────

export function buildRecommendationIndex(ds: Dataset): RecommendationIndex {
  const entities: SearchableEntity[] = [];

  // Organisations
  for (const org of ds.organizations) {
    if (org.anonymous) continue;
    const profileText = orgProfileText(org, ds);
    entities.push({
      id: org.id,
      kind: "org",
      displayName: org.name,
      matchTokens: orgMatchTokens(org),
      proposerIds: org.initiativeIds,
      backerIds: org.backedInitiativeIds,
      profileText,
      description: org.description,
      domainKeywords: extractDomainKeywords(profileText),
    });
  }

  // People
  for (const person of ds.people) {
    const profileText = personProfileText(person, ds);
    entities.push({
      id: person.id,
      kind: "person",
      displayName: person.name,
      matchTokens: personMatchTokens(person),
      proposerIds: person.initiativeIds ?? [],
      backerIds: [],
      profileText,
      description: null,
      domainKeywords: extractDomainKeywords(profileText),
    });
  }

  const initiatives: InitiativeIndex[] = ds.initiatives.map((i) => {
    const org = ds.organizations.find((o) => o.id === i.organizationId);
    return {
      id: i.id,
      slug: i.slug,
      shortTitle: i.shortTitle,
      title: i.title,
      summary: i.summary,
      goalCents: i.funding.goalCents,
      raisedCents: i.funding.officialRaisedCents,
      stages: i.stages.map((s) => s.stage),
      primaryStage: i.stages[0]?.stage ?? null,
      onBallot: i.onBallot,
      recipientOrg: org?.name ?? null,
    };
  });

  return { entities, initiatives };
}

// ─── Score initiatives for a matched entity ───────────────────────────────────

export function recommendForEntity(
  entity: SearchableEntity,
  index: RecommendationIndex,
  ds: Dataset,
): RecommendationResult[] {
  const iniDocs = ds.initiatives.map((i) => ({
    id: i.id,
    text: [
      i.title,
      i.summary,
      ...i.sections.filter((s) => ["why", "in_scope", "requirements"].includes(s.key)).map((s) => s.markdown),
      ...i.stages.map((s) => stageLabel(s.stage)),
    ].join(" "),
  }));

  const bm25 = buildBm25(iniDocs);
  const searchResults = searchBm25(bm25, entity.profileText, 55);
  const scoreById = new Map(searchResults.map((r) => [r.id, r.score]));
  const matchedById = new Map(searchResults.map((r) => [r.id, r.matched]));

  const proposerSet = new Set(entity.proposerIds);
  const backerSet = new Set(entity.backerIds);

  return index.initiatives
    .map((ini) => {
      const bm25Score = scoreById.get(ini.id) ?? 0;
      const matched = matchedById.get(ini.id) ?? [];

      const isProposer = proposerSet.has(ini.id);
      const isBacker = backerSet.has(ini.id);
      const conflictOfInterest = isProposer || isBacker;

      const reasons: string[] = [];

      // Direct connection
      if (isProposer) {
        reasons.push(`${entity.displayName} is the proposing team for this initiative`);
      } else if (isBacker) {
        reasons.push(`${entity.displayName} has pledged to this initiative`);
      } else {
        // Stage match
        const domainMatches = entity.domainKeywords.filter((kw) => {
          const stageLabelStr = ini.stages.map((s) => stageLabel(s)).join(" ").toLowerCase();
          const iniText = `${ini.title} ${ini.summary}`.toLowerCase();
          return kw.split(" ").some((w) => stageLabelStr.includes(w) || iniText.includes(w));
        });

        if (domainMatches.length > 0) {
          reasons.push(
            `Matches your area: ${domainMatches.slice(0, 2).join(", ")}`,
          );
        }

        // Top BM25 matched terms
        const meaningfulTerms = matched
          .filter((t) => t.length > 4)
          .slice(0, 3);
        if (meaningfulTerms.length > 0) {
          reasons.push(`Shared terms: ${meaningfulTerms.join(", ")}`);
        }

        // Stage label
        if (ini.primaryStage) {
          reasons.push(`Addresses: ${stageLabel(ini.primaryStage)}`);
        }
      }

      return {
        initiativeId: ini.id,
        score: conflictOfInterest ? -1 : bm25Score,
        reasons,
        conflictOfInterest,
        conflictType: (isProposer ? "proposer" : isBacker ? "backer" : null) as "proposer" | "backer" | null,
      };
    })
    .sort((a, b) => {
      // Conflicts first (separately rendered), then by score descending
      if (a.conflictOfInterest && !b.conflictOfInterest) return -1;
      if (!a.conflictOfInterest && b.conflictOfInterest) return 1;
      return b.score - a.score;
    });
}
