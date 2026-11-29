import { expect, test, type Page } from "@playwright/test";
import { formatDate } from "@/components/ui/money";
import { loadTeamResearchFile } from "@/lib/team/load";
import { byTitle, dataset, expectNoHorizontalOverflow, firstSlug, isMobile } from "./helpers";

const N = dataset.initiatives.length;
const resultCount = (page: Page) => page.locator("p[aria-live=polite]").first();

async function openFilters(page: Page) {
  if (isMobile(page)) {
    await page.getByRole("button", { name: /^Filters/ }).click();
    return page.locator("#mobile-filters");
  }
  return page.getByRole("complementary", { name: "Filters" });
}

test("filters change the result count to the dataset-derived values", async ({ page }) => {
  await page.goto("/initiatives");
  await expect(resultCount(page)).toContainText(`${N} of ${N} initiatives`);

  const filters = await openFilters(page);
  await filters.getByRole("radiogroup", { name: "Grant or RFP" }).getByRole("radio", { name: "RFP" }).click();
  const rfps = dataset.initiatives.filter((i) => i.type === "rfp").length;
  await expect(page).toHaveURL(/type=rfp/);
  await expect(resultCount(page)).toContainText(`${rfps} of ${N} initiatives`);

  const cat = "opsec";
  const both = dataset.initiatives.filter((i) => i.type === "rfp" && i.categories.some((c) => c.slug === cat)).length;
  await page.goto(`/initiatives?type=rfp&cat=${cat}`);
  await expect(resultCount(page)).toContainText(`${both} of ${N} initiatives`);

  const onlyCat = dataset.initiatives.filter((i) => i.categories.some((c) => c.slug === cat)).length;
  await page.goto(`/initiatives?cat=${cat}`);
  await expect(resultCount(page)).toContainText(`${onlyCat} of ${N} initiatives`);

  await page.goto("/initiatives?q=zzzz-no-such-term");
  await expect(page.getByText("No initiative matches these filters.")).toBeVisible();
  await expect(resultCount(page)).toContainText(`0 of ${N} initiatives`);
});

test("search box filters by text and the default order is alphabetical", async ({ page }) => {
  await page.goto("/initiatives?view=table");
  const links = page.locator(isMobile(page) ? "ul.md\\:hidden li a[href^='/initiatives/']" : "table a[href^='/initiatives/']");
  await expect(links.first()).toHaveText(byTitle[0]!.title);
  await page.getByRole("searchbox", { name: "Search initiatives" }).fill("Blobscan");
  await expect(page).toHaveURL(/q=Blobscan/);
  await expect(resultCount(page)).not.toContainText(`${N} of ${N}`);
});

