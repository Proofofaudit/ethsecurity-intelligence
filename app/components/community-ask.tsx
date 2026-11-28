import { THEDAO_INITIATIVE_URL } from "./site-layout";

// TheDAO initiative URL — also link to the details section
const THEDAO_DETAILS_URL = `${THEDAO_INITIATIVE_URL}#details`;

export function CommunityAsk({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div
        style={{
          background: "var(--bg-raised)",
          border: "1px solid var(--border)",
          borderRadius: "var(--r)",
          padding: "16px 20px",
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.88rem", marginBottom: 3 }}>
            Was this dossier useful?
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", maxWidth: 420 }}>
            👍 Useful → <strong style={{ color: "var(--text)" }}>Like on TheDAO</strong> so we know to keep building.
            {" "}👎 Not useful → <strong style={{ color: "var(--text)" }}>Leave a comment</strong> so we fix what matters.
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <a
            href={THEDAO_INITIATIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={btnPrimary}
          >
            Like on TheDAO ↗
          </a>
          <a
            href={`${THEDAO_INITIATIVE_URL}#comments`}
            target="_blank"
            rel="noopener noreferrer"
            style={btnSecondary}
          >
            Comment ↗
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: 680,
        margin: "0 auto",
      }}
    >
      {/* Top rule */}
      <div
        style={{
          borderTop: "2px solid var(--amber)",
          marginBottom: 28,
        }}
      />

      {/* Heading */}
      <div
        style={{
          fontSize: "0.65rem",
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--amber)",
          marginBottom: 10,
        }}
      >
        A quick ask — 10 seconds of your time
      </div>

      <h2
        style={{
          fontSize: "1.4rem",
          fontWeight: 800,
          letterSpacing: "-0.025em",
          lineHeight: 1.25,
          marginBottom: 20,
          maxWidth: 540,
        }}
      >
        If this helped you evaluate an initiative —
        <br />
        <span style={{ color: "var(--amber)" }}>like it on TheDAO.</span>
        {" "}If it didn&apos;t —
        <br />
        <span style={{ color: "var(--teal)" }}>comment so we know what&apos;s broken.</span>
      </h2>

      <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", lineHeight: 1.65, marginBottom: 24, maxWidth: 560 }}>
        This platform is itself a TheDAO Security Fund initiative.
        A <strong style={{ color: "var(--text)" }}>Like</strong> signals there&apos;s demand and takes 10 seconds.
        A <strong style={{ color: "var(--text)" }}>comment</strong> about what was missing or wrong is even more
        valuable — it tells us exactly what to build next.
        No wallet required to comment.
      </p>

      {/* Two-column action block */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 10,
          marginBottom: 20,
        }}
      >
        {/* Like card */}
        <a
          href={THEDAO_INITIATIVE_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block",
            padding: "18px 20px",
            borderRadius: "var(--r)",
            background: "var(--amber-bg)",
            border: "1px solid var(--amber-border)",
            textDecoration: "none",
          }}
        >
          <div
            style={{
              fontSize: "1.4rem",
              marginBottom: 6,
              lineHeight: 1,
            }}
          >
            👍
          </div>
          <div
            style={{
              fontWeight: 800,
              fontSize: "0.95rem",
              color: "var(--amber)",
              marginBottom: 4,
              letterSpacing: "-0.01em",
            }}
          >
            Like on TheDAO ↗
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            If the dossiers helped you evaluate — a like signals demand for independent research.
          </div>
        </a>

        {/* Comment card */}
        <a
          href={`${THEDAO_INITIATIVE_URL}#comments`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "block",
            padding: "18px 20px",
            borderRadius: "var(--r)",
            background: "var(--bg-panel)",
            border: "1px solid var(--border)",
            textDecoration: "none",
          }}
        >
          <div
            style={{
              fontSize: "1.4rem",
              marginBottom: 6,
              lineHeight: 1,
            }}
          >
            💬
          </div>
          <div
            style={{
              fontWeight: 800,
              fontSize: "0.95rem",
              color: "var(--teal)",
              marginBottom: 4,
              letterSpacing: "-0.01em",
            }}
          >
            Comment on TheDAO ↗
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
            Something was missing or wrong? Tell us — we build based on badge-holder feedback.
          </div>
        </a>
      </div>

      {/* Footer note + link to full initiative details */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid var(--border)",
          paddingTop: 14,
        }}
      >
        <span style={{ fontSize: "0.72rem", color: "var(--text-faint)", lineHeight: 1.5 }}>
          No wallet required to comment · Full proposal text, funding status and methodology on TheDAO
        </span>
        <a
          href={THEDAO_DETAILS_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: "0.75rem",
            fontWeight: 600,
            color: "var(--amber)",
            whiteSpace: "nowrap",
          }}
        >
          View our initiative details ↗
        </a>
      </div>
    </div>
  );
}

const btnPrimary: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "8px 16px",
  borderRadius: "var(--r)",
  background: "var(--amber-bg)",
  color: "var(--amber)",
  fontSize: "0.82rem",
  fontWeight: 700,
  textDecoration: "none",
  letterSpacing: "-0.01em",
  border: "1px solid var(--amber-border)",
};

const btnSecondary: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "8px 16px",
  borderRadius: "var(--r)",
  background: "var(--bg-hover)",
  color: "var(--text-muted)",
  fontSize: "0.82rem",
  fontWeight: 600,
  textDecoration: "none",
  letterSpacing: "-0.01em",
  border: "1px solid var(--border)",
};
