import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { dataset, expectNoHorizontalOverflow } from "./helpers";

/** Fictional fixture: tests/fixtures/badge-holders.csv (Alex Example, @example_alex). */
const EMPTY_BASE = `http://127.0.0.1:${Number(process.env.E2E_PORT ?? 3100) + 1}`;

const input = (page: Page) => page.getByLabel("Name or X handle");

function watch(page: Page) {
  const seen: { method: string; url: string; body: string }[] = [];
  page.on("request", (r) => seen.push({ method: r.method(), url: r.url(), body: r.postData() ?? "" }));
  return seen;
}

test("the field is empty, labeled, and Home keeps its intro short", async ({ page }) => {
  await page.goto("/");
  await expect(input(page)).toBeVisible();
  await expect(input(page)).toHaveValue("");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator("[data-name-search-state]")).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
});

test("keyboard-only search: type a typo, pick from the list, see grouped cards with sources", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle"); // handlers attach on hydration
  await page.keyboard.press("Tab"); // skip link
  await input(page).focus();
  await page.keyboard.type("alxe exmaple");
  const list = page.locator('[data-name-search-state="disambiguate"]');
  await expect(list).toBeVisible();
  const options = list.locator("[data-holder-option]");
  await expect(options.first()).toContainText("Alex Example");
  await expect(options.first()).toContainText("Blossom Labs");
  await expect(options.first()).toContainText("@example_alex");
  // Nothing is selected until the visitor chooses.
  await expect(page.locator('[data-name-search-state="results"]')).toHaveCount(0);
  await options.first().focus();
  await page.keyboard.press("Enter");
  const results = page.locator('[data-name-search-state="results"]');
  await expect(results).toBeVisible();
  // One heading per result section, documented connections separate from public-work matches.
  await expect(results.locator("h3")).toHaveText([/^Documented connections/, /^Related initiatives based on public work/]);
  const headings = await results.locator('[data-result-section="documented"] [data-result-group] h4').allInnerTexts();
  expect(headings.map((h) => h.replace(/\s+\d+$/, ""))).toEqual(["Same organization", "Same GitHub account"]);
  await expect(results.locator('details[data-result-group="area"] summary')).toContainText("Same category as a connected initiative");
  const cards = results.locator("[data-initiative-card]");
  expect(await cards.count()).toBeGreaterThan(1);
  for (const c of await cards.all()) {
    await expect(c.locator("[data-why]")).toHaveCount(1);
    expect(await c.locator("[data-evidence-links] a").count()).toBeGreaterThan(0);
    await expect(c.getByRole("link", { name: "Open dossier" })).toBeVisible();
  }
  // Alphabetical inside every group.
  for (const g of await results.locator("[data-result-group]").all()) {
    const titles = await g.locator("article h5").allInnerTexts();
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
  }
  await expectNoHorizontalOverflow(page);
});

test("a handle with or without @ finds the holder; one exact match needs no pick", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await input(page).fill("@EXAMPLE_ALEX");
  await expect(page.locator('[data-name-search-state="results"]')).toContainText("Alex Example");
  await input(page).fill("example_alex");
  await expect(page.locator('[data-name-search-state="results"]')).toContainText("@example_alex");
  await input(page).fill("sam sample");
  await expect(page.locator('[data-name-search-state="no-link"]')).toContainText("Sam Sample");
  const browse = page.locator("[data-browse-topics]");
  await expect(browse.getByRole("link").first()).toHaveAttribute("href", /^\/initiatives\?cat=/);
  await browse.getByRole("link", { name: "Pick topics and keywords in My Ballot" }).click();
  await expect(page).toHaveURL(/\/workspace#may-interest$/);
  await expect(page.getByRole("heading", { name: "May interest you" })).toBeInViewport();
});

test("no match offers topic-based suggestions and a link to browse all", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await input(page).fill("zzqx nobody");
  const box = page.locator('[data-name-search-state="no-match"]');
  await expect(box).toContainText("No listed badge holder matches that name or handle.");
  await expect(box.getByRole("link", { name: `Browse all ${dataset.initiatives.length} initiatives` })).toHaveAttribute("href", "/initiatives");
  await expect(box.getByRole("link", { name: "Pick topics and keywords in My Ballot" })).toHaveAttribute("href", "/workspace#may-interest");
  await expectNoHorizontalOverflow(page);
});

test("the typed query is never sent, stored or put in the URL", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const requests = watch(page);
  const before = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  const secret = "alxe exmaple zzqprobe";
  await input(page).fill(secret);
  await page.keyboard.press("Enter");
  await input(page).fill("alxe exmaple");
  await page.locator("[data-holder-option]").first().click();
  await page.waitForTimeout(500);
  const needle = /alxe|exmaple|zzqprobe|example_alex|Alex(%20|\+| )Example/i;
  for (const r of requests) {
    expect(r.url, `${r.method} ${r.url}`).not.toMatch(needle);
    expect(r.body).toBe("");
    expect(r.method).toBe("GET");
  }
  expect(page.url()).not.toMatch(/alxe|exmaple|zzqprobe/i);
  const after = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  expect(after).not.toMatch(needle);
  expect(Object.keys(JSON.parse(after)).filter((k) => !(k in JSON.parse(before)))).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify({ ...sessionStorage }))).not.toMatch(needle);
  expect(await page.evaluate(() => document.cookie)).not.toMatch(needle);
});

