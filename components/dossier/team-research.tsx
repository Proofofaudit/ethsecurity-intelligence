import { BadgeKey, DeliveryBadge, EvidenceBadge, NOT_YET_RESEARCHED } from "@/components/ui/badges";
import { CopyButton } from "@/components/lab/copy";
import { CoverageBar } from "@/components/ui/coverage-bar";
import { ExternalLink } from "@/components/ui/button";
import { ChartFrame } from "@/components/ui/chart-frame";
import { Sparkline, sparklineAlt } from "@/components/ui/charts";
import { formatDate } from "@/components/ui/money";
import { CLAIM_TO_BADGE, DELIVERY_TO_BADGE, EVIDENCE_BADGE_LABEL } from "@/lib/search/badge-kinds";
import type { ClaimCheck, SourceLink, TeamMember, TeamResearchResult } from "@/lib/team/types";

export const NOT_FOUND_TEXT = "Not found in public sources";

const SPARK_HELP = "Public commits per month by this person over the last 12 months, from public GitHub activity. A shape of activity, not a measure of quality. It is not ranked or scored.";

function Sources({ sources }: { sources: SourceLink[] }) {
  if (sources.length === 0) return <span className="text-xs text-ink-3">{NOT_FOUND_TEXT}</span>;
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1 text-sm wrap-anywhere">
      {sources.map((s) => (
        <ExternalLink key={s.url} href={s.url}>
          {s.label}
        </ExternalLink>
      ))}
    </span>
  );
}

