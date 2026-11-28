import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getDataset, getInitiative } from "@/lib/data";
import { SiteHeader, SiteFooter, DisclosureBanner } from "../../components/site-layout";
import { DossierClient } from "./client";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return getDataset().initiatives.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const ini = getInitiative(slug);
  if (!ini) return {};
  return {
    title: ini.shortTitle,
    description: ini.summary.slice(0, 160),
  };
}

export default async function InitiativePage({ params }: Props) {
  const { slug } = await params;
  const ini = getInitiative(slug);
  if (!ini) notFound();

  const ds = getDataset();

  const milestones = ds.milestones.filter((m) => m.initiativeId === ini.id);
  const pledges    = ds.pledges.filter((p) => p.initiativeId === ini.id);
  const claims     = ds.claims.filter((c) => c.initiativeId === ini.id);
  const changes    = ds.changes.filter((c) => c.initiativeId === ini.id);
  const repos      = ds.repositories.filter((r) => r.initiativeIds.includes(ini.id));

  // Build slug/title lookup for related initiatives
  const slugById: Record<string, string> = {};
  const titleById: Record<string, string> = {};
  for (const i of ds.initiatives) {
    slugById[i.id] = i.slug;
    titleById[i.id] = i.shortTitle;
  }

  // Relationships involving this initiative
  const relationships = ds.relationships
    .filter((r) => r.from.id === ini.id || r.to.id === ini.id)
    .map((r) => {
      const otherId = r.from.id === ini.id ? r.to.id : r.from.id;
      return {
        type: r.type,
        otherSlug: slugById[otherId] ?? "",
        otherTitle: titleById[otherId] ?? otherId,
        reason: r.reason ?? "",
      };
    })
    .filter((r) => r.otherSlug); // skip if other initiative not in cohort

  return (
    <>
      <SiteHeader />

      <main>
        {/* Breadcrumb + disclosure */}
        <div
          style={{
            borderBottom: "1px solid var(--border-soft)",
            background: "var(--bg-raised)",
          }}
        >
          <div className="page-wrap" style={{ paddingTop: 14, paddingBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
              <nav
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-faint)",
                  display: "flex",
                  gap: 6,
                  alignItems: "center",
                }}
                aria-label="Breadcrumb"
              >
                <Link href="/" style={{ color: "var(--text-faint)" }}>Home</Link>
                <span>›</span>
                <Link href="/initiatives" style={{ color: "var(--text-faint)" }}>Initiatives</Link>
                <span>›</span>
                <span style={{ color: "var(--text-muted)" }}>{ini.shortTitle}</span>
              </nav>
              <DisclosureBanner />
            </div>
          </div>
        </div>

        <div className="page-wrap" style={{ paddingTop: 32, paddingBottom: 72 }}>
          <DossierClient
            ini={ini}
            milestones={milestones}
            pledges={pledges}
            claims={claims}
            changes={changes}
            repos={repos}
            relationships={relationships}
            slugById={slugById}
          />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
