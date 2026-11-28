/**
 * Server-side data loader for the published dataset.
 * Always reads from the filesystem at build/request time — no fetch, no cache layer.
 */
import { readFileSync } from "fs";
import { join } from "path";
import type { Dataset, Initiative, Milestone, Pledge } from "@/lib/domain/schemas";

let _cached: Dataset | null = null;

export function getDataset(): Dataset {
  if (_cached) return _cached;
  const p = join(process.cwd(), "data", "published", "dataset.json");
  _cached = JSON.parse(readFileSync(p, "utf-8")) as Dataset;
  return _cached;
}

export function getInitiative(slug: string): Initiative | undefined {
  return getDataset().initiatives.find((i) => i.slug === slug);
}

export function getMilestonesForInitiative(initiativeId: string): Milestone[] {
  return getDataset().milestones.filter((m) => m.initiativeId === initiativeId);
}

export function getPledgesForInitiative(initiativeId: string): Pledge[] {
  return getDataset().pledges.filter((p) => p.initiativeId === initiativeId);
}
