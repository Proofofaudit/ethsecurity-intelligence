import { WhyAiList } from "@/components/about/why-ai";
import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "@/components/ui/button";
import { CorrectionsSection } from "@/components/about/corrections";
import { FreshnessSection } from "@/components/about/status";
import { MethodologySection } from "@/components/about/methodology";
import { Block, PageHead } from "@/components/ui/layout";
import { BANNER_TEXT, COI_SHORT, isCoiOrganization, REPO_URL } from "@/lib/disclosure";
import { loadIntelligence } from "@/lib/intelligence/load";
import { fundingRelationships } from "@/lib/intelligence/service";

export const metadata: Metadata = { title: "About" };
export const dynamic = "force-dynamic";

const BOARD_REPO = "https://github.com/BlossomLabs/thedao-initiatives";

export default async function AboutPage() {
  const { dataset: d } = await loadIntelligence();
  const poa = d.initiatives.filter((i) => isCoiOrganization(i.organizationId));
  const fr = fundingRelationships(d);
  const poaSelf = fr.selfPledges.filter((p) => poa.some((i) => i.id === p.initiativeId));
  const board = new URL(d.meta.officialSourceUrl).origin;

  return (
    <div className="space-y-12">
      <PageHead
        eyebrow="About"
        title="About Veersec"
        lede={<p>Research on the {d.initiatives.length} TheDAO Security Fund initiatives. No ranking, no voting advice.</p>}
      />

      <nav aria-label="On this page" className="-mt-4 text-sm">
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {[
            ["#coi", "Disclosure"],
            ["#ai", "Why AI is here"],
            ["#how-research-is-made", "How research is made"],
            ["#methodology", "Methodology"],
            ["#freshness", "Data freshness"],
            ["#corrections", "Corrections"],
          ].map(([href, label]) => (
            <li key={href}>
              <a href={href} className="link">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="coi" aria-labelledby="coi-h" className="scroll-mt-20 rounded-md border border-accent/40 bg-accent-wash px-5 py-5 sm:px-6">
        <p className="eyebrow">Disclosure</p>
        <h2 id="coi-h" className="mt-1 text-xl leading-snug font-semibold">{COI_SHORT.replace(/^Disclosure: t/, "T")}</h2>
        <p className="mt-2 max-w-[70ch] text-sm text-ink-2">
          Our initiative:{" "}
          {poa.map((i, n) => (
            <span key={i.id}>
              {n > 0 && ", "}
              <Link href={`/initiatives/${i.slug}`} className="link">{i.title}</Link>
            </span>
          ))}
          {poa.length === 0 && "none in the current cohort"}.
          {poaSelf.length > 0 && " Proof of Audits has also pledged to it; the pledge is on TheDAO like every other."}
        </p>
        <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm text-ink-2 sm:grid-cols-2">
          <li>Same pipeline, rules and wording for all {d.initiatives.length} initiatives.</li>
          <li>No ranking or score. Lists are &ldquo;Alphabetical (neutral)&rdquo;.</li>
          <li>A truth audit blocks publishing if a figure differs from the official record.</li>
          <li>One exception: the claim-check example on Home uses the Proof of Audits initiative, checked with the same evidence rules.</li>
          <li>Banner on every page: &ldquo;{BANNER_TEXT}&rdquo;</li>
          <li>Code and data are public in the <ExternalLink href={REPO_URL}>GitHub repository</ExternalLink>. Anyone can file a <Link href="#corrections" className="link">correction</Link>.</li>
        </ul>
      </section>

      <div className="grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <section aria-labelledby="not-do-h" className="rounded-md border border-rule bg-paper px-5 py-4">
          <h2 id="not-do-h" className="text-base font-semibold">What it does not do</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-2">
            <li>Rank, score or give voting advice.</li>
            <li>Sell placement.</li>
            <li>Collect votes, wallets or sign-ins.</li>
            <li>Contact teams for anyone.</li>
          </ul>
        </section>
        <section aria-labelledby="vote-h" className="rounded-md border border-rule bg-paper px-5 py-4">
          <h2 id="vote-h" className="text-base font-semibold">Where voting happens</h2>
          <p className="mt-2 text-sm text-ink-2">
            Only on TheDAO&apos;s platform: <ExternalLink href={board}>{board.replace(/^https:\/\//, "")}</ExternalLink>.
          </p>
        </section>
        <section id="how-research-is-made" aria-labelledby="how-h" className="scroll-mt-20 rounded-md border border-rule bg-paper px-5 py-4">
          <h2 id="how-h" className="text-base font-semibold">How the research is made</h2>
          <p className="mt-2 text-sm text-ink-2">
            Official API snapshots, then checks of cited sites, GitHub repos, milestones and onchain donations, then a truth audit before publishing. See{" "}
            <Link href="#methodology" className="link">methodology</Link> and <Link href="#freshness" className="link">data freshness</Link>.
          </p>
        </section>
        <section aria-labelledby="data-h" className="rounded-md border border-rule bg-paper px-5 py-4">
          <h2 id="data-h" className="text-base font-semibold">Data and attribution</h2>
          <p className="mt-2 text-sm text-ink-2">
            Initiative content: <ExternalLink href={board}>{board.replace(/^https:\/\//, "")}</ExternalLink> (<ExternalLink href={BOARD_REPO}>BlossomLabs/thedao-initiatives</ExternalLink>), owned by its authors. Repo facts: GitHub API. Donations: Ethereum JSON-RPC. Taxonomy informed by <ExternalLink href="https://ethereum.org/reports/trillion-dollar-security/">Trillion Dollar Security</ExternalLink>. Software: MIT.
          </p>
        </section>
      </div>

      <Block id="ai" title="Why AI is here" className="scroll-mt-20">
        <WhyAiList />
      </Block>

      <section id="methodology" className="scroll-mt-20 space-y-8 border-t-2 border-ink pt-6">
        <MethodologySection />
      </section>
      <section id="freshness" className="scroll-mt-20 space-y-8 border-t-2 border-ink pt-6">
        <FreshnessSection />
      </section>
      <section id="corrections" className="scroll-mt-20 space-y-8 border-t-2 border-ink pt-6">
        <CorrectionsSection />
      </section>
    </div>
  );
}
