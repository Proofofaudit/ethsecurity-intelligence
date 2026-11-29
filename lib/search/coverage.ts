/**
 * Directory coverage for the badge-holder search: how many listings have research beyond the
 * badge announcement, documented connections, public-work matches and profile topics. Pure, so
 * the Home page, the unit tests and the data README report the same numbers.
 */
import type { BadgeHolder } from "./badge-holders";
import { connectionsFor, DOCUMENTED_GROUPS, type SearchIndex } from "./connections";
import { topicSuggestions, type SuggestionInitiative } from "./suggestions";
import { publicWorkKey, reviewDepth, type PublicWorkMatch, type PublicWorkReview } from "./public-work";

export interface DirectoryCoverage {
  listings: number;
  /** Records that checked at least one source beyond the badge announcement. */
  researched: number;
  /** Records whose only source is the badge announcement. */
  lookupOnly: number;
  withDocumented: number;
  withPublicWork: number;
  withTopics: number;
  /** Listings with at least one named initiative: connection, public-work match or topic suggestion. */
  withSpecificInitiatives: number;
  /** Listings with a documented connection or a public-work match. */
  withAnyMatch: number;
  /** Listings with no connection, no match and no topic. */
  withNothing: number;
}

export function directoryCoverage(
  holders: readonly BadgeHolder[],
  index: SearchIndex,
  workMatches: Readonly<Record<string, PublicWorkMatch[]>>,
  reviews: Readonly<Record<string, PublicWorkReview>>,
  proposals: readonly SuggestionInitiative[] = [],
): DirectoryCoverage {
  let withSpecificInitiatives = 0, researched = 0, lookupOnly = 0, withDocumented = 0, withPublicWork = 0, withTopics = 0, withAnyMatch = 0, withNothing = 0;
  for (const holder of holders) {
    const key = publicWorkKey(holder);
    const review = Object.hasOwn(reviews, key) ? reviews[key] : undefined;
    if (review) {
      if (reviewDepth(review) === "researched") researched++;
      else lookupOnly++;
    }
    const documented = connectionsFor(holder, index).some((g) => DOCUMENTED_GROUPS.includes(g.key));
    const work = Object.hasOwn(workMatches, key) && workMatches[key]!.length > 0;
    const topics = !!review?.topics?.categories.length;
    if (documented) withDocumented++;
    if (work) withPublicWork++;
    if (topics) withTopics++;
    if (documented || work) withAnyMatch++;
    if (documented || work || topicSuggestions(review, proposals).length > 0) withSpecificInitiatives++;
    if (!documented && !work && !topics) withNothing++;
  }
  return { listings: holders.length, withSpecificInitiatives, researched, lookupOnly, withDocumented, withPublicWork, withTopics, withAnyMatch, withNothing };
}
