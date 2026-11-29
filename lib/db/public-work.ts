/**
 * Versioned backup of the badge-holder public-work records in MongoDB
 * (`badge_holder_public_work`). The checked-in JSON stays the source the site serves; this keeps
 * the same revision in the database. Free tier safe: inserts, updates and one index only.
 *
 * One document per holder per revision, `_id` = `<revision>:<holder key>`, where the revision is a
 * hash of the whole file. Re-running with unchanged records writes nothing new.
 */
import { createHash } from "node:crypto";
import type { Db } from "mongodb";
import type { PublicWorkReview } from "@/lib/search/public-work";

export const PUBLIC_WORK_COLLECTION = "badge_holder_public_work";

export function publicWorkRevision(records: readonly PublicWorkReview[]): string {
  return createHash("sha256").update(JSON.stringify(records)).digest("hex").slice(0, 16);
}

export interface PublicWorkDoc {
  _id: string;
  revision: string;
  holder: string;
  record: PublicWorkReview;
  storedAt: Date;
}

export async function syncPublicWork(db: Db, records: readonly PublicWorkReview[], now = new Date()): Promise<{ revision: string; upserted: number; unchanged: number }> {
  const revision = publicWorkRevision(records);
  const collection = db.collection<PublicWorkDoc>(PUBLIC_WORK_COLLECTION);
  await collection.createIndex({ revision: 1, holder: 1 }, { name: "revision_holder" });
  const result = await collection.bulkWrite(records.map((record) => ({
    updateOne: {
      filter: { _id: `${revision}:${record.holder}` },
      update: { $setOnInsert: { revision, holder: record.holder, record, storedAt: now } },
      upsert: true,
    },
  })), { ordered: false });
  return { revision, upserted: result.upsertedCount, unchanged: records.length - result.upsertedCount };
}

/** The records stored for one revision, in holder order, for comparing with the checked-in file. */
export async function readPublicWork(db: Db, revision: string): Promise<PublicWorkReview[]> {
  const docs = await db.collection<PublicWorkDoc>(PUBLIC_WORK_COLLECTION).find({ revision }).sort({ holder: 1 }).toArray();
  return docs.map((d) => d.record);
}