test("table and card views switch and keep every result", async ({ page }) => {
  await page.goto("/initiatives");
  const view = page.getByRole("group", { name: "View" });
  // The grid of cards is the default view.
  await expect(view.getByRole("button", { name: "cards" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("checkbox", { name: /for comparison$/ })).toHaveCount(N);
  await view.getByRole("button", { name: "table" }).click();
  await expect(page).toHaveURL(/view=table/);
  await expect(view.getByRole("button", { name: "table" })).toHaveAttribute("aria-pressed", "true");
  if (!isMobile(page)) await expect(page.locator("table").first().locator("tbody tr")).toHaveCount(N);
  await expectNoHorizontalOverflow(page);
});

test("selecting two initiatives opens a comparison with Show only differences", async ({ page }) => {
  await page.goto("/initiatives");
  const boxes = page.getByRole("checkbox", { name: /for comparison$/ });
  const slugs = await page.locator("[data-initiative-grid] [data-initiative-card]").evaluateAll((els) => els.slice(0, 2).map((e) => e.getAttribute("data-initiative-card")));
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await page.getByRole("link", { name: "Compare 2" }).click();
  await expect(page).toHaveURL(new RegExp(`/initiatives\\?ids=${slugs[0]},${slugs[1]}`));

  const summary = page.getByText(/rows differ ·/);
  await expect(summary).toBeVisible();
  const m = /(\d+) of (\d+) rows differ · (\d+) identical/.exec((await summary.textContent()) ?? "");
  expect(m).not.toBeNull();
  const [differ, total, same] = [Number(m![1]), Number(m![2]), Number(m![3])];
  expect(differ + same).toBe(total);
  const sameRows = page.getByText("Same for all", { exact: true });
  await expect(sameRows).toHaveCount(same);
  await page.getByText("Show only differences").click();
  await expect(sameRows).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
});

test("dossier sections expand and the source inspector opens", async ({ page }) => {
  const ini = dataset.initiatives.find((i) => dataset.claims.some((c) => c.initiativeId === i.id)) ?? dataset.initiatives[0]!;
  await page.goto(`/initiatives/${ini.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const triggers = page.locator("[data-radix-collection-item][aria-expanded]");
  const count = await triggers.count();
  expect(count).toBeGreaterThan(5);
  await page.getByRole("button", { name: "Expand all sections" }).click();
  await expect(page.locator("[aria-expanded=false][data-radix-collection-item]")).toHaveCount(0);
  await page.getByRole("button", { name: "Collapse all sections" }).click();
  await expect(page.locator("[aria-expanded=true][data-radix-collection-item]")).toHaveCount(0);

  await page.goto(`/initiatives/${ini.slug}#sources`);
  await expect(page.locator("#sources [aria-expanded=true]")).toHaveCount(1);
  await page.getByRole("button", { name: "Expand all sections" }).click();
  await page.getByRole("button", { name: /^Inspect sources for:/ }).first().click();
  const sheet = page.getByRole("dialog", { name: "Source inspector" });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText("How this was checked")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expectNoHorizontalOverflow(page);
});

test("delivery receipts cite their records and proposal history shows the milestone changes", async ({ page }) => {
  const slug = "assertions-for-safes-enforced-on-every-transaction-readable";
  await page.goto(`/initiatives/${slug}#history`);
  const receipts = page.locator("[data-delivery-timeline]").first();
  await expect(receipts.getByText("What the records say")).toBeVisible();
  await expect(receipts.getByRole("link").first()).toHaveAttribute("href", /^https:\/\//);
  const history = page.locator("#history");
  const diff = history.locator("details").filter({ hasText: "Milestones and acceptance criteria" }).first();
  if (await diff.getAttribute("open") === null) await diff.locator("summary").click();
  await expect(diff.getByText("Before", { exact: true })).toBeVisible();
  await expect(diff.getByText("After", { exact: true })).toBeVisible();
  await expect(diff.getByRole("link", { name: /Official revision .*before/ })).toHaveAttribute("href", /\?rev=\d+$/);
});

test("the proposal review separates existing work from outstanding delivery and cites the acceptance criteria", async ({ page }) => {
  const milestone = dataset.milestones.find((entry) => entry.adoption && !entry.done && entry.criteria.length > 1)!;
  const initiative = dataset.initiatives.find((entry) => entry.id === milestone.initiativeId)!;
  const outstanding = dataset.milestones.filter((entry) => entry.initiativeId === initiative.id && !entry.done).sort((a, b) => a.index - b.index);

  await page.goto(`/initiatives/${initiative.slug}#rvp-h`);
  const review = page.getByRole("region", { name: "What this proposal would deliver" });
  await expect(review.getByRole("heading", { name: "What exists today" })).toBeVisible();
  await expect(review.getByRole("heading", { name: "What still needs to be delivered" })).toBeVisible();
  await expect(review.locator("[data-review-milestone]")).toHaveCount(outstanding.length);
  const row = review.locator("[data-review-milestone]").nth(outstanding.indexOf(milestone));
  await expect(row).toContainText("Third-party adoption");
  await expect(row.getByText(milestone.criteria[0]!, { exact: true })).toBeVisible();
  await expect(row.getByText(milestone.criteria[1]!, { exact: true })).toBeHidden();
  await row.getByText("More acceptance criteria").click();
  await expect(row.getByText(milestone.criteria[1]!, { exact: true })).toBeVisible();
  await expect(row.getByRole("link", { name: "Official milestone" })).toHaveAttribute("href", initiative.url);
  await expect(review.getByRole("link", { name: "Full milestone record" })).toHaveAttribute("href", "#milestones");
  await expectNoHorizontalOverflow(page);
});

test("copying a citation keeps its claim, status, check date, and public source together", async ({ page, context }) => {
  const team = loadTeamResearchFile()!.initiatives.find((entry) => entry.claimChecks.some((claim) => claim.status === "Applicant statement" && claim.sources.length));
  expect(team).toBeDefined();
  const initiative = dataset.initiatives.find((entry) => entry.id === team!.initiativeId)!;
  const claim = team!.claimChecks.find((entry) => entry.status === "Applicant statement" && entry.sources.length)!;

  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`/initiatives/${initiative.slug}`, { waitUntil: "networkidle" });
  await page.getByRole("navigation", { name: "On this dossier" }).getByRole("link", { name: "Claim checks" }).click();
  await expect(page.locator("#claim-checks")).toBeInViewport();
  const row = page.locator("[data-claim-checks] > li").filter({ has: page.getByText(claim.claim, { exact: true }) });
  await row.getByText("How this was checked").click();
  await row.getByRole("button", { name: "Copy citation" }).click();
  await expect(row.getByRole("button", { name: "Copied" })).toBeVisible();

  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain(initiative.title);
  expect(copied).toContain(claim.claim);
  expect(copied).toContain("Status: Applicant statement");
  expect(copied).toContain(`Checked: ${formatDate(claim.checkedOn)}`);
  expect(copied).toContain(claim.sources[0]!.url);
});

test("a correction submitted from the inspector is accepted for moderation", async ({ page }) => {
  const claim = dataset.claims[0]!;
  const ini = dataset.initiatives.find((i) => i.id === claim.initiativeId)!;
  await page.goto(`/initiatives/${ini.slug}#claim=${claim.id}`);
  const sheet = page.getByRole("dialog", { name: "Source inspector" });
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: "Suggest a correction to this statement" }).click();
  const dialog = page.getByRole("dialog", { name: "Suggest a correction" });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Proposed correction").fill("End-to-end test correction, please reject.");
  await dialog.getByLabel("Supporting evidence link (https)").fill("https://example.com/e2e-evidence");
  await dialog.getByLabel("Explanation").fill("Automated Playwright test of the correction form. Not a real submission.");
  await page.waitForTimeout(4200); // the spam check rejects forms sent within 4 seconds
  await dialog.getByRole("button", { name: "Submit" }).click();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
});

test("relationship graph renders nodes", async ({ page }) => {
  await page.goto(`/teams?type=initiative&id=${firstSlug}`);
  await expect(page.locator(".react-flow__node").first()).toBeVisible();
  expect(await page.locator(".react-flow__node").count()).toBeGreaterThan(3);
});
