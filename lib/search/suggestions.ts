/**
 * Initiatives on the topics of a badge holder's public profile. Pure and browser-safe, the same
 * rule for every holder and every initiative, alphabetical, no score.
 *
 * Rule: take the initiatives in the record's topic categories. Keep those whose official title or
 * summary contains one of the record's profile terms (`topics.keywords`, terms that appear in the
 * holder's public profile). When no initiative contains a profile term, fall back to the
 * research-mode keywords that FOCUS_MODE_TABLE lists for those categories (shown on the
 * Methodology page). Each item quotes the official text that contains the term.
 */
import { FOCUS_MODE_TABLE, matchKeyword } from "@/lib/vote/interest";
import type { PublicWorkReview } from "./public-work";

export interface SuggestionInitiative {
  slug: string;
  title: string;
  summary: string;
  url: string;
  categories: { slug: string; label: string }[];
}

export interface TopicSuggestion {
  slug: string;
  title: string;
  url: string;
  category: string;
  /** "profile": a term from the public profile. "category": a research-mode keyword for the category. */
  basis: "profile" | "category";
  term: string;
  field: "title" | "summary";
  excerpt: string;
}

function firstHit(i: SuggestionInitiative, terms: readonly string[]) {
  for (const term of terms) {
    for (const field of ["title", "summary"] as const) {
      const hit = matchKeyword(i[field], term);
      if (hit) return { term, field, excerpt: hit.excerpt };
    }
  }
  return null;
}

export function topicSuggestions(review: PublicWorkReview | undefined, initiatives: readonly SuggestionInitiative[]): TopicSuggestion[] {
  const topics = review?.topics;
  if (!topics?.categories.length) return [];
  const inTopics = initiatives.filter((i) => i.categories.some((c) => topics.categories.includes(c.slug)));
  const pass = (basis: TopicSuggestion["basis"], termsFor: (i: SuggestionInitiative) => string[]) =>
    inTopics.flatMap((i): TopicSuggestion[] => {
      const hit = firstHit(i, termsFor(i));
      if (!hit) return [];
      const category = i.categories.find((c) => topics.categories.includes(c.slug))!.label;
      return [{ slug: i.slug, title: i.title, url: i.url, category, basis, ...hit }];
    }).sort((a, b) => a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug));
  const byProfile = pass("profile", () => topics.keywords ?? []);
  if (byProfile.length) return byProfile;
  return pass("category", (i) => [...new Set(FOCUS_MODE_TABLE
    .filter((m) => m.categories.some((c) => topics.categories.includes(c) && i.categories.some((x) => x.slug === c)))
    .flatMap((m) => m.keywords))]);
}