function MemberCard({ m }: { m: TeamMember }) {
  return (
    <li className="min-w-0 rounded-md border border-rule bg-paper p-4" data-team-member>
      <p className="text-base font-semibold wrap-anywhere">{m.name}</p>
      <p className="mt-1 text-sm text-ink-2">{m.role || NOT_FOUND_TEXT}</p>
      {m.sourceUrl && <p className="mt-2 text-sm"><ExternalLink href={m.sourceUrl}>Source for listed role</ExternalLink></p>}
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm wrap-anywhere">
        {m.handles.length === 0 ? (
          <span className="text-ink-3">Public handles: {NOT_FOUND_TEXT}</span>
        ) : (
          m.handles.map((h) => (
            <span key={h.url}>
              <ExternalLink href={h.url}>{h.platform} {h.handle}</ExternalLink>
              {h.publishedBy === "proposal" && <span className="ml-1 text-ink-2">(listed in proposal)</span>}
            </span>
          ))
        )}
      </div>
      <div className="mt-3">
        <p className="eyebrow mb-1">Already shipped</p>
        {m.pastWork.length === 0 ? (
          <p className="text-xs text-ink-3">{NOT_FOUND_TEXT}</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {m.pastWork.map((w) => (
              <li key={w.url} className="rounded-xs border border-rule-2 px-1.5 py-0.5 text-xs">
                <ExternalLink href={w.url}>{w.label}</ExternalLink>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ChartFrame className="mt-3" title="GitHub activity, 12 months" help={SPARK_HELP} alt={sparklineAlt(m.githubMonthlyCommits)}>
        <Sparkline values={m.githubMonthlyCommits} />
      </ChartFrame>
      <p className="mt-2 text-2xs text-ink-3">Checked {formatDate(m.checkedOn)}</p>
    </li>
  );
}

function claimStatusLabel(claim: ClaimCheck) {
  return claim.status === "Verified" && claim.breakdown?.length ? "Matches the cited source" : EVIDENCE_BADGE_LABEL[CLAIM_TO_BADGE[claim.status]];
}

function citationText(initiative: string, claim: ClaimCheck) {
  return [
    initiative,
    claim.claim,
    `Status: ${claimStatusLabel(claim)}`,
    `Checked: ${formatDate(claim.checkedOn)}`,
    ...(claim.method ? [`Check note: ${claim.method}`] : []),
    ...claim.sources.map((source) => `${source.label}: ${source.url}`),
  ].join("\n");
}

/**
 * The research TheDAO's site does not show: team, organization, delivery history and claim checks.
 * Rendered from the published team research contract. Missing parts say so; no ranking.
 */
export function TeamResearchSection({ initiative, research }: { initiative: string; research: TeamResearchResult }) {
  return (
    <section aria-labelledby="team-research-h" className="research-panel mt-8" data-team-research>
      <h2 id="team-research-h" className="scroll-mt-24 text-xl font-semibold">
        Team and delivery research
      </h2>
      <p className="mt-1 max-w-[75ch] text-sm leading-relaxed text-ink-2">Public sources only, each with the date it was checked. Not found means not found in public sources, not a negative finding.</p>
      {!research.researched ? (
        <p className="mt-3 text-sm text-ink-2" data-state="not-researched">
          {NOT_YET_RESEARCHED}
        </p>
      ) : (
        <div className="mt-6 space-y-7 [&>div]:border-t [&>div]:border-rule [&>div]:pt-5">
          <div>
            <h3 className="mb-3 text-base font-semibold">People and roles</h3>
            {research.data.members.length === 0 ? (
              <p className="text-sm text-ink-2">{NOT_FOUND_TEXT}</p>
            ) : (
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {research.data.members.map((m) => (
                  <MemberCard key={m.name} m={m} />
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="mb-3 text-base font-semibold">Organization</h3>
            {research.data.organization ? (
              <div className="max-w-[860px] text-sm">
                <p className="font-medium">{research.data.organization.name}</p>
                <p className="mt-1 text-ink-2">{research.data.organization.summary}</p>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                  {research.data.organization.website && <ExternalLink href={research.data.organization.website}>Website</ExternalLink>}
                  <Sources sources={research.data.organization.sources} />
                </div>
                <p className="mt-1 text-2xs text-ink-3">Checked {formatDate(research.data.organization.checkedOn)}</p>
              </div>
            ) : (
              <p className="text-sm text-ink-2">{NOT_FOUND_TEXT}</p>
            )}
          </div>

          <div>
            <h3 className="mb-3 text-base font-semibold">Delivery receipts</h3>
            {research.data.deliveryTimeline.length === 0 ? (
              <p className="text-sm text-ink-2">{NOT_FOUND_TEXT}</p>
            ) : (
              <ol className="max-w-[860px] divide-y divide-rule border-y border-rule" data-delivery-timeline>
                {research.data.deliveryTimeline.map((e, n) => (
                  <li key={`${e.grant}-${n}`} className="grid gap-3 py-3 text-sm sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                    <div className="min-w-0">
                      <p className="font-medium">{e.grant}</p>
                      <p className="text-xs text-ink-3">Funded by {e.funder}</p>
                      <p className="mt-2 text-xs font-medium text-ink">What the records say</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-2">{e.promised}</p>
                    </div>
                    <div className="min-w-0 space-y-1 border-t border-rule pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
                      <DeliveryBadge kind={DELIVERY_TO_BADGE[e.status]} />
                      <p className="mt-1 text-2xs text-ink-3">Checked {formatDate(e.checkedOn)}</p>
                      <Sources sources={e.sources} />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div>
            <h3 id="claim-checks" className="mb-3 scroll-mt-24 text-lg font-semibold">Claim checks</h3>
            <div className="mb-3"><BadgeKey /></div>
            {research.data.claimChecks.length === 0 ? (
              <p className="text-sm text-ink-2">{NOT_FOUND_TEXT}</p>
            ) : (
              <ul className="max-w-[860px] divide-y divide-rule border-y border-rule" data-claim-checks>
                {research.data.claimChecks.map((c, n) => (
                  <li key={`${c.claim}-${n}`} className="grid gap-x-5 gap-y-2 py-4 text-sm leading-relaxed sm:grid-cols-[minmax(0,1fr)_auto]">
                    <div className="min-w-0">
                      <p className="wrap-anywhere">{c.claim}</p>
                      {c.breakdown && c.breakdown.length > 0 && <CoverageBar totalLabel={c.totalLabel} parts={c.breakdown} />}
                      <div className="mt-2">
                        <Sources sources={c.sources} />
                      </div>
                      {(c.method || c.sources.length > 0) && (
                        <details className="group mt-2">
                          <summary className="flex min-h-8 items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-accent">
                            <span aria-hidden="true" className="transition-transform group-open:rotate-90">›</span>
                            How this was checked
                          </summary>
                          <div className="mt-1 max-w-[70ch] rounded-sm bg-surface-evidence px-3 py-2">
                            {c.method && <p className="text-sm leading-relaxed text-ink-2 wrap-anywhere">{c.method}</p>}
                            {c.sources.length > 0 && <CopyButton className={c.method ? "mt-2" : undefined} text={citationText(initiative, c)} label="Copy citation" />}
                          </div>
                        </details>
                      )}
                    </div>
                    <div className="sm:text-right">
                      {c.status === "Verified" && c.breakdown?.length ? (
                        <span className="inline-block rounded-xs border border-accent bg-accent-wash px-1.5 py-0.5 text-2xs font-medium text-ink">{claimStatusLabel(c)}</span>
                      ) : <EvidenceBadge kind={CLAIM_TO_BADGE[c.status]} />}
                      <p className="mt-1 text-2xs text-ink-3">Checked {formatDate(c.checkedOn)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