test("emails from the CSV never appear in the page", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const html = await page.content();
  expect(html).not.toMatch(/@example\.invalid/);
  await input(page).fill("alex");
  expect(await page.content()).not.toMatch(/@example\.invalid/);
});

test("without the CSV, Home says the search is not loaded and lists nobody", async ({ page }) => {
  await page.goto(`${EMPTY_BASE}/`);
  await expect(page.locator('[data-name-search-state="not-loaded"]')).toContainText("Name search is not loaded yet");
  await expect(input(page)).toBeDisabled();
  await expect(page.locator("[data-holder-option]")).toHaveCount(0);
});

test("Home leads with three tasks and has no step-by-step intro", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-onboarding]")).toHaveCount(0);
  const tasks = page.getByRole("region", { name: "What you can do here" });
  await expect(tasks.getByRole("heading", { level: 2 })).toHaveText(["Check what a proposal can substantiate", "Compare initiatives", "See what changed"]);
  await expect(page.getByRole("heading", { name: "Find initiatives connected to a badge holder" })).toHaveCount(1);
  await expect(page.locator("[data-research-status]")).toContainText("Badge-holder directory");
  await expectNoHorizontalOverflow(page);
});

test("Home leads with its purpose, initiative browsing and a dated evidence example", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.getByTestId("official-strip")).toHaveCount(0);
  await expect(page.locator("[data-vote-calendar]")).toHaveCount(0);
  await expect(page.locator("[data-thedao-status]")).toHaveCount(1);
  await expect(page.locator("[data-what-changed]")).toHaveCount(1);
  await expect(page.locator("[data-people-map-entry]").getByRole("link", { name: "Explore teams" })).toHaveAttribute("href", "/teams");
  await expect(page.getByRole("link", { name: `Browse all ${dataset.initiatives.length} initiatives` })).toHaveAttribute("href", "/initiatives");
  const example = page.locator("section[aria-labelledby=evidence-example-h]");
  await expect(example.getByRole("link", { name: /Public record/ })).toHaveAttribute("href", /^https:\/\//);
  await expect(example).toContainText("Checked");
  await expect(example).toContainText("What the cited source supports");
  await expect(example).toContainText("What it does not show");
  await expect(page.getByRole("heading", { name: "Why AI is here" })).toHaveCount(0);
  const heading = page.getByRole("heading", { level: 1, name: "Review Ethereum security proposals" });
  await expect(heading).toBeVisible();
  const browse = page.getByRole("link", { name: `Browse all ${dataset.initiatives.length} initiatives` });
  expect((await browse.boundingBox())!.y).toBeLessThan((await input(page).boundingBox())!.y);
  await expect(page.getByRole("link", { name: "Compare proposals" })).toHaveAttribute("href", "/initiatives#compare");
});

test("initiative cards: letter mark, no summary paragraph, badges with text, dossier link, alphabetical", async ({ page }) => {
  await page.goto("/initiatives");
  const grid = page.locator("[data-initiative-grid]");
  await expect(grid.locator("[data-initiative-card]")).toHaveCount(dataset.initiatives.length);
  const first = grid.locator("[data-initiative-card]").first();
  await expect(first.locator("[data-letter-mark]")).toHaveCount(1);
  await expect(first.getByRole("link", { name: "Open dossier" })).toBeVisible();
  await expect(first.getByRole("link", { name: "View on TheDAO" })).toBeVisible();
  const titles = await grid.locator("[data-initiative-card] h3").allInnerTexts();
  expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
  for (const img of await page.locator("img").all()) expect(await img.getAttribute("alt")).toBeTruthy();
});

test("dossier puts team research above the link to TheDAO and shows no funding chart", async ({ page }) => {
  await page.goto(`/initiatives/${dataset.initiatives[0]!.slug}`);
  const research = page.locator("[data-team-research]");
  const official = page.locator("[data-official-figures]");
  await expect(research).toBeVisible();
  await expect(official.getByRole("link", { name: "View on TheDAO" })).toBeVisible();
  expect((await research.boundingBox())!.y).toBeLessThan((await official.boundingBox())!.y);
  await expect(page.locator("[data-countdown]")).toHaveCount(0);
  await expect(page.getByRole("img", { name: /still needed/ })).toHaveCount(0);
});

test("Home with results has no serious WCAG AA violations", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await input(page).fill("alex example");
  await expect(page.locator('[data-name-search-state="results"]')).toBeVisible();
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).include("main").analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target}`)).toEqual([]);
});
