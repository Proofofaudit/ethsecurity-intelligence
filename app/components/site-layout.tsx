import Link from "next/link";

export const THEDAO_INITIATIVE_URL =
  "https://initiatives.thedao.fund/initiative/eth-security-intelligence-independent-research";

// ─── Logo mark (shield with checkmark) ───────────────────────────────────────
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 3L5 8V16c0 6.627 4.925 12.822 11 14.4C22.075 28.822 27 22.627 27 16V8L16 3Z"
        fill="rgba(245,158,11,0.12)"
        stroke="#f59e0b"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 16.5l3 3 6-6"
        stroke="#2dd4bf"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header
      style={{
        background: "rgba(13,15,17,0.92)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--border-soft)",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        className="page-wrap"
        style={{
          height: 52,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 9, flexShrink: 0 }}>
          <LogoMark size={24} />
          <div>
            <div
              style={{
                fontWeight: 800,
                fontSize: "0.88rem",
                letterSpacing: "-0.02em",
                color: "var(--text)",
                lineHeight: 1.1,
              }}
            >
              ETH Security Intelligence
            </div>
            <div
              style={{
                fontWeight: 500,
                fontSize: "0.63rem",
                letterSpacing: "0.04em",
                color: "var(--text-faint)",
                lineHeight: 1,
                marginTop: 1,
              }}
            >
              Independent research on TheDAO Security Fund
            </div>
          </div>
        </Link>

        {/* Nav */}
        <nav style={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Link href="/initiatives" style={navLinkStyle}>Browse</Link>
          <Link href="/for-me" style={navLinkStyle}>For Me</Link>
          <Link href="/explore" style={navLinkStyle}>Explore</Link>
          <Link href="/methodology" style={navLinkStyle}>Methodology</Link>
          <a
            href={THEDAO_INITIATIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              marginLeft: 10,
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "#000",
              padding: "5px 12px",
              borderRadius: 20,
              background: "var(--amber)",
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
            }}
          >
            Support on TheDAO ↗
          </a>
        </nav>
      </div>
    </header>
  );
}

const navLinkStyle: React.CSSProperties = {
  fontSize: "0.82rem",
  fontWeight: 500,
  color: "var(--text-muted)",
  padding: "5px 10px",
  borderRadius: "var(--r-sm)",
  transition: "color 0.15s",
};

export function SiteFooter() {
  return (
    <footer
      style={{
        borderTop: "1px solid var(--border-soft)",
        background: "var(--bg-raised)",
        marginTop: 80,
      }}
    >
      <div
        className="page-wrap"
        style={{
          padding: "32px 0",
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: 32,
          alignItems: "start",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <LogoMark size={20} />
            <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text)" }}>
              ETH Security Intelligence
            </span>
          </div>
          <p style={{ fontSize: "0.78rem", color: "var(--text-faint)", maxWidth: 400, lineHeight: 1.6 }}>
            Independent, methodology-based research on TheDAO Security Fund ballot initiatives.
            Not affiliated with TheDAO or the Ethereum Foundation.
            All data from the official TheDAO API and public sources.
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
          {[
            { label: "Browse initiatives", href: "/initiatives", external: false },
            { label: "For Me — personalised suggestions", href: "/for-me", external: false },
            { label: "Explore — overlap & heatmap", href: "/explore", external: false },
            { label: "Methodology", href: "/methodology", external: false },
            { label: "Our TheDAO initiative ↗", href: THEDAO_INITIATIVE_URL, external: true },
          ].map(({ label, href, external }) =>
            external ? (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: "0.78rem", color: "var(--amber)" }}
              >
                {label}
              </a>
            ) : (
              <Link
                key={href}
                href={href}
                style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}
              >
                {label}
              </Link>
            )
          )}
        </div>
      </div>
    </footer>
  );
}

export function DisclosureBanner() {
  return (
    <div
      role="note"
      style={{
        background: "var(--amber-bg)",
        border: "1px solid var(--amber-border)",
        borderRadius: "var(--r-sm)",
        color: "var(--amber)",
        fontSize: "0.76rem",
        lineHeight: 1.5,
        padding: "8px 14px",
        display: "flex",
        gap: 8,
        alignItems: "flex-start",
      }}
    >
      <span style={{ flexShrink: 0, marginTop: 1 }}>⚑</span>
      <span>
        <strong>Independent research · Not voting advice</strong> — All data from the official
        TheDAO API and public sources. Classifications are rule-based and labelled as such.
        Verify claims against primary sources before voting.
      </span>
    </div>
  );
}
