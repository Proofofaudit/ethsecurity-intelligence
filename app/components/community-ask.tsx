import { THEDAO_INITIATIVE_URL } from "./layout";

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
          <div style={{ fontWeight: 600, fontSize: "0.88rem", marginBottom: 3 }}>
            Was this dossier useful?
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", maxWidth: 420 }}>
            Like our initiative on TheDAO if it helped — or leave a comment if it didn&apos;t, so we build
            what badge-holders actually need.
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <a
            href={THEDAO_INITIATIVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={btnPrimary}
          >
            👍 Like on TheDAO
          </a>
          <a
            href={`${THEDAO_INITIATIVE_URL}#comments`}
            target="_blank"
            rel="noopener noreferrer"
            style={btnSecondary}
          >
            💬 Comment
          </a>
        </div>
      </div>
    );
  }

  return (
    <section
      style={{
        background: "var(--bg-raised)",
        border: "1px solid var(--border)",
        borderRadius: "var(--r-lg)",
        padding: "36px 40px",
        maxWidth: 640,
        margin: "0 auto",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle amber line top */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: "linear-gradient(90deg, var(--amber-dim), var(--amber), var(--amber-dim))",
        }}
      />

      <div
        style={{
          fontSize: "0.68rem",
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "var(--amber)",
          marginBottom: 12,
        }}
      >
        Does this exist for you?
      </div>

      <h2 style={{ fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.3, marginBottom: 12 }}>
        Tell us — so we build what badge-holders actually need
      </h2>

      <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", lineHeight: 1.65, marginBottom: 24 }}>
        This platform is itself a TheDAO Security Fund initiative. If the dossiers helped you evaluate an initiative,
        hitting <strong style={{ color: "var(--text)" }}>Like</strong> on TheDAO takes 10 seconds and signals there&apos;s
        demand. If something was missing or wrong, a{" "}
        <strong style={{ color: "var(--text)" }}>comment</strong> is even more valuable — it tells us exactly what to fix.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
        <a href={THEDAO_INITIATIVE_URL} target="_blank" rel="noopener noreferrer" style={btnPrimary}>
          <span>👍</span> Like the initiative on TheDAO
        </a>
        <a href={`${THEDAO_INITIATIVE_URL}#comments`} target="_blank" rel="noopener noreferrer" style={btnSecondary}>
          <span>💬</span> Leave a comment on what to improve
        </a>
      </div>

      <div
        style={{
          borderTop: "1px solid var(--border)",
          paddingTop: 14,
          fontSize: "0.72rem",
          color: "var(--text-faint)",
          lineHeight: 1.5,
        }}
      >
        No wallet required to comment. The TheDAO page has the full proposal text, funding status and links to this methodology.
      </div>
    </section>
  );
}

const btnPrimary: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "9px 18px",
  borderRadius: "var(--r)",
  background: "var(--teal-dim)",
  color: "#fff",
  fontSize: "0.85rem",
  fontWeight: 700,
  textDecoration: "none",
  letterSpacing: "-0.01em",
  border: "1px solid transparent",
};

const btnSecondary: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  padding: "9px 18px",
  borderRadius: "var(--r)",
  background: "var(--bg-hover)",
  color: "var(--text-muted)",
  fontSize: "0.85rem",
  fontWeight: 600,
  textDecoration: "none",
  letterSpacing: "-0.01em",
  border: "1px solid var(--border)",
};
