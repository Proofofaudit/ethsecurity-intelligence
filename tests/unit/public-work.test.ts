import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { loadBadgeHolders } from "@/lib/search/server";
import { parseBadgeHolderCsv } from "@/lib/search/badge-holders";
import { buildPublicWorkMatches, buildPublicWorkReviewIndex, mergePriorWorkMatches, reviewDepth, type PublicWorkReview, type StandardAuthorship } from "@/lib/search/public-work";
import { buildSearchIndex } from "@/lib/search/build";
import { connectionsFor } from "@/lib/search/connections";
import { directoryCoverage } from "@/lib/search/coverage";
import { hasPrivateContact, httpUrl } from "@/lib/research-v2/schemas";
import standardAuthorship from "@/data/badge-holders/standard-authorship.json";
import reviews from "@/data/badge-holders/public-work-reviews.json";

const [holder] = parseBadgeHolderCsv("name,x_handle,github\nExample,example,https://github.com/example-author");
const work: StandardAuthorship = {
  handle: "example",
  github: "example-author",
  identityUrl: "https://github.com/example-author",
  number: 7702,
  title: "An example standard",
  sourceUrl: "https://eips.ethereum.org/EIPS/eip-7702",
  checkedOn: "2026-11-29",
};
const proposal = {
  slug: "proposal-a",
  title: "Proposal A",
  url: "https://example.invalid/proposal-a",
  summary: "The work targets EIP-7702 support.",
  standards: ["EIP-7702"],
  sections: [],
};

describe("published-work matches", () => {
  it("pairs exact authorship with an actual proposal mention and both source URLs", () => {
    const match = buildPublicWorkMatches([holder!], [proposal], [work]).example?.[0];
    expect(match).toMatchObject({
      proposalUrl: proposal.url,
      standards: [{ reference: "EIP-7702", section: "summary", authorship: { sourceUrl: work.sourceUrl } }],
    });
  });

  it("skips wrong, duplicate, or unidentified holders and missing proposal text", () => {
    expect(buildPublicWorkMatches([{ ...holder!, github: "different-owner" }], [proposal], [work])).toEqual({});
    expect(buildPublicWorkMatches([holder!, holder!], [proposal], [work])).toEqual({});
    expect(buildPublicWorkMatches([{ ...holder!, xHandle: "" }], [proposal], [work])).toEqual({});
    expect(buildPublicWorkMatches([holder!], [{ ...proposal, summary: "Only EIP-77020 is in scope." }], [work])).toEqual({});
  });

  it("keeps past work and standards together and drops evidence whose proposal text changed", () => {
    const review: PublicWorkReview = {
      holder: "example", status: "sources_checked", checkedOn: "2026-11-29", sources: [],
      matches: [{
        slug: proposal.slug, work: "Example work", workUrl: "https://example.invalid/work",
        identityUrl: "https://example.invalid/person", proposalAnchor: "EIP-7702 support", reason: "A common standard.",
      }],
    };
    const index = buildPublicWorkReviewIndex([holder!], [review]);
    const base = buildPublicWorkMatches([holder!], [proposal], [work]);
    expect(mergePriorWorkMatches([proposal], base, index).example?.[0]).toMatchObject({
      standards: [{ reference: "EIP-7702" }],
      pastWork: [review.matches[0]],
    });
    expect(mergePriorWorkMatches([{ ...proposal, summary: "Policy changed." }], {}, index)).toEqual({});
    expect(buildPublicWorkReviewIndex([holder!, holder!], [review])).toEqual({});
  });

  it("tracks all 200 public listings and anchors each work match in the 55 proposals", () => {
    const holders = loadBadgeHolders("data/badge-holders/badge-holders.csv") ?? [];
    const dataset = JSON.parse(readFileSync("data/published/dataset.json", "utf8"));
    const records = reviews as PublicWorkReview[];
    const index = buildPublicWorkReviewIndex(holders, records);
    expect(dataset.initiatives).toHaveLength(55);
    expect(holders).toHaveLength(200);
    expect(records).toHaveLength(200);
    expect(Object.keys(index)).toHaveLength(200);
    const merged = mergePriorWorkMatches(dataset.initiatives,
      buildPublicWorkMatches(holders, dataset.initiatives, standardAuthorship), index);
    for (const record of records) {
      expect(["sources_checked", "identity_unconfirmed", "sources_unavailable"]).toContain(record.status);
      expect(record.sources.length).toBeGreaterThan(0);
      if (record.matches.length) expect(record.status).toBe("sources_checked");
      expect(merged[record.holder]?.flatMap((match) => match.pastWork ?? []) ?? [])
        .toEqual(expect.arrayContaining(record.matches));
      for (const source of record.sources) expect(httpUrl.safeParse(source.url).success).toBe(true);
      for (const evidence of record.matches) {
        expect(httpUrl.safeParse(evidence.workUrl).success).toBe(true);
        expect(httpUrl.safeParse(evidence.identityUrl).success).toBe(true);
        expect(hasPrivateContact(evidence.reason) || hasPrivateContact(evidence.work)).toBe(false);
      }
    }
  });

  it("gives topics only real categories, a plain basis and a public source", () => {
    const dataset = JSON.parse(readFileSync("data/published/dataset.json", "utf8"));
    const categories = new Set(dataset.initiatives.flatMap((i: { categories: { slug: string }[] }) => i.categories.map((c) => c.slug)));
    for (const record of reviews as PublicWorkReview[]) {
      if (!record.topics) continue;
      expect(record.status, record.holder).toBe("sources_checked");
      expect(reviewDepth(record), record.holder).toBe("researched");
      expect(record.topics.categories.length).toBeGreaterThan(0);
      for (const c of record.topics.categories) expect(categories.has(c), `${record.holder} ${c}`).toBe(true);
      expect(record.topics.basis).toMatch(/^Their public profile describes .+\.$/);
      expect(hasPrivateContact(record.topics.basis)).toBe(false);
      expect(httpUrl.safeParse(record.topics.sourceUrl).success).toBe(true);
    }
  });

  it("reports the directory coverage shown on Home and in the data README", () => {
    const holders = loadBadgeHolders("data/badge-holders/badge-holders.csv") ?? [];
    const dataset = JSON.parse(readFileSync("data/published/dataset.json", "utf8"));
    const index = buildPublicWorkReviewIndex(holders, reviews as PublicWorkReview[]);
    const search = buildSearchIndex(dataset, null, undefined, holders);
    const merged = mergePriorWorkMatches(dataset.initiatives, buildPublicWorkMatches(holders, dataset.initiatives, standardAuthorship), index);
    const coverage = directoryCoverage(holders, search, merged, index);
    expect(coverage.listings).toBe(200);
    expect(coverage.researched + coverage.lookupOnly).toBe(200);
    expect(coverage).toMatchObject({ researched: 179, lookupOnly: 21, withPublicWork: 57, withTopics: 144 });
    // The re-checked listing from the request: identity from the holder's own profile, then work.
    const joe = holders.find((h) => h.xHandle === "joe_vanloon")!;
    expect(joe.organisation).toBe("Auditware");
    expect(merged.joe_vanloon?.map((m) => m.slug)).toEqual(expect.arrayContaining(["opsec-ratings-coalition-to-build-maintain-an-l2beat-for-opse", "reusable-security-workflows-for-triage-of-vulnerability-repo"]));
    expect(connectionsFor(joe, search).some((g) => g.key === "public")).toBe(true);
  });
});
