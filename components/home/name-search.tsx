"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ExternalLink } from "@/components/ui/button";
import { OfficialQuote } from "@/components/ui/official-quote";
import { publicWorkKey, type PublicWorkMatch, type PublicWorkReview } from "@/lib/search/public-work";
import { formatDate } from "@/components/ui/money";
import { InitiativeCard } from "@/components/ui/initiative-card";
import { canShowDirectly, matchHolders, MIN_QUERY_LENGTH, type BadgeHolder } from "@/lib/search/badge-holders";
import { topicSuggestions, type SuggestionInitiative, type TopicSuggestion } from "@/lib/search/suggestions";
import { connectionsFor, DOCUMENTED_GROUPS, passageUrl, type ConnectionGroup, type SearchIndex } from "@/lib/search/connections";

export const NOT_LOADED_TEXT = "Name search is not loaded yet";
export const NO_MATCH_TEXT = "No listed badge holder matches that name or handle.";

/** One official category with its initiatives, alphabetical. Built on the server. */
export interface TopicEntry {
  slug: string;
  label: string;
  initiatives: { slug: string; title: string }[];
}

/**
 * Badge-holder name search. Everything runs in this component: the holder list arrives with the
 * page, the query lives only in React state and is never put in a URL, a request, storage or a log.
 * There is deliberately no form element, so pressing Enter cannot submit the query anywhere.
 */
