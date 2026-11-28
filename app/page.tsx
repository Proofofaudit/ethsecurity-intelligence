import { getDataset } from "@/lib/data";
import { formatUsd } from "@/lib/util/money";
import { SiteHeader, SiteFooter, THEDAO_INITIATIVE_URL } from "./components/site-layout";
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

  // Top 3 by funding goal for preview
  const previewInitiatives = [...initiatives]
    .sort((a, b) => b.funding.goalCents - a.funding.goalCents)
    .slice(0, 3);

  return (
    <>
      <SiteHeader />

      <main>

        {/* ── WHAT IS THIS — above the fold, first thing seen ─────────── */}
        <section
          style={{
            borderBottom: "1px solid var(--border-soft)",
            background: "var(--bg-raised)",
          }}
        >
          <div
            className="page-wrap"
            style={{ paddingTop: 20, paddingBottom: 20 }}
          >
            <div
              style={{
                background: "var(--bg-panel)",
                border: "1px solid var(--border)",
                borderRadius: "var(--r)",
                padding: "16px 20px",
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "var(--amber)",
                  flexShrink: 0,
                  letterSpacing: "-0.01em",
                }}
              >
                What is this?
              </span>
              <span style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                TheDAO Security Fund has {initiatives.length} initiatives requesting funding to improve Ethereum security.
                This site gives badge-holders the deeper research TheDAO&apos;s own site can&apos;t show:{" "}
                <strong style={{ color: "var(--text)" }}>claim verification, proposal diffs, overlap detection, and onchain funding checks.</strong>
              </span>
              <a
                href={THEDAO_INITIATIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  marginLeft: "auto",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "var(--amber)",
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                }}
              >
                About this project ↗
              </a>
            </div>
          </div>
        </section>

        {/* ── HERO ─────────────────────────────────────────────────────────── */}
        <section
          style={{
            borderBottom: "1px solid var(--border-soft)",
            background:
              "radial-gradient(ellipse 70% 50% at 60% 50%, rgba(245,158,11,0.05) 0%, transparent 70%)",
          }}
        >
          <div
            className="page-wrap hero-grid"
            style={{
              paddingTop: 56,
              paddingBottom: 56,
              display: "grid",
              gridTemplateColumns: "1fr 380px",
              gap: 48,
              alignItems: "center",
            }}
          >
            {/* Left — headline + CTAs */}
            <div>
              {/* Category label */}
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
                  marginBottom: 18,
                  padding: "3px 10px",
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
                  }}
                />
                Independent Research · Badge-holder tool
              </div>

              {/* Main headline */}
              <h1
                style={{
                  fontSize: "clamp(1.9rem, 4.5vw, 3rem)",
                  fontWeight: 900,
                  letterSpacing: "-0.035em",
                  lineHeight: 1.1,
                  marginBottom: 18,
                  color: "var(--text)",
                }}
              >
                Know exactly what
                <br />
                <span
                  style={{
                    color: "var(--amber)",
                  }}
                >
                  you&apos;re voting for.
                </span>
              </h1>

              {/* Subtitle — simple and plain */}
              <p
                style={{
                  fontSize: "1rem",
                  lineHeight: 1.65,
                  color: "var(--text-muted)",
                  maxWidth: 480,
                  marginBottom: 28,
                }}
              >
                Every claim traced to its source. Every proposal revision diffed.
                Every funding dollar verified onchain.
                Built so badge-holders can decide — not guess.
              </p>

              {/* Primary CTA — browse. Single dominant action. */}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                <Link
                  href="/initiatives"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "13px 26px",
                    borderRadius: "var(--r)",
                    background: "var(--amber)",
                    color: "#000",
                    fontSize: "0.95rem",
                    fontWeight: 800,
                    textDecoration: "none",
                    letterSpacing: "-0.02em",
                  }}
                >
                  Browse all {initiatives.length} initiatives →
                </Link>
                <Link
                  href="/for-me"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "13px 20px",
                    borderRadius: "var(--r)",
                    background: "transparent",
                    color: "var(--teal)",
                    fontSize: "0.9rem",
                    fontWeight: 700,
                    textDecoration: "none",
                    border: "1px solid var(--teal-border)",
                  }}
                >
                  Personalised suggestions →
                </Link>
              </div>

              {/* Data freshness */}
              <div style={{ marginTop: 20, fontSize: "0.72rem", color: "var(--text-faint)" }}>
                Data updated {updatedDate} · Methodology v{ds.meta.methodologyVersion}
              </div>
            </div>

            {/* Right — example dossier preview card */}
            <div>
              <div
                style={{
                  fontSize: "0.63rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--text-faint)",
                  marginBottom: 8,
                }}
              >
                Example dossier — {example.shortTitle}
              </div>
              <a
                href={`/initiative/${example.slug}`}
                className="card"
                style={{
                  display: "block",
                  padding: "18px",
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
                    background: "var(--amber)",
                  }}
                />

                <div
                  style={{
                    fontWeight: 800,
                    fontSize: "0.95rem",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.3,
                    marginBottom: 8,
                  }}
                >
                  {example.shortTitle}
                </div>

                <p
                  style={{
                    fontSize: "0.78rem",
                    color: "var(--text-muted)",
                    lineHeight: 1.55,
                    marginBottom: 12,
                  }}
                >
                  {example.summary.length > 120 ? example.summary.slice(0, 120) + "…" : example.summary}
                </p>

                <div style={{ marginBottom: 10 }}>
                  <FundingBar funding={example.funding} />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <StagePills stages={example.stages} limit={2} />
                </div>

                {/* What you get in this dossier */}
                <div
                  style={{
                    borderTop: "1px solid var(--border)",
                    paddingTop: 10,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "5px 10px",
                  }}
                >
                  {[
                    { label: `${exampleClaims.length} claims`, sub: `${exampleVerified} verified` },
                    { label: `${ds.milestones.filter((m) => m.initiativeId === example.id).length} milestones`, sub: "X-Ray view" },
                    { label: `${exampleChanges} changes`, sub: "Revision diffs" },
                    { label: "Onchain proof", sub: "Tx verified" },
                  ].map((item) => (
                    <div key={item.label}>
                      <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text)" }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: "0.68rem", color: "var(--text-faint)" }}>{item.sub}</div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: 12,
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: "var(--amber)",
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
              { val: formatUsd(totalGoal - totalRaised, { compact: true }), label: "Unfunded gap", color: "var(--red)" },
              { val: claims.length.toString(), label: "Claims extracted", color: "var(--text)" },
              { val: verifiedClaims.toString(), label: "Claims verified", color: "var(--green)" },
              { val: revisions.length.toString(), label: "Proposal revisions", color: "var(--purple)" },
              { val: `${overlaps}+${complements}`, label: "Overlaps · Complements", color: "var(--text)" },
            ].map((s, i) => (
              <div
                key={s.label}
                style={{
                  flex: "1 1 130px",
                  padding: "16px 18px",
                  borderRight: i < 7 ? "1px solid var(--border)" : undefined,
                }}
              >
                <div
                  style={{
                    fontSize: "1.4rem",
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    lineHeight: 1,
                    color: s.color,
                    marginBottom: 4,
                  }}
                >
                  {s.val}
                </div>
                <div style={{ fontSize: "0.68rem", color: "var(--text-faint)", letterSpacing: "0.01em" }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── WHAT THIS SITE DOES — explicit explainer ─────────────────── */}
        <section style={{ borderBottom: "1px solid var(--border-soft)" }}>
          <div className="page-wrap" style={{ paddingTop: 56, paddingBottom: 56 }}>

            <div style={{ marginBottom: 32 }}>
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
                Features you can&apos;t get on TheDAO&apos;s site
              </div>
              <h2
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 800,
                  letterSpacing: "-0.025em",
                  lineHeight: 1.2,
                  maxWidth: 560,
                }}
              >
                Six tools that give you the full picture before you vote
              </h2>
            </div>

            <div
              className="feature-grid"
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
                  color: "var(--amber)",
                  title: "Proposal Revision Diff",
                  badge: "Exclusive",
                  badgeClass: "badge-amber",
                  body: "Every revision to the proposal text is diffed word-by-word. See exactly what changed between v1 and the latest — which milestones were reworded, which sections added.",
                  link: `/initiative/${example.slug}`,
                  linkLabel: "See a diff →",
                },
                {
                  color: "var(--teal)",
                  title: "Evidence Trail",
                  badge: "Exclusive",
                  badgeClass: "badge-teal",
                  body: `${claims.length} claims extracted from proposal text, each graded: independently verified, partially supported, unverifiable, or contradicted — with a direct link to the proof.`,
                  link: `/initiative/${example.slug}`,
                  linkLabel: "See evidence →",
                },
                {
                  color: "var(--purple)",
                  title: "Overlap & Complement Map",
                  badge: "Exclusive",
                  badgeClass: "badge-purple",
                  body: `${overlaps} pairs of initiatives doing similar things. ${complements} pairs that reinforce each other. Know which combinations create coverage gaps before you vote.`,
                  link: "/explore",
                  linkLabel: "Open map →",
                },
                {
                  color: "var(--green)",
                  title: "Coverage Heatmap",
                  badge: "Exclusive",
                  badgeClass: "badge-green",
                  body: "Which of the 11 Ethereum security lifecycle stages are funded, which are over-represented, where the gaps are — across the entire cohort at once.",
                  link: "/explore",
                  linkLabel: "See heatmap →",
                },
                {
                  color: "var(--orange)",
                  title: "Milestone X-Ray",
                  badge: null,
                  badgeClass: null,
                  body: "Every milestone broken down: amount, adoption flag (paid only on third-party uptake), completion status and auto-generated reviewer questions — things the ballot UI buries.",
                  link: `/initiative/${example.slug}`,
                  linkLabel: "See milestones →",
                },
                {
                  color: "var(--red)",
                  title: "Onchain Verification",
                  badge: null,
                  badgeClass: null,
                  body: "Official donation transactions verified against eth_getTransactionReceipt. If a Safe balance doesn't match the stated amount, it's flagged — not silently accepted.",
                  link: `/initiative/${example.slug}`,
                  linkLabel: "See funding →",
                },
              ].map((f) => (
                <div
                  key={f.title}
                  style={{
                    background: "var(--bg-panel)",
                    padding: "22px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span
                      style={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: f.color,
                        flexShrink: 0,
                      }}
                    />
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

        {/* ── SAMPLE INITIATIVES PREVIEW ───────────────────────────────────── */}
        <section style={{ borderBottom: "1px solid var(--border-soft)" }}>
          <div className="page-wrap" style={{ paddingTop: 48, paddingBottom: 48 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 20,
                gap: 16,
              }}
            >
              <h2 style={{ fontSize: "1rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
                Largest initiatives by goal
              </h2>
              <Link
                href="/initiatives"
                style={{ fontSize: "0.8rem", color: "var(--amber)", fontWeight: 600 }}
              >
                Browse all {initiatives.length} →
              </Link>
            </div>

            <div
              className="preview-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 10,
              }}
            >
              {previewInitiatives.map((ini) => {
                const iniClaims = claims.filter((c) => c.initiativeId === ini.id);
                const iniVerified = iniClaims.filter(
                  (c) => c.status === "independently_verified" || c.status === "partially_supported",
                ).length;
                return (
                  <a
                    key={ini.id}
                    href={`/initiative/${ini.slug}`}
                    className="card card-hover"
                    style={{ display: "block", padding: "16px", textDecoration: "none" }}
                  >
                    <div style={{ fontWeight: 700, fontSize: "0.88rem", letterSpacing: "-0.01em", marginBottom: 5, lineHeight: 1.3 }}>
                      {ini.shortTitle}
                    </div>
                    <p
                      style={{
                        fontSize: "0.76rem",
                        color: "var(--text-muted)",
                        lineHeight: 1.5,
                        marginBottom: 10,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {ini.summary}
                    </p>
                    <div style={{ marginBottom: 8 }}>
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
                        {iniVerified}/{iniClaims.length} claims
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
          <div className="page-wrap" style={{ paddingTop: 56, paddingBottom: 72 }}>
            <CommunityAsk />
          </div>
        </section>

      </main>

      <SiteFooter />

      <style>{`
        @media (max-width: 860px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .hero-grid > div:last-child { display: none; }
        }
        @media (max-width: 720px) {
          .feature-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 540px) {
          .feature-grid { grid-template-columns: 1fr !important; }
          .preview-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}
