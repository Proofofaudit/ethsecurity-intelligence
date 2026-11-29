import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { NameSearch, type TopicEntry } from "@/components/home/name-search";
import { ButtonLink, ExternalLink } from "@/components/ui/button";
import { DateTime, formatDate } from "@/components/ui/money";
import { OfficialQuote } from "@/components/ui/official-quote";
import { TheDaoStatus } from "@/components/ui/thedao-status";
import { automatedChecksLabel, teamResearchCompleteCount, teamResearchLabel } from "@/lib/team/progress";
import { loadTeamResearchFile } from "@/lib/team/load";
import { loadIntelligence } from "@/lib/intelligence/load";
import { categoryDistribution, changes, displayName } from "@/lib/intelligence/service";
import { ingestionStatus } from "@/lib/intelligence/status";
import { EVIDENCE_STATUS_LABEL } from "@/lib/domain/schemas";
import { buildSearchIndex } from "@/lib/search/build";
import { passageUrl } from "@/lib/search/connections";
import { directoryCoverage } from "@/lib/search/coverage";
import { loadBadgeHolders } from "@/lib/search/server";
import { buildPublicWorkMatches, buildPublicWorkReviewIndex, mergePriorWorkMatches, type PublicWorkReview } from "@/lib/search/public-work";
import standardAuthorship from "@/data/badge-holders/standard-authorship.json";
import publicWorkReviews from "@/data/badge-holders/public-work-reviews.json";
import { ReviewProgressCompact } from "@/components/workspace/review-progress";
import { visitFeed } from "@/lib/workspace/feed";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const loaded = await loadIntelligence();
  const health = loaded.health;
  const d = loaded.dataset;
  const status = ingestionStatus(d, health);
  const team = loadTeamResearchFile();
  const teamDone = teamResearchCompleteCount(d.initiatives.map((i) => i.id));
  const holders = loadBadgeHolders();
  const index = buildSearchIndex(d, team, undefined, holders ?? []);
  const workReviews = buildPublicWorkReviewIndex(holders ?? [], publicWorkReviews as PublicWorkReview[]);
  const workMatches = mergePriorWorkMatches(d.initiatives,
    buildPublicWorkMatches(holders ?? [], d.initiatives, standardAuthorship), workReviews);
  const proposals = d.initiatives.map((i) => ({ slug: i.slug, title: i.title, summary: i.summary, url: i.url, categories: i.categories }));
  const coverage = holders ? directoryCoverage(holders, index, workMatches, workReviews, proposals) : null;
  const topics: TopicEntry[] = categoryDistribution(d).map((c) => ({
    slug: c.slug,
    label: c.label,
    initiatives: d.initiatives
      .filter((i) => i.categories.some((x) => x.slug === c.slug))
      .map((i) => ({ slug: i.slug, title: displayName(d, i) }))
      .sort((a, b) => a.title.localeCompare(b.title)),
  })).sort((a, b) => a.label.localeCompare(b.label));
  // Proposal and claim changes only. Funding movements stay on TheDAO.
  const latest = changes(d, { kinds: ["revision_added", "milestones_changed", "milestone_completed", "text_changed", "eligibility_changed", "claim_status_changed", "correction_published"], limit: 1 })[0];
  const latestIni = latest ? d.initiatives.find((i) => i.id === latest.initiativeId) : undefined;
  const evidenceExample = d.initiatives.toSorted((a, b) => a.title.localeCompare(b.title)).flatMap((initiative) => {
    const claim = d.claims.find((c) => c.initiativeId === initiative.id && c.kind === "existing_artifact" && c.status === "independently_verified" && c.quote && c.verificationMethod);
    const source = claim && d.evidence.find((e) => claim.supportingEvidenceIds.includes(e.id));
    return claim && source ? [{ initiative, claim, source }] : [];
  })[0];

  return (
    <div className="space-y-10 sm:space-y-12">
      <header className="border-b border-rule pb-6">
        <h1 className="max-w-[22ch] text-[clamp(2rem,4.5vw,3.2rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-ink">
          Review Ethereum security proposals
        </h1>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-ink-2 sm:text-lg">
          Independent research for TheDAO Security Fund badge holders on the {d.initiatives.length} initiatives in the round, with no ranking, score or voting advice.
        </p>
      </header>

      <section aria-label="What you can do here" className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-5">
        <article aria-labelledby="task-check-h" className="min-w-0 rounded-md border border-rule-2 bg-surface-evidence p-5 sm:p-6 lg:row-span-2">
          <h2 id="task-check-h" className="text-xl leading-snug font-semibold">Check what a proposal can substantiate</h2>
          <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-ink-2">
            Every dossier separates what the applicant states from what a public source confirms, and says what each source does not show.
          </p>
          {evidenceExample && (
            <section aria-labelledby="evidence-example-h" className="mt-4 rounded-sm border border-rule bg-paper p-4">
              <h3 id="evidence-example-h" className="text-sm font-semibold text-ink">Example: {evidenceExample.initiative.shortTitle}</h3>
              <dl className="mt-3 space-y-3 text-sm leading-relaxed">
                <div>
                  <dt className="font-medium text-ink">The proposal says</dt>
                  <dd className="mt-1">
                    <OfficialQuote kind="applicant" source={passageUrl(evidenceExample.initiative.url, evidenceExample.claim.quote!)} sourceName="the proposal">
                      {evidenceExample.claim.quote}
                    </OfficialQuote>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-ink">Claim checked</dt>
                  <dd className="text-ink-2 break-words">{evidenceExample.claim.assertion}</dd>
                </div>
                <div>
                  <dt className="font-medium text-ink">What the cited source supports</dt>
                  <dd className="text-ink-2 break-words">{evidenceExample.claim.verificationMethod} Status: {EVIDENCE_STATUS_LABEL[evidenceExample.claim.status]}.</dd>
                </div>
                {evidenceExample.claim.limitations[0] && (
                  <div>
                    <dt className="font-medium text-ink">What it does not show</dt>
                    <dd className="text-ink-2">{evidenceExample.claim.limitations[0]}</dd>
                  </div>
                )}
                <div>
                  <dt className="font-medium text-ink">Checked</dt>
                  <dd className="text-ink-2">{formatDate(evidenceExample.source.observedAt)}</dd>
                </div>
              </dl>
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-rule pt-3 text-sm">
                <ExternalLink href={evidenceExample.source.url}>Public record</ExternalLink>
                <Link href={`/initiatives/${evidenceExample.initiative.slug}#rvp-h`} className="link">Open dossier</Link>
              </p>
            </section>
          )}
        </article>

        <article aria-labelledby="task-compare-h" className="flex min-w-0 flex-col items-start rounded-md border border-rule bg-surface-explore p-5">
          <h2 id="task-compare-h" className="text-lg leading-snug font-semibold">Compare initiatives</h2>
          <p className="mt-2 grow text-sm leading-relaxed text-ink-2">Put two to five initiatives side by side: scope, milestones, evidence and team research.</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ButtonLink href="/initiatives" variant="primary" className="min-h-11">
              Browse all {d.initiatives.length} initiatives <ArrowRight />
            </ButtonLink>
            <Link href="/initiatives#compare" className="link inline-flex min-h-10 items-center text-sm font-medium">Compare proposals</Link>
          </div>
        </article>

        <article aria-labelledby="task-changes-h" className="flex min-w-0 flex-col items-start rounded-md border border-rule bg-surface-changes p-5" data-what-changed>
          <h2 id="task-changes-h" className="text-lg leading-snug font-semibold">See what changed</h2>
          {latest ? (
            <p className="mt-2 grow text-sm leading-relaxed text-ink-2">
              Latest: {latestIni ? `${latestIni.shortTitle}. ` : ""}{latest.summary} (<DateTime iso={latest.detectedAt} />).
            </p>
          ) : <p className="mt-2 grow text-sm text-ink-2">No changes recorded.</p>}
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <Link href="/initiatives#changes" className="link font-medium">All changes</Link>
            {latestIni && d.revisions.filter((revision) => revision.initiativeId === latestIni.id && revision.fetched).length > 1 && (
              <Link href={`/initiatives/${latestIni.slug}#history`} className="link">Compare proposal revisions</Link>
            )}
          </div>
        </article>
      </section>

      <section id="holder-search" aria-labelledby="holder-search-title" className="scroll-mt-20 rounded-md border border-rule-2 bg-paper px-4 py-5 sm:px-6 sm:py-6">
        <h2 id="holder-search-title" className="text-xl font-semibold">Find initiatives connected to a badge holder</h2>
        <p className="mt-1 mb-5 max-w-[68ch] text-sm leading-relaxed text-ink-2">
          See records that name the holder, and initiatives related to their public work, each with its source. Results are alphabetical.
        </p>
        <NameSearch holders={holders} index={index} total={d.initiatives.length} workMatches={workMatches} workReviews={workReviews} topics={topics} proposals={proposals} />
      </section>

      <p className="flex flex-wrap gap-x-5 gap-y-2 text-sm" data-people-map-entry>
        <span className="text-ink-3">Also:</span>
        <Link href="/teams" className="link">Explore teams</Link>
        <Link href="/initiatives#coverage" className="link">Explore security coverage</Link>
        <Link href="/workspace#may-interest" className="link">Find initiatives by topic</Link>
      </p>

      <section aria-label="Research status" className="rounded-md border border-rule bg-paper-2 px-4 py-4 sm:px-5" data-research-status>
        <h2 className="text-sm font-semibold text-ink">Data status</h2>
        <dl className="mt-2 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0">
            <dt className="text-xs text-ink-3">Automated checks</dt>
            <dd className="text-ink-2">{automatedChecksLabel(status.research.initiativesFullyResearched, status.research.cohortSize)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-ink-3">Team research</dt>
            <dd className="text-ink-2">{teamResearchLabel(teamDone, d.initiatives.length)}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-ink-3">Initiative list sync</dt>
            <dd className="text-ink-2"><DateTime iso={status.officialSync.lastSuccessfulSyncAt} withTime /></dd>
          </div>
          {coverage && (
            <div className="min-w-0" data-directory-coverage>
              <dt className="text-xs text-ink-3">Badge-holder directory</dt>
              <dd className="text-ink-2">
                <span className="num">{coverage.listings}</span> listings, <span className="num">{coverage.researched}</span> researched beyond the badge announcement
              </dd>
              <dd className="text-xs text-ink-3">
                <span className="num">{coverage.withSpecificInitiatives}</span> with named initiatives: <span className="num">{coverage.withDocumented}</span> with documented connections, <span className="num">{coverage.withPublicWork}</span> with public-work matches, <span className="num">{coverage.withTopics}</span> with topic suggestions
              </dd>
            </div>
          )}
        </dl>
      </section>

      <TheDaoStatus href="https://initiatives.thedao.fund/" />

      <ReviewProgressCompact initiatives={d.initiatives.map((i) => ({ id: i.id, slug: i.slug, label: displayName(d, i) }))} feed={visitFeed(d)} datasetVersion={d.meta.datasetVersion} />
    </div>
  );
}
