/** Back up data/badge-holders/public-work-reviews.json to MongoDB under its content revision. */
import { readFileSync } from "node:fs";
import { MongoClient } from "mongodb";
import { describeError } from "@/lib/db/redact";
import { readPublicWork, syncPublicWork } from "@/lib/db/public-work";
import type { PublicWorkReview } from "@/lib/search/public-work";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set. See .env.example.");
  process.exit(1);
}
const records = JSON.parse(readFileSync("data/badge-holders/public-work-reviews.json", "utf8")) as PublicWorkReview[];
try {
  const client = await MongoClient.connect(uri, { serverSelectionTimeoutMS: 10_000 });
  try {
    const db = client.db(process.env.MONGODB_DB ?? "ethsecurity_intelligence");
    const { revision, upserted, unchanged } = await syncPublicWork(db, records);
    const stored = await readPublicWork(db, revision);
    if (stored.length !== records.length) throw new Error(`stored ${stored.length} of ${records.length} records`);
    console.log(`badge_holder_public_work revision ${revision}: ${upserted} new, ${unchanged} already stored, ${stored.length} records verified.`);
  } finally {
    await client.close();
  }
} catch (err) {
  console.error(`db:public-work failed: ${describeError(err, uri)}`);
  process.exit(3);
}
