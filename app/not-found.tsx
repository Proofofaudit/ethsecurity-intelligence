import Link from "next/link";
import { SiteHeader, SiteFooter } from "./components/site-layout";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        style={{
          maxWidth: 420,
          margin: "80px auto",
          padding: "0 24px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "var(--bg-raised)",
            border: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
            fontSize: "1.4rem",
          }}
        >
          🛡️
        </div>
        <h1 style={{ fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.025em", marginBottom: 8 }}>
          Not found
        </h1>
        <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", marginBottom: 24, lineHeight: 1.6 }}>
          That initiative slug or page doesn&apos;t exist in this dataset.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <Link
            href="/initiatives"
            style={{
              padding: "9px 18px",
              borderRadius: "var(--r)",
              background: "var(--amber-dim)",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.875rem",
              textDecoration: "none",
              border: "1px solid var(--amber-border)",
            }}
          >
            Browse initiatives
          </Link>
          <Link
            href="/"
            style={{
              padding: "9px 18px",
              borderRadius: "var(--r)",
              background: "var(--bg-raised)",
              border: "1px solid var(--border)",
              color: "var(--text-muted)",
              fontWeight: 600,
              fontSize: "0.875rem",
              textDecoration: "none",
            }}
          >
            Home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
