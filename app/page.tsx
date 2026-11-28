import { getDataset } from "@/lib/data";
import { formatUsd, formatPct } from "@/lib/util/money";
import { SiteHeader, SiteFooter, THEDAO_INITIATIVE_URL } from "./components/layout";
import { FundingBar, StagePills } from "./components/initiative";
import { CommunityAsk } from "./components/community-ask";
import Link from "next/link";

export default function HomePage() {
  const ds = getDataset();
  const { initiatives, claims, changes, revisions, relationships } = ds;

  const totalGoal = initiatives.reduce((s, i) => s + i.funding.goalCents, 0);
  const totalRaised = initiatives.reduce((s, i) => s + i.funding.officialRaisedCents, 0);
  const verifiedClaims = claims.filter(
    (c) => c.status === "independently_verified" || c.status === "partially_supported",
  ).length;
  const overlaps = relationships.filter((r) => r.type === "potentially_overlaps").length;
  const complements = relationships.filter((r) => r.type === "potentially_complements").length;

  const updatedDate = new Date(ds.meta.generatedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Pick example initiative with the most data
  const example =
    initiatives.find(
      (i) => i.funding.goalCents > 0 && i.funding.officialRaisedCents > 0 && i.stages.length >= 2,
    ) ?? initiatives[0]!;

  const exampleClaims = claims.filter((c) => c.initiativeId === example.id);
  const exampleVerified = exampleClaims.filter(
    (c) => c.status === "independently_verified" || c.status === "partially_supported",
  ).length;
  const exampleChanges = changes.filter((c) => c.initiativeId === example.id).length;

  return (
    <>
      <SiteHeader />

      <main>
        {/* ── HERO ─────────────────────────────────────────────────────────── */}
        <section
          style={{
            borderBottom: "1px solid var(--border-soft)",
            background:
              "radial-gradient(ellipse 60% 40% at 70% 50%, rgba(245,158,11,0.04) 0%, transparent 70%), radial-gradient(ellipse 50% 60% at 20% 80%, rgba(45,212,191,0.04) 0%, transparent 60%)",
          }}
        >
          <div
            className="page-wrap"
            style={{
              paddingTop: 72,
              paddingBottom: 72,
              display: "grid",
              gridTemplateColumns: "1fr 400px",
              gap: 56,
              alignItems: "center",
            }}
          >
            {/* Left — headline */}
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--amber)",
                  marginBottom: 20,
                  padding: "4px 10px",
                  borderRadius: 20,
                  border: "1px solid var(--amber-border)",
                  background: "var(--amber-bg)",
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: "var(--amber)",
                    boxShadow: "0 0 6px var(--amber)",
                  }}
                />
                TheDAO Security Fund — {initiatives.length} Ballot Initiatives
              </div>

              <h1
                style={{
                  fontSize: "clamp(2rem, 5vw, 3.2rem)",
                  fontWeight: 900,
                  letterSpacing: "-0.035em",
                  lineHeight: 1.1,
                  marginBottom: 20,
                  color: "var(--text)",
                }}
              >
                Know exactly what
                <br />
                <span
                  style={{
                    background: "linear-gradient(135deg, var(--amber) 0%, var(--teal) 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  you&apos;re voting for.
                </span>
              </h1>

              <p
                style={{
                  fontSize: "1.05rem",
                  lineHeight: 1.65,
                  color: "var(--text-muted)",
                  maxWidth: 500,
                  marginBottom: 32,
                }}
              >
                Every claim traced to its source. Every revision diffed. Every funding dollar verified onchain.
                Features TheDAO&apos;s own site{" "}
                <span style={{ color: "var(--text)", fontWeight: 600 }}>can&apos;t show you</span> — built for badge
                holders who want to decide, not guess.
              </p>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link
                  href="/initiatives"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 24px",
                    borderRadius: "var(--r)",
                    background: "var(--amber-dim)",
                    color: "#fff",
                    fontSize: "0.95rem",
                    fontWeight: 800,
                    textDecoration: "none",
                    letterSpacing: "-0.01em",
                    border: "1px solid var(--amber-border)",
                  }}
                >
                  Browse {initiatives.length} initiatives →
                </Link>
                <Link
                  href="/for-me"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 24px",
                    borderRadius: "var(--r)",
                    background: "var(--teal-bg)",
                    color: "var(--teal)",
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    textDecoration: "none",
                    border: "1px solid var(--teal-border)",
                    letterSpacing: "-0.01em",
                  }}
                >
                  Suggestions for me →
                </Link>
                <Link
                  href="/explore"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "12px 24px",
                    borderRadius: "var(--r)",
                    background: "var(--bg-raised)",
                    color: "var(--text-muted)",
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    textDecoration: "none",
                    border: "1px solid var(--border)",
                  }}
                >
                  Explore coverage map
                </Link>
              </div>

              {/* Data freshness */}
              <div style={{ marginTop: 24, fontSize: "0.72rem", color: "var(--text-faint)" }}>
                Data updated {updatedDate} · Methodology v{ds.meta.methodologyVersion}
              </div>
            </div>

            {/* Right — example dossier preview card */}
            <div>
              <div
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--text-faint)",
                  marginBottom: 8,
                }}
              >
                Sample dossier
              </div>
              <a
                href={`/initiative/${example.slug}`}
                className="card"
                style={{
                  display: "block",
                  padding: "20px",
                  textDecoration: "none",
                  borderColor: "var(--amber-border)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* amber accent top */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: "linear-gradient(90deg, var(--amber-dim), var(--amber))",
                  }}
                />
                <div style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      fontSize: "0.65rem",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "var(--amber)",
                      marginBottom: 4,
                    }}
                  >
                    Initiative
                  </div>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: "1.05rem",
                      letterSpacing: "-0.02em",
                      lineHeight: 1.25,
                    }}
                  >
                    {example.shortTitle}
                  </div>
                </div>

                <p
                  style={{
                    fontSize: "0.78rem",
                    color: "var(--text-muted)",
                    lineHeight: 1.55,
                    marginBottom: 14,
                  }}
                >
                  {example.summary.length > 140 ? example.summary.slice(0, 140) + "…" : example.summary}
                </p>

                <div style={{ marginBottom: 12 }}>
                  <FundingBar funding={example.funding} />
                </div>

                <div style={{ marginBottom: 14 }}>
                  <StagePills stages={example.stages} limit={2} />
                </div>

                {/* What you get in this dossier */}
                <div
                  style={{
                    borderTop: "1px solid var(--border)",
                    paddingTop: 12,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "6px 12px",
                  }}
                >
                  {[
                    { icon: "🔍", label: `${exampleClaims.length} claims`, sub: `${exampleVerified} supported` },
                    { icon: "📋", label: `${ds.milestones.filter((m) => m.initiativeId === example.id).length} milestones`, sub: "X-Ray breakdown" },
                    { icon: "📅", label: `${exampleChanges} changes`, sub: "Revision diffs" },
                    { icon: "🔗", label: "Onchain proof", sub: "Tx verified" },
                  ].map((item) => (
                    <div key={item.label} style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
                      <span style={{ fontSize: "0.75rem", marginTop: 1 }}>{item.icon}</span>
                      <div>
                        <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text)" }}>
                          {item.label}
                        </div>
                        <div style={{ fontSize: "0.68rem", color: "var(--text-faint)" }}>{item.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: 14,
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: "var(--amber)",
                    letterSpacing: "-0.01em",
                  }}
                >
                  Open full dossier →
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* ── COHORT STATS STRIP ───────────────────────────────────────────── */}
        <section style={{ borderBottom: "1px solid var(--border-soft)", background: "var(--bg-raised)" }}>
          <div
            className="page-wrap"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0,
              overflow: "hidden",
            }}
          >
            {[
              { val: initiatives.length.toString(), label: "Ballot initiatives", color: "var(--amber)" },
              { val: formatUsd(totalGoal, { compact: true }), label: "Total requested", color: "var(--text)" },
              { val: formatUsd(totalRaised, { compact: true }), label: "Officially raised", color: "var(--teal)" },
              { val: formatUsd(totalGoal - totalRaised, { compact: true }), label: "Still unfunded", color: "var(--red)" },
              { val: claims.length.toString(), label: "Claims extracted", color: "var(--text)" },
              { val: verifiedClaims.toString(), label: "Claims supported", color: "var(--green)" },
              { val: revisions.length.toString(), label: "Proposal revisions", color: "var(--purple)" },
              { val: `${overlaps + complements}`, label: "Relationships mapped", color: "var(--text)" },
            ].map((s, i) => (
              <div
                key={s.label}
                style={{
                  flex: "1 1 140px",
                  padding: "18px 20px",
                  borderRight: i < 7 ? "1px solid var(--border)" : undefined,
                }}
              >
                <div
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    lineHeight: 1,
                    color: s.color,
                    marginBottom: 4,
                  }}
                >
                  {s.val}
                </div>
                <div style={{ fontSize: "0.68rem", color: "var(--text-faint)", letterSpacing: "0.02em" }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── UNIQUE FEATURES ──────────────────────────────────────────────── */}
        <section style={{ borderBottom: "1px solid var(--border-soft)" }}>
          <div className="page-wrap" style={{ paddingTop: 64, paddingBottom: 64 }}>
            <div style={{ marginBottom: 36 }}>
              <div
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--teal)",
                  marginBottom: 10,
                }}
              >
                What you can&apos;t get on TheDAO
              </div>
              <h2
                style={{
                  fontSize: "1.6rem",
                  fontWeight: 800,
                  letterSpacing: "-0.025em",
                  lineHeight: 1.2,
                  maxWidth: 520,
                }}
              >
                Six features that change how you evaluate a ballot
              </h2>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 1,
                background: "var(--border)",
                border: "1px solid var(--border)",
                borderRadius: "var(--r)",
                overflow: "hidden",
              }}
            >
              {[
                {
                  icon: "⟶",
                  color: "var(--amber)",
                  title: "Proposal Revision Diff",
                  badge: "Exclusive",
                  badgeClass: "badge-amber",
                  body: "Every revision to the proposal text is diffed word-by-word. See exactly what changed between v1 and v14 — which milestones were reworded, which sections were added.",
                  link: `/initiative/${example.slug}`,
                  linkLabel: "See a diff →",
                },
                {
                  icon: "◎",
                  color: "var(--teal)",
                  title: "Evidence Trail",
                  badge: "Exclusive",
                  badgeClass: "badge-teal",
                  body: `${claims.length} claims extracted from proposal text. Each one graded: independently verified, partially supported, unverifiable, or contradicted — with a direct link to the proof.`,
                  link: `/initiative/${example.slug}`,
                  linkLabel: "See evidence →",
                },
                {
                  icon: "⬡",
                  color: "var(--purple)",
                  title: "Overlap & Complement Map",
                  badge: "Exclusive",
                  badgeClass: "badge-purple",
                  body: `${overlaps} pairs of initiatives that do similar things. ${complements} pairs that reinforce each other. Understand which combinations create coverage gaps before you vote.`,
                  link: "/explore",
                  linkLabel: "Open map →",
                },
                {
                  icon: "▦",
                  color: "var(--green)",
                  title: "Coverage Heatmap",
                  badge: "Exclusive",
                  badgeClass: "badge-green",
                  body: "Visualise which of the 11 Ethereum security lifecycle stages are funded, which are over-represented, and where the gaps are — across the entire cohort at once.",
                  link: "/explore",
                  linkLabel: "See heatmap →",
                },
                {
                  icon: "✦",
                  color: "var(--red)",
                  title: "Milestone X-Ray",
                  badge: null,
                  badgeClass: null,
                  body: "Every milestone broken down: amount, adoption flag (paid only on third-party uptake), completion status and auto-generated reviewer questions — things the ballot UI buries.",
                  link: `/initiative/${example.slug}`,
                  linkLabel: "See milestones →",
                },
                {
                  icon: "⛓",
                  color: "var(--orange)",
                  title: "Onchain Verification",
                  badge: null,
                  badgeClass: null,
                  body: "Official donation transactions are verified against eth_getTransactionReceipt. If a Safe balance doesn't match the stated amount, it's flagged — not silently accepted.",
                  link: `/initiative/${example.slug}`,
                  linkLabel: "See funding →",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  style={{
                    background: "var(--bg-panel)",
                    padding: "24px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span
                      style={{
                        fontSize: "1.1rem",
                        color: f.color,
                        fontWeight: 300,
                        lineHeight: 1,
                        fontFamily: "monospace",
                      }}
                    >
                      {f.icon}
                    </span>
                    <span style={{ fontWeight: 700, fontSize: "0.9rem", letterSpacing: "-0.01em" }}>{f.title}</span>
                    {f.badge && (
                      <span className={`badge ${f.badgeClass}`} style={{ marginLeft: "auto" }}>
                        {f.badge}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.6, flexGrow: 1 }}>
                    {f.body}
                  </p>
                  <a
                    href={f.link}
                    style={{ fontSize: "0.78rem", fontWeight: 700, color: f.color, textDecoration: "none" }}
                  >
                    {f.linkLabel}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── RECENT INITIATIVES PREVIEW ───────────────────────────────────── */}
        <section style={{ borderBottom: "1px solid var(--border-soft)" }}>
          <div className="page-wrap" style={{ paddingTop: 56, paddingBottom: 56 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 24,
                gap: 16,
              }}
            >
              <h2
                style={{ fontSize: "1.1rem", fontWeight: 800, letterSpacing: "-0.02em" }}
              >
                Sample from the cohort
              </h2>
              <Link
                href="/initiatives"
                style={{ fontSize: "0.8rem", color: "var(--amber)", fontWeight: 600 }}
              >
                Browse all {initiatives.length} →
              </Link>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 10,
              }}
            >
              {initiatives.slice(0, 3).map((ini) => {
                const iniClaims = claims.filter((c) => c.initiativeId === ini.id);
                const iniVerified = iniClaims.filter(
                  (c) => c.status === "independently_verified" || c.status === "partially_supported",
                ).length;
                return (
                  <a
                    key={ini.id}
                    href={`/initiative/${ini.slug}`}
                    className="card card-hover"
                    style={{ display: "block", padding: "18px", textDecoration: "none" }}
                  >
                    <div style={{ fontWeight: 700, fontSize: "0.9rem", letterSpacing: "-0.01em", marginBottom: 6 }}>
                      {ini.shortTitle}
                    </div>
                    <p
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                        lineHeight: 1.5,
                        marginBottom: 12,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {ini.summary}
                    </p>
                    <div style={{ marginBottom: 10 }}>
                      <FundingBar funding={ini.funding} />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: "0.68rem",
                        color: "var(--text-faint)",
                      }}
                    >
                      <StagePills stages={ini.stages} limit={1} />
                      <span>
                        {iniVerified}/{iniClaims.length} claims verified
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── COMMUNITY ASK ────────────────────────────────────────────────── */}
        <section>
          <div className="page-wrap" style={{ paddingTop: 64, paddingBottom: 64 }}>
            <CommunityAsk />
          </div>
        </section>
      </main>

      <SiteFooter />

      <style>{`
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 700px) {
          .feature-grid { grid-template-columns: 1fr !important; }
          .preview-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}
