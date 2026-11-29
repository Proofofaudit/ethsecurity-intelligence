import type { Claim, Milestone } from "@/lib/domain/schemas";
import type { Dossier } from "@/lib/intelligence/service";
import { formatDate } from "@/components/ui/money";
import { ExternalLink } from "@/components/ui/button";
import { OfficialQuote } from "@/components/ui/official-quote";
import { ClaimLine } from "./inspector";
import { formatMilestoneMonth } from "./milestones";

const disclosureClass = "group border-t border-rule py-2";

function DisclosureLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-start gap-2">
      <span aria-hidden="true" className="shrink-0 text-ink-3 transition-transform group-open:rotate-90">›</span>
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </span>
  );
}

function WorkEvidence({ claims }: { claims: Claim[] }) {
  return (
    <ul className="divide-y divide-rule">
      {claims.map((claim) => (
        <li key={claim.id} className="py-2">
          <ClaimLine id={claim.id} className="gap-2 [&>div]:wrap-anywhere [&>span]:w-auto" />
        </li>
      ))}
    </ul>
  );
}

function DeliveryCheck({ milestone, proposalUrl }: { milestone: Milestone; proposalUrl: string }) {
  const target = formatMilestoneMonth(milestone.targetMonth);
  const [first, ...remaining] = milestone.criteria;
  return (
    <li data-review-milestone className="grid items-start gap-3 py-5 sm:grid-cols-[minmax(175px,2fr)_minmax(0,3fr)] sm:gap-7">
      <div className="min-w-0">
        <h4 className="text-base leading-snug font-semibold wrap-anywhere">{milestone.name}</h4>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-ink-2">
          <span className={milestone.adoption ? "font-semibold text-accent" : undefined}>{milestone.adoption ? "Third-party adoption" : "Delivery"}</span>
          <span>{target ? `Target ${target}` : "No target date listed"}</span>
        </p>
        {milestone.link && <ExternalLink href={milestone.link} className="mt-2 inline-block text-sm">Linked artifact</ExternalLink>}
      </div>
      {first ? (
        <div className="min-w-0 text-sm leading-relaxed">
          <OfficialQuote source={proposalUrl} kind="applicant" className="wrap-anywhere" sourceName="Official milestone">
            <p>{first}</p>
            {remaining.length > 0 && (
              <details className="group mt-2">
                <summary className="py-1 font-medium text-accent">
                  <DisclosureLabel>More acceptance criteria</DisclosureLabel>
                </summary>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  {remaining.map((criterion, index) => <li key={index}>{criterion}</li>)}
                </ul>
              </details>
            )}
          </OfficialQuote>
        </div>
      ) : (
        <p className="text-sm text-ink-2">The official milestone has no published acceptance criteria.</p>
      )}
    </li>
  );
}

/** A source-backed first pass through what exists and what the official proposal still asks to deliver. */
export function RealityVsPromises({ x }: { x: Dossier }) {
  const r = x.reality;
  const pages = r.products.filter((p) => p.reachable);
  const existing = r.existing.filter((claim) => claim.kind !== "donation");
  const outstanding = x.milestones.filter((milestone) => !milestone.done);
  const source = x.initiative.url;

  return (
    <section aria-labelledby="rvp-h" className="mt-8 border-t-2 border-accent pt-5 sm:pt-7">
      <h2 id="rvp-h" className="scroll-mt-24 text-[26px] leading-snug font-semibold tracking-tight">What this proposal would deliver</h2>

      <div className="mt-4 grid gap-3 bg-surface-evidence px-4 py-4 sm:grid-cols-[minmax(175px,2fr)_minmax(0,3fr)] sm:gap-7 sm:px-5">
        <h3 className="self-start text-base font-semibold">What exists today</h3>
        <div className="min-w-0 space-y-2">
          {existing.length ? (
            <WorkEvidence claims={existing.slice(0, 2)} />
          ) : (
            <p className="text-sm text-ink-2">No existing work with supporting evidence was found in the records checked.</p>
          )}
          {existing.length > 2 && (
            <details className={disclosureClass}>
              <summary className="text-sm font-medium"><DisclosureLabel>More documented work</DisclosureLabel></summary>
              <WorkEvidence claims={existing.slice(2)} />
            </details>
          )}
          {pages.length > 0 && (
            <details className={disclosureClass}>
              <summary className="text-sm font-medium"><DisclosureLabel>Reachable project links</DisclosureLabel></summary>
              <ul className="mt-2 space-y-2 pl-4 text-sm">
                {pages.map((p) => (
                  <li key={p.id}>
                    <ExternalLink href={p.url} className="wrap-anywhere">{p.title ?? p.name}</ExternalLink>
                    <span className="block text-xs text-ink-2">Responded with HTTP {p.status ?? "unknown"} · checked {formatDate(p.checkedAt)}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {r.statedExisting.length > 0 && (
            <details className={disclosureClass}>
              <summary className="text-sm font-medium"><DisclosureLabel>Applicant statements about existing work</DisclosureLabel></summary>
              <WorkEvidence claims={r.statedExisting} />
            </details>
          )}
          <a href="#evidence-card-title" className="link inline-block text-sm font-medium">Open evidence card</a>
        </div>

      </div>

      <div className="mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-rule-2 pb-3">
          <h3 className="text-lg font-semibold">What still needs to be delivered</h3>
          <p className="text-xs text-ink-2">Milestone reviewer: {x.initiative.milestoneReviewer || "Not recorded"}.</p>
        </div>
        {outstanding.length ? (
          <>
            <div aria-hidden="true" className="hidden grid-cols-[minmax(175px,2fr)_minmax(0,3fr)] gap-7 border-b border-rule bg-paper-2 px-3 py-2 text-xs font-semibold text-ink-2 sm:grid">
              <span>Open milestone</span><span>What counts as delivery</span>
            </div>
            <ol className="divide-y divide-rule border-b border-rule sm:px-3">
              {outstanding.map((milestone) => <DeliveryCheck key={milestone.id} milestone={milestone} proposalUrl={source} />)}
            </ol>
          </>
        ) : (
          <p className="py-4 text-sm text-ink-2">{x.milestones.length ? "Every listed milestone is marked complete in the official record." : "The official record lists no milestones."}</p>
        )}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <a href="#milestones" className="link font-medium">Full milestone record</a>
          <a href="#questions" className="link">Questions to check</a>
          <ExternalLink href={source}>Official proposal</ExternalLink>
        </div>
      </div>
    </section>
  );
}
