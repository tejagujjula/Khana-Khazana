/**
 * One-time migration: normalize all booking.timeSlot values to 24-hour canonical form.
 * Run from backend folder: npm run migrate:timeslots
 */
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import { Booking } from "../src/models/booking.model.js";
import { normalizeTimeSlotTo24Hour } from "../src/utils/timeSlot.js";

async function main() {
  await connectDB();

  const docs = await Booking.find({}).select("_id timeSlot").lean();
  let updated = 0;
  let skipped = 0;

  for (const doc of docs) {
    const r = normalizeTimeSlotTo24Hour(doc.timeSlot);
    if (!r.ok) {
      console.warn(`Skip _id=${doc._id}: ${r.message} (was: ${JSON.stringify(doc.timeSlot)})`);
      skipped += 1;
      continue;
    }
    if (r.value !== doc.timeSlot) {
      await Booking.updateOne({ _id: doc._id }, { $set: { timeSlot: r.value } });
      updated += 1;
      console.log(`Updated ${doc._id}: "${doc.timeSlot}" -> "${r.value}"`);
    }
  }

  console.log(`Done. Updated ${updated}, unchanged ${docs.length - updated - skipped}, skipped ${skipped}.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
