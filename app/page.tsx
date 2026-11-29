import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { NameSearch } from "@/components/home/name-search";
import { Onboarding } from "@/components/home/onboarding";
import { ButtonLink, ExternalLink } from "@/components/ui/button";
import { Stat } from "@/components/ui/layout";
import { DateTime, formatDate } from "@/components/ui/money";
import { TheDaoStatus } from "@/components/ui/thedao-status";
import { automatedChecksLabel, teamResearchCompleteCount, teamResearchLabel } from "@/lib/team/progress";
import { loadTeamResearchFile } from "@/lib/team/load";
import { loadIntelligence } from "@/lib/intelligence/load";
import { changes, displayName } from "@/lib/intelligence/service";
import { ingestionStatus } from "@/lib/intelligence/status";
import { buildSearchIndex } from "@/lib/search/build";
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
  const index = buildSearchIndex(d, team);
  const holders = loadBadgeHolders();
  const workReviews = buildPublicWorkReviewIndex(holders ?? [], publicWorkReviews as PublicWorkReview[]);
  const workMatches = mergePriorWorkMatches(d.initiatives,
    buildPublicWorkMatches(holders ?? [], d.initiatives, standardAuthorship), workReviews);
  // Proposal and claim changes only. Funding movements stay on TheDAO.
  const latest = changes(d, { kinds: ["revision_added", "milestones_changed", "milestone_completed", "text_changed", "eligibility_changed", "claim_status_changed", "correction_published"], limit: 1 })[0];
  const latestIni = latest ? d.initiatives.find((i) => i.id === latest.initiativeId) : undefined;
  const evidenceExample = d.initiatives.toSorted((a, b) => a.title.localeCompare(b.title)).flatMap((initiative) => {
    const claim = d.claims.find((c) => c.initiativeId === initiative.id && c.kind === "existing_artifact" && c.status === "independently_verified");
    const source = claim && d.evidence.find((e) => claim.supportingEvidenceIds.includes(e.id));
    return claim && source ? [{ initiative, claim, source }] : [];
  })[0];

  return (
    <div className="space-y-10 sm:space-y-12">
      <div className="grid items-start gap-6 border-b border-rule pb-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-center lg:gap-14 lg:pb-10">
        <header className="min-w-0">
          <h1 className="max-w-[18ch] text-[clamp(2rem,4.5vw,3.4rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-ink">
            Review Ethereum security proposals
          </h1>
          <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-ink-2 sm:text-lg">
            Veersec helps TheDAO Security Fund badge holders check what teams have built, what the grant would add, and how delivery would be checked.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <ButtonLink href="/initiatives" variant="primary" className="min-h-11">
              Browse all {d.initiatives.length} initiatives <ArrowRight />
            </ButtonLink>
            <Link href="/initiatives#compare" className="link inline-flex min-h-10 items-center text-sm font-medium">Compare proposals</Link>
          </div>
        </header>

        {evidenceExample && (
          <section aria-labelledby="evidence-example-h" className="min-w-0 rounded-md border border-rule-2 bg-surface-evidence p-5 sm:p-6">
            <h2 id="evidence-example-h" className="text-lg leading-snug font-semibold">See how a claim is checked</h2>
            <dl className="mt-3 space-y-2 text-sm leading-relaxed">
              <div><dt className="inline font-medium text-ink">Initiative</dt>{" "}<dd className="inline text-ink-2">{evidenceExample.initiative.shortTitle}</dd></div>
              <div><dt className="sr-only">Evidence</dt><dd className="text-ink-2 wrap-anywhere">{evidenceExample.claim.assertion}</dd></div>
              <div><dt className="inline font-medium text-ink">Checked</dt>{" "}<dd className="inline text-ink-2">{formatDate(evidenceExample.source.observedAt)}</dd></div>
            </dl>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-rule pt-3 text-sm">
              <ExternalLink href={evidenceExample.source.url}>Public record</ExternalLink>
              <Link href={`/initiatives/${evidenceExample.initiative.slug}#rvp-h`} className="link">Open dossier</Link>
            </p>
          </section>
        )}
      </div>

      <section aria-label="Explore the research" className="grid gap-3 lg:grid-cols-3 lg:gap-4">
        <div className="flex min-w-0 flex-col items-start rounded-md border border-rule bg-surface-changes p-4 sm:p-5" data-what-changed>
          <h2 className="text-lg leading-snug font-semibold">What changed</h2>
          {latest ? (
            <p className="mt-2 grow text-sm leading-relaxed text-ink-2">
              {latestIni ? `${latestIni.shortTitle}. ` : ""}{latest.summary} (<DateTime iso={latest.detectedAt} />).
            </p>
          ) : <p className="mt-2 grow text-sm text-ink-2">No changes recorded.</p>}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <Link href="/initiatives#changes" className="link font-medium">All changes</Link>
            {latestIni && d.revisions.filter((revision) => revision.initiativeId === latestIni.id && revision.fetched).length > 1 && (
              <Link href={`/initiatives/${latestIni.slug}#history`} className="link">Compare proposal revisions</Link>
            )}
          </div>
        </div>
        <div className="flex min-w-0 flex-col items-start rounded-md border border-rule bg-surface-explore p-4 sm:p-5">
          <h2 className="text-lg leading-snug font-semibold">Find initiatives for your work</h2>
          <p className="mt-2 grow text-sm leading-relaxed text-ink-2">Choose research topics or keywords and see why each initiative matches.</p>
          <Link href="/workspace#may-interest" className="link mt-3 text-sm font-medium">Find related initiatives <ArrowRight /></Link>
        </div>
        <div className="flex min-w-0 flex-col items-start rounded-md border border-rule bg-paper-2 p-4 sm:p-5" data-people-map-entry>
          <h2 className="text-lg leading-snug font-semibold">People and coverage</h2>
          <p className="mt-2 grow text-sm leading-relaxed text-ink-2">See who is named and which security problems teams are working on.</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <Link href="/teams" className="link font-medium">Explore teams <ArrowRight /></Link>
            <Link href="/initiatives#coverage" className="link">Explore security coverage <ArrowRight /></Link>
          </div>
        </div>
      </section>

      <section id="holder-search" aria-labelledby="holder-search-title" className="research-panel space-y-3">
        <h2 id="holder-search-title" className="text-xl font-semibold">Find public connections</h2>
        <p className="max-w-[62ch] text-sm leading-relaxed text-ink-2">Look up a badge holder to see documented connections and proposals related to their public work.</p>
        <NameSearch holders={holders} index={index} total={d.initiatives.length} workMatches={workMatches} workReviews={workReviews} />
      </section>

      <Onboarding />

      <section aria-label="Research status">
        <dl className="grid grid-cols-1 gap-px border-y border-ink bg-rule sm:grid-cols-3 [&>div]:bg-paper [&>div]:px-4 [&>div]:py-4">
          <Stat
            label="Automated checks"
            value={<span className="num">{`${status.research.initiativesFullyResearched} of ${status.research.cohortSize}`}</span>}
            sub={automatedChecksLabel(status.research.initiativesFullyResearched, status.research.cohortSize)}
          />
          <Stat
            label="Team research"
            value={<span className="num">{`${teamDone} of ${d.initiatives.length}`}</span>}
            sub={teamResearchLabel(teamDone, d.initiatives.length)}
          />
          <Stat
            label="Last successful update"
            value={<span className="num text-[17px] max-sm:text-[15px]">{formatDate(status.officialSync.lastSuccessfulSyncAt)}</span>}
            sub={
              <>
                Initiative list sync <DateTime iso={status.officialSync.lastSuccessfulSyncAt} withTime />
              </>
            }
          />
        </dl>
      </section>

      <TheDaoStatus href="https://initiatives.thedao.fund/" />

      <ReviewProgressCompact initiatives={d.initiatives.map((i) => ({ id: i.id, slug: i.slug, label: displayName(d, i) }))} feed={visitFeed(d)} datasetVersion={d.meta.datasetVersion} />
    </div>
  );
}