export function NameSearch({ holders, index, total, workMatches, workReviews, topics, proposals }: {
  holders: BadgeHolder[] | null;
  index: SearchIndex;
  total: number;
  workMatches: Readonly<Record<string, PublicWorkMatch[]>>;
  workReviews: Readonly<Record<string, PublicWorkReview>>;
  topics: TopicEntry[];
  proposals: SuggestionInitiative[];
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<{ query: string; holder: BadgeHolder } | null>(null);

  const matches = useMemo(() => (holders ? matchHolders(holders, query) : []), [holders, query]);
  const typed = query.trim().length >= MIN_QUERY_LENGTH;
  const chosen = picked && picked.query === query ? picked.holder : canShowDirectly(matches) ? matches[0]!.holder : null;
  const groups = useMemo(() => (chosen ? connectionsFor(chosen, index) : []), [chosen, index]);
  const chosenKey = chosen && publicWorkKey(chosen);
  const relatedWork = chosenKey && Object.hasOwn(workMatches, chosenKey) ? workMatches[chosenKey]! : [];
  const review = chosenKey && Object.hasOwn(workReviews, chosenKey) ? workReviews[chosenKey] : undefined;
  const documented = groups.filter((g) => DOCUMENTED_GROUPS.includes(g.key));
  const sameCategory = groups.find((g) => g.key === "area");
  const workSlugs = new Set(relatedWork.map((m) => m.slug));
  const suggestions = useMemo(() => topicSuggestions(review, proposals).filter((s) => !workSlugs.has(s.slug)), [review, proposals, relatedWork]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div data-name-search className="space-y-5">
      <div role="search" className="max-w-[640px]">
        <label htmlFor={id} className="mb-1.5 block text-base font-semibold">
          Name or X handle
        </label>
        <input
          id={id}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={!holders}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={80}
          placeholder="For example, a name or @handle"
          aria-describedby={`${id}-help`}
          data-name-search-input
          className="h-11 w-full min-w-0 rounded-sm border border-rule-2 bg-paper px-3 text-base text-ink focus:border-accent disabled:cursor-not-allowed disabled:border-rule-2 disabled:text-ink-3"
        />
        <p id={`${id}-help`} className="mt-1.5 text-sm text-ink-3">
          {holders ? <>Searches the <span className="num">{holders.length}</span> holders TheDAO named in public posts.</> : "Searches a public list of badge holders."}{" "}
          Matching runs in your browser. What you type is not sent anywhere or stored.
        </p>
      </div>

      {!holders && (
        <p role="status" className="max-w-[640px] border-l-2 border-rule-2 pl-3 text-sm text-ink-2" data-name-search-state="not-loaded">
          {NOT_LOADED_TEXT}. Browse all {total} initiatives instead:{" "}
          <Link href="/initiatives" className="link">Initiatives</Link>.
        </p>
      )}

      <div aria-live="polite" data-name-search-results>
        {holders && typed && matches.length === 0 && (
          <div role="status" data-name-search-state="no-match" className="space-y-4">
            <p className="max-w-[640px] rounded-sm border border-rule-2 bg-paper-2 px-4 py-3 text-sm text-ink">{NO_MATCH_TEXT} Check the spelling, or browse by topic.</p>
            <BrowseByTopic topics={topics} total={total} />
          </div>
        )}

        {holders && typed && matches.length > 0 && !chosen && (
          <div data-name-search-state="disambiguate" className="max-w-[640px]">
            <p className="mb-1 text-sm text-ink-2">{matches.length === 1 ? "One possible match. Choose it to continue:" : `${matches.length} possible matches. Choose one:`}</p>
            <ul className="divide-y divide-rule border-y border-rule">
              {matches.slice(0, 12).map((m) => (
                <li key={`${m.holder.name}|${m.holder.xHandle}|${m.holder.organisation}`}>
                  <button type="button" onClick={() => setPicked({ query, holder: m.holder })} className="flex min-h-11 w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-2 py-2 text-left text-sm hover:bg-paper-2 focus-visible:bg-paper-2" data-holder-option>
                    <span className="font-medium">{m.holder.name}</span>
                    <span className="text-xs text-ink-3">
                      {m.holder.organisation || "No organization listed"}
                      {m.holder.xHandle && <> · @{m.holder.xHandle}</>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {matches.length > 12 && <p className="mt-1 text-xs text-ink-3">Showing the first 12. Type more of the name to narrow the list.</p>}
          </div>
        )}

        {holders && typed && chosen && (
          <div data-name-search-state="results" className="space-y-6">
            <HolderHeader holder={chosen} review={review} />

            <ResultSection
              id={`${id}-doc`}
              title="Documented connections"
              count={documented.reduce((n, g) => n + g.cards.length, 0)}
              intro="Records that name this holder, the organization they list, or their public accounts."
              testId="documented"
            >
              {documented.length === 0 ? (
                <p className="text-sm text-ink-2" data-name-search-state="no-link">No initiative record names {chosen.name}, a listed organization or a listed account.</p>
              ) : (
                <div className="space-y-5">
                  {documented.map((g) => <ConnectionCards key={g.key} group={g} idBase={id} />)}
                </div>
              )}
              {sameCategory && (
                <details className="mt-4 border-t border-rule pt-3" data-result-group="area">
                  <summary className="cursor-pointer text-sm font-medium">{sameCategory.label} <span className="num font-normal text-ink-3">{sameCategory.cards.length}</span></summary>
                  <p className="mt-1 text-xs text-ink-3">A shared official category only. These initiatives do not name the holder.</p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {sameCategory.cards.map((c) => (
                      <li key={c.card.id}><Link href={`/initiatives/${c.card.slug}`} prefetch={false} className="link">{c.card.displayTitle}</Link> <span className="text-ink-3">{c.why}</span></li>
                    ))}
                  </ul>
                </details>
              )}
            </ResultSection>

            <ResultSection
              id={`${id}-work`}
              title="Related initiatives based on public work"
              count={relatedWork.length}
              intro="Each item names the holder's public work, says what it shares with the proposal, and links to the proposal passage."
              testId="public-work"
            >
              {relatedWork.length > 0 ? <RelatedPublicWork matches={relatedWork} checkedOn={review?.checkedOn} /> : <NoWorkMatch review={review} />}
            </ResultSection>

            {review?.topics && suggestions.length > 0 && <TopicSuggestions topics={review.topics} items={suggestions} />}
            {review?.topics && suggestions.length === 0 && <ProfileTopics topics={review.topics} entries={topics} />}

            {relatedWork.length === 0 && documented.length === 0 && suggestions.length === 0 && <BrowseByTopic topics={topics} total={total} />}
          </div>
        )}
      </div>
    </div>
  );
}

function HolderHeader({ holder, review }: { holder: BadgeHolder; review?: PublicWorkReview }) {
  return (
    <div className="border-b border-rule pb-3">
      <p className="text-lg font-semibold text-ink">
        {holder.name}
        {holder.xHandle && holder.name.toLowerCase() !== `@${holder.xHandle}` && <span className="font-normal text-ink-3"> @{holder.xHandle}</span>}
      </p>
      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
        <span>{holder.organisation || "No organization listed"}</span>
        {holder.membershipSource && <ExternalLink href={holder.membershipSource}>Badge announcement</ExternalLink>}
        {review && <span className="text-ink-3">Sources checked <time dateTime={review.checkedOn}>{formatDate(review.checkedOn)}</time></span>}
      </p>
    </div>
  );
}

function ResultSection({ id, title, count, intro, testId, children }: { id: string; title: string; count: number; intro: string; testId: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} data-result-section={testId} className="rounded-md border border-rule bg-paper px-4 py-4 sm:px-5">
      <h3 id={id} className="text-base font-semibold text-ink">
        {title} <span className="num font-normal text-ink-3">{count}</span>
      </h3>
      <p className="mt-1 mb-4 max-w-[70ch] text-sm text-ink-3">{intro}</p>
      {children}
    </section>
  );
}

function ConnectionCards({ group, idBase }: { group: ConnectionGroup; idBase: string }) {
  return (
    <div data-result-group={group.key}>
      <h4 id={`${idBase}-g-${group.key}`} className="mb-2 text-sm font-semibold text-ink-2">
        {group.label} <span className="num font-normal text-ink-3">{group.cards.length}</span>
      </h4>
      <ul aria-labelledby={`${idBase}-g-${group.key}`} className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
        {group.cards.map((c) => (
          <li key={c.card.id}>
            <InitiativeCard card={c.card} why={c.why} evidence={c.evidence} headingLevel={5} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function NoWorkMatch({ review }: { review?: PublicWorkReview }) {
  if (!review) return <p className="text-sm text-ink-2">No public-work review is recorded for this listing.</p>;
  const message = {
    sources_checked: "The sources below were checked. None showed public work that a proposal's text shares, so no related initiative is listed.",
    identity_unconfirmed: "Only the badge announcement could be tied to this listing. No public professional profile was confirmed, so no work is attributed.",
    sources_unavailable: "Some sources could not be reached, so no related initiative is listed.",
  }[review.status];
  return (
    <div className="text-sm text-ink-2" data-name-search-state="no-work">
      <p>{message}</p>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {review.sources.map(({ url, label }) => <li key={url} className="min-w-0"><ExternalLink href={url}>{label}</ExternalLink></li>)}
      </ul>
    </div>
  );
}

function RelatedPublicWork({ matches, checkedOn }: { matches: PublicWorkMatch[]; checkedOn?: string }) {
  return (
    <ul className="divide-y divide-rule border-t border-rule" data-related-work>
      {matches.map((match) => (
        <li key={match.slug} className="py-4" data-related-initiative={match.slug}>
          <Link href={`/initiatives/${match.slug}`} prefetch={false} className="link text-base font-semibold break-words">{match.title}</Link>
          <ul className="mt-2 space-y-4">
            {match.standards.map(({ reference, section, authorship }) => (
              <li key={reference} className="text-sm leading-relaxed text-ink-2">
                <p><span className="font-semibold text-ink">Why it is related:</span> GitHub account {authorship.github} is credited as an author of <em>{authorship.title}</em>, and the proposal&rsquo;s {section} cites {reference}.</p>
                <SourceLinks
                  work={{ label: "Standard authors", url: authorship.sourceUrl }}
                  identity={authorship.identityUrl}
                  proposal={passageUrl(match.proposalUrl, reference)}
                  checkedOn={authorship.checkedOn}
                />
              </li>
            ))}
            {match.pastWork?.map(({ work, workUrl, identityUrl, proposalAnchor, reason }) => (
              <li key={`${workUrl}:${proposalAnchor}`} className="text-sm leading-relaxed text-ink-2">
                <p><span className="font-semibold text-ink">{work}.</span> {reason}</p>
                <OfficialQuote kind="applicant" source={passageUrl(match.proposalUrl, proposalAnchor)} sourceName="the proposal" className="mt-2">
                  {proposalAnchor}
                </OfficialQuote>
                <SourceLinks work={{ label: "Their work", url: workUrl }} identity={identityUrl === workUrl ? undefined : identityUrl} proposal={passageUrl(match.proposalUrl, proposalAnchor)} checkedOn={checkedOn} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function SourceLinks({ work, identity, proposal, checkedOn }: { work: { label: string; url: string }; identity?: string; proposal: string; checkedOn?: string }) {
  return (
    <ul className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs">
      <li className="min-w-0"><ExternalLink href={work.url}>{work.label}</ExternalLink></li>
      {identity && <li className="min-w-0"><ExternalLink href={identity}>Identity source</ExternalLink></li>}
      <li className="min-w-0"><ExternalLink href={proposal}>Proposal passage</ExternalLink></li>
      {checkedOn && <li className="text-ink-3">Checked <time dateTime={checkedOn}>{formatDate(checkedOn)}</time></li>}
    </ul>
  );
}

function TopicSuggestions({ topics, items }: { topics: NonNullable<PublicWorkReview["topics"]>; items: TopicSuggestion[] }) {
  return (
    <section aria-labelledby="topic-suggestions-h" data-result-section="topics" className="rounded-md border border-rule bg-paper-2 px-4 py-4 sm:px-5">
      <h3 id="topic-suggestions-h" className="text-base font-semibold text-ink">
        Initiatives on the topics of their public work <span className="num font-normal text-ink-3">{items.length}</span>
      </h3>
      <p className="mt-1 max-w-[75ch] text-sm text-ink-2">
        {topics.basis} Each initiative below is in a related official category and its official text uses a term from that work. A shared topic is a starting point, not a connection.{" "}
        <ExternalLink href={topics.sourceUrl}>Profile source</ExternalLink>
      </p>
      <ul className="mt-3 divide-y divide-rule border-t border-rule" data-topic-suggestions>
        {items.map((s) => (
          <li key={s.slug} className="py-3 text-sm" data-topic-suggestion={s.slug}>
            <Link href={`/initiatives/${s.slug}`} prefetch={false} className="link font-semibold break-words">{s.title}</Link>
            <p className="mt-1 text-ink-2">
              <span className="font-medium text-ink">Why it is listed:</span>{" "}
              {s.basis === "profile" ? <>their public profile mentions &ldquo;{s.term}&rdquo;, and the official {s.field} uses it. Category: {s.category}.</> : <>it is in {s.category}, and the official {s.field} uses &ldquo;{s.term}&rdquo;, a keyword the Methodology page lists for that category.</>}
            </p>
            <OfficialQuote kind="applicant" source={passageUrl(s.url, s.excerpt.replace(/^…|…$/g, ""))} sourceName="the proposal" className="mt-1.5">{s.excerpt}</OfficialQuote>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProfileTopics({ topics, entries }: { topics: NonNullable<PublicWorkReview["topics"]>; entries: TopicEntry[] }) {
  const chosen = topics.categories.map((slug) => entries.find((e) => e.slug === slug)).filter((e): e is TopicEntry => !!e);
  if (!chosen.length) return null;
  return (
    <section aria-label="Topics related to their public profile" data-result-section="topics" className="rounded-md border border-rule bg-paper-2 px-4 py-4 sm:px-5">
      <h3 className="text-base font-semibold text-ink">Topics to browse</h3>
      <p className="mt-1 text-sm text-ink-2">
        {topics.basis} These official categories cover that kind of work. A shared topic is a starting point, not a connection.{" "}
        <ExternalLink href={topics.sourceUrl}>Profile source</ExternalLink>
      </p>
      <div className="mt-3 space-y-3">
        {chosen.map((entry) => (
          <details key={entry.slug} className="rounded-sm border border-rule bg-paper px-3 py-2" data-topic={entry.slug}>
            <summary className="cursor-pointer text-sm font-medium">{entry.label} <span className="num font-normal text-ink-3">{entry.initiatives.length}</span></summary>
            <ul className="mt-2 space-y-1 text-sm">
              {entry.initiatives.map((i) => <li key={i.slug}><Link href={`/initiatives/${i.slug}`} prefetch={false} className="link break-words">{i.title}</Link></li>)}
            </ul>
            <Link href={`/initiatives?cat=${entry.slug}`} prefetch={false} className="link mt-2 inline-block text-xs">Open {entry.label} in Initiatives</Link>
          </details>
        ))}
      </div>
    </section>
  );
}

function BrowseByTopic({ topics, total }: { topics: TopicEntry[]; total: number }) {
  return (
    <section aria-label="Browse by topic" data-browse-topics className="rounded-md border border-rule bg-paper-2 px-4 py-4 sm:px-5">
      <h3 className="text-base font-semibold text-ink">Browse by topic</h3>
      <p className="mt-1 text-sm text-ink-2">Each official category opens its initiatives, alphabetical. An initiative can be in more than one category.</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {topics.map((t) => (
          <li key={t.slug}>
            <Link href={`/initiatives?cat=${t.slug}`} prefetch={false} className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-rule-2 bg-paper px-3 text-sm hover:border-accent">
              {t.label} <span className="num text-ink-3">{t.initiatives.length}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        <Link href="/workspace#may-interest" className="link">Pick topics and keywords in My Ballot</Link>
        <span className="text-ink-3"> · </span>
        <Link href="/initiatives" className="link">Browse all {total} initiatives</Link>
      </p>
    </section>
  );
}
