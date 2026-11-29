import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeRow } from "@/components/ui/badges";
import { SharedGroupLine } from "@/components/workspace/affiliations";
import { ExternalLink } from "@/components/ui/button";
import { letterMark } from "@/lib/team/logos";
import type { CardData } from "@/lib/search/card-data";
import type { EvidenceLink } from "@/lib/search/connections";
import { cn } from "@/lib/util/cn";

/** Public logo (a local copy from the organization's own site or GitHub avatar) or a letter mark. */
export function Logo({ card, className }: { card: Pick<CardData, "logo" | "organization" | "displayTitle">; className?: string }) {
  const label = card.organization ?? card.displayTitle;
  if (card.logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={card.logo.src} alt={card.logo.alt} width={36} height={36} className={cn("size-9 shrink-0 rounded-xs border border-rule object-contain", className)} />;
  }
  return (
    <span aria-hidden="true" className={cn("flex size-9 shrink-0 items-center justify-center rounded-xs border border-rule-2 bg-paper-2 text-md font-semibold text-ink-2", className)} data-letter-mark>
      {letterMark(label)}
    </span>
  );
}

/**
 * One initiative card: logo or letter mark, short title, organization, optional why-line,
 * evidence badge row, a link to live funding on TheDAO, affiliation flag and dossier link. No summary paragraph.
 */
export function InitiativeCard({ card, why, evidence, actions, className, headingLevel = 3 }: { card: CardData; why?: string; evidence?: EvidenceLink[]; actions?: ReactNode; className?: string; headingLevel?: 3 | 4 | 5 }) {
  const Heading = (["h3", "h4", "h5"] as const)[headingLevel - 3]!;
  return (
    <article className={cn("flex h-full min-w-0 flex-col gap-3 rounded-md border border-rule bg-paper p-4 sm:p-5", className)} data-initiative-card={card.slug} aria-label={card.displayTitle}>
      <div className="flex items-start gap-3">
        <Logo card={card} />
        <div className="min-w-0 flex-1">
          <Heading className="text-lg leading-snug font-semibold wrap-anywhere">
            <Link href={`/initiatives/${card.slug}`} className="underline-offset-4 hover:text-accent hover:underline" title={card.title}>
              {card.displayTitle}
            </Link>
          </Heading>
          <p className="mt-1 text-sm leading-snug text-ink-2 wrap-anywhere">{card.organization ?? "Request for proposals, no designated recipient"}</p>
        </div>
      </div>
      {why && (
        <p className="text-sm leading-relaxed text-ink-2" data-why>
          {why}
        </p>
      )}
      {evidence && evidence.length > 0 && (
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm" data-evidence-links>
          {evidence.map((e) => (
            <ExternalLink key={e.url} href={e.url}>
              {e.label}
            </ExternalLink>
          ))}
        </p>
      )}
      <BadgeRow evidence={card.evidence} delivery={card.delivery} />
      <SharedGroupLine groups={card.affiliatedWith} />
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-rule pt-2 text-sm">
        <div className="flex flex-wrap items-center gap-x-4">
          <Link href={`/initiatives/${card.slug}`} className="link inline-flex min-h-9 items-center font-medium">
            Open dossier
          </Link>
          <ExternalLink href={card.officialUrl}>View on TheDAO</ExternalLink>
        </div>
        {actions}
      </div>
    </article>
  );
}
