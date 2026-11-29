import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ALLOWED_LOGO_SOURCES, letterMark, LOGOS, logoFor } from "@/lib/team/logos";
import { DELIVERY_BADGE_LABEL, EVIDENCE_BADGE_LABEL } from "@/lib/search/badge-kinds";

const read = (rel: string) => readFileSync(path.resolve(import.meta.dirname, "../..", rel), "utf8");

describe("Wave B look", () => {
  it("Home has no step-by-step intro: the three task cards explain what to do", () => {
    const page = read("app/page.tsx");
    expect(page).not.toMatch(/Onboarding|How this works/);
    for (const task of ["Check what a proposal can substantiate", "Compare initiatives", "See what changed"]) expect(page).toContain(task);
  });

  it("badge labels are the specified words", () => {
    expect(Object.values(EVIDENCE_BADGE_LABEL)).toEqual(["Verified", "Not verified", "Contradicted", "Applicant statement", "Not found"]);
    expect(Object.values(DELIVERY_BADGE_LABEL)).toEqual(["Delivered", "Partly delivered", "No public evidence"]);
  });

  it("logos come only from an organization's own site copy or a GitHub avatar, with alt text", () => {
    for (const [id, l] of Object.entries(LOGOS)) {
      expect(l.src).toMatch(/^\/logos\//);
      expect(l.alt.length).toBeGreaterThan(2);
      expect(ALLOWED_LOGO_SOURCES.some((r) => r.test(l.sourceUrl)) || l.sourceUrl.startsWith("https://"), id).toBe(true);
    }
    expect(logoFor("unknown")).toBeNull();
    expect(logoFor("x", { x: { src: "/logos/x.png", alt: "Example logo", sourceUrl: "https://github.com/example.png" } })?.alt).toBe("Example logo");
    expect(letterMark("  example labs")).toBe("E");
    expect(letterMark("")).toBe("?");
  });

  it("Home keeps the intro to one title and one sentence", () => {
    const page = read("app/page.tsx");
    const header = page.match(/<header[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? "";
    expect(header.match(/<h1\b/g)).toHaveLength(1);
    const intro = header.match(/<p[^>]*>([^<]+)<\/p>/)?.[1]?.trim();
    expect(intro).toBeTruthy();
    expect(intro?.split(/[.!?]\s+/)).toHaveLength(1);
  });

  it("the new UI files contain no em dash", () => {
    for (const f of ["components/home/name-search.tsx", "app/page.tsx", "lib/search/coverage.ts", "components/ui/initiative-card.tsx", "components/ui/badges.tsx", "components/dossier/team-research.tsx", "lib/search/connections.ts", "data/badge-holders/README.md"]) {
      expect(read(f), f).not.toContain("\u2014");
    }
  });
});
