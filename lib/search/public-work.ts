import type { Initiative } from "@/lib/domain/schemas";
import { normalizeText, type BadgeHolder } from "./badge-holders";
import { githubHandleOf } from "./connections";

export interface StandardAuthorship {
  handle: string;
  github: string;
  identityUrl: string;
  number: number;
  title: string;
  sourceUrl: string;
  checkedOn: string;
}

export interface PublicWorkMatch {
  slug: string;
  title: string;
  proposalUrl: string;
  standards: { reference: string; section: string; authorship: StandardAuthorship }[];
  pastWork?: PriorWorkEvidence[];
}

export interface PriorWorkEvidence {
  slug: string;
  work: string;
  workUrl: string;
  identityUrl: string;
  /** A short phrase present in the published proposal. */
  proposalAnchor: string;
  reason: string;
}

export type PublicWorkReview = {
  holder: string;
  checkedOn: string;
  status: "sources_checked" | "identity_unconfirmed" | "sources_unavailable";
  sources: { label: string; url: string }[];
  matches: PriorWorkEvidence[];
  /**
   * Official categories that relate to the holder's public professional profile, with a plain
   * description of that profile and its source. A browsing aid, never a match or a ranking.
   */
  topics?: { categories: string[]; basis: string; sourceUrl: string; /** Terms that appear in the public profile. */ keywords?: string[] };
};

/** "researched": at least one source beyond the badge announcement. "lookup": the announcement only. */
export function reviewDepth(review: PublicWorkReview): "researched" | "lookup" {
  return review.sources.some((source) => source.label !== "Badge membership record") ? "researched" : "lookup";
}

export function publicWorkKey(holder: BadgeHolder): string {
  return holder.xHandle || `name:${normalizeText(holder.name)}`;
}

type Proposal = Pick<Initiative, "slug" | "title" | "url" | "standards" | "summary" | "sections">;

function proposalText(initiative: Proposal) {
  return [
    { label: "title", text: initiative.title },
    { label: "summary", text: initiative.summary },
    ...initiative.sections.map((section) => ({ label: section.heading, text: section.markdown })),
  ];
}

/** Published-work records must refer to a unique roster entry and current proposal text. */
export function buildPublicWorkReviewIndex(holders: readonly BadgeHolder[], reviews: readonly PublicWorkReview[]) {
  const keys = holders.map(publicWorkKey);
  return Object.fromEntries(reviews
    .filter(({ holder }) => keys.indexOf(holder) !== -1 && keys.indexOf(holder) === keys.lastIndexOf(holder))
    .map((review) => [review.holder, review]));
}

export function mergePriorWorkMatches(
  initiatives: readonly Proposal[],
  standards: Readonly<Record<string, PublicWorkMatch[]>>,
  reviews: Readonly<Record<string, PublicWorkReview>>,
): Record<string, PublicWorkMatch[]> {
  const bySlug = new Map(initiatives.map((initiative) => [initiative.slug, initiative]));
  const merged = { ...standards };
  for (const { holder, status, matches } of Object.values(reviews)) {
    if (status !== "sources_checked") continue;
    const byInitiative = new Map((merged[holder] ?? []).map((match) => [match.slug, match]));
    for (const evidence of matches) {
      const proposal = bySlug.get(evidence.slug);
      const anchor = normalizeText(evidence.proposalAnchor);
      if (!proposal || !anchor || !proposalText(proposal).some(({ text }) =>
        ` ${normalizeText(text)} `.includes(` ${anchor} `))) continue;
      const match = byInitiative.get(evidence.slug) ?? {
        slug: evidence.slug, title: proposal.title, proposalUrl: proposal.url, standards: [],
      };
      byInitiative.set(evidence.slug, { ...match, pastWork: [...(match.pastWork ?? []), evidence] });
    }
    if (byInitiative.size) merged[holder] = [...byInitiative.values()]
      .sort((a, b) => a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug));
  }
  return merged;
}

/**
 * Exact roster identity and standards references only. Both source URLs travel with each
 * overlap. Alphabetical ordering, with no score and no inference about a person's preferences.
 */
export function buildPublicWorkMatches(
  holders: readonly BadgeHolder[],
  initiatives: readonly Proposal[],
  authorships: readonly StandardAuthorship[],
): Record<string, PublicWorkMatch[]> {
  const entries: [string, PublicWorkMatch[]][] = [];
  const handleCounts = new Map<string, number>();
  for (const holder of holders) {
    handleCounts.set(holder.xHandle, (handleCounts.get(holder.xHandle) ?? 0) + 1);
  }

  for (const holder of holders) {
    if (!holder.xHandle || handleCounts.get(holder.xHandle) !== 1) continue;
    const listedGitHub = githubHandleOf(holder.github) ?? holder.github.match(/^@?([a-z\d-]+)$/i)?.[1]?.toLowerCase();
    const standards = new Map(authorships
      .filter((work) => work.handle === holder.xHandle && (!listedGitHub || listedGitHub === work.github))
      .map((work) => [work.number, work]));
    if (standards.size === 0) continue;

    const matches = initiatives.flatMap((initiative) => {
      const found = new Map<number, PublicWorkMatch["standards"][number]>();
      const sections = proposalText(initiative);
      for (const standard of initiative.standards) {
        const number = Number(/^(?:EIP|ERC)-(\d+)$/.exec(standard)?.[1]);
        const authorship = standards.get(number);
        if (!authorship || found.has(number)) continue;
        const mention = new RegExp(`\\b(?:EIP|ERC)[\\s-]+${number}\\b`, "i");
        for (const { label, text } of sections) {
          const reference = mention.exec(text)?.[0];
          if (!reference) continue;
          found.set(number, { reference, section: label, authorship });
          break;
        }
      }
      return found.size ? [{
        slug: initiative.slug,
        title: initiative.title,
        proposalUrl: initiative.url,
        standards: [...found.values()].sort((a, b) => a.authorship.number - b.authorship.number),
      }] : [];
    });
    if (matches.length) entries.push([holder.xHandle, matches.sort((a, b) => a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug))]);
  }

  return Object.fromEntries(entries);
}
