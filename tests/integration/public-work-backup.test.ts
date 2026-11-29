import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MongoClient, type Db } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";
import { PUBLIC_WORK_COLLECTION, publicWorkRevision, readPublicWork, syncPublicWork } from "@/lib/db/public-work";
import type { PublicWorkReview } from "@/lib/search/public-work";

const records = JSON.parse(readFileSync("data/badge-holders/public-work-reviews.json", "utf8")) as PublicWorkReview[];
let server: MongoMemoryServer;
let client: MongoClient;
let db: Db;

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  client = await MongoClient.connect(server.getUri());
  db = client.db("public_work_test");
}, 120_000);
afterAll(async () => {
  await client?.close();
  await server?.stop();
});

describe("badge_holder_public_work backup", () => {
  it("stores all 200 records under the file's revision and is idempotent", async () => {
    const first = await syncPublicWork(db, records);
    expect(first).toEqual({ revision: publicWorkRevision(records), upserted: 200, unchanged: 0 });
    const again = await syncPublicWork(db, records);
    expect(again.upserted).toBe(0);
    const stored = await readPublicWork(db, first.revision);
    expect(stored.map((r) => r.holder).sort()).toEqual(records.map((r) => r.holder).sort());
    expect(stored.find((r) => r.holder === "joe_vanloon")).toEqual(records.find((r) => r.holder === "joe_vanloon"));
  });

  it("keeps an earlier revision when the records change", async () => {
    const changed = records.map((r, i) => (i === 0 ? { ...r, checkedOn: "2026-11-30" } : r));
    const next = await syncPublicWork(db, changed);
    expect(next.revision).not.toBe(publicWorkRevision(records));
    expect(await db.collection(PUBLIC_WORK_COLLECTION).countDocuments()).toBe(400);
  });
});
