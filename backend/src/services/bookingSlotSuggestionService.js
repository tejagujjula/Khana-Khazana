import { Booking } from "../models/booking.model.js";
import {
  intervalFromStoredTimeSlot,
  intervalsOverlap,
  normalizeTimeSlotTo24Hour,
  parseTimeSlot,
} from "../utils/timeSlot.js";

/** Standard dinner slots (24-hour HH:mm); normalized before counts. */
export const FIXED_SLOT_TIMES = ["18:00", "19:00", "20:00", "21:00"];

/**
 * For each fixed slot, count bookings whose time **overlaps** that slot's interval
 * (same rules as createBooking / getAvailability), then compute remaining capacity.
 * Results sorted by highest availableTables first.
 *
 * @param {import("mongoose").Types.ObjectId|string} restaurantId
 * @param {Date} dayStart — UTC midnight from startOfUtcDay
 * @param {number} totalTables
 * @returns {Promise<Array<{ timeSlot: string, availableTables: number }>>}
 */
export async function computeSlotSuggestions(restaurantId, dayStart, totalTables) {
  const existingBookings = await Booking.find({
    restaurantId,
    date: dayStart,
    status: "booked",
  })
    .select("timeSlot")
    .lean();

  const parsedExisting = [];
  for (const b of existingBookings) {
    const p = intervalFromStoredTimeSlot(b.timeSlot);
    if (p) parsedExisting.push(p);
  }

  const rows = [];

  for (const raw of FIXED_SLOT_TIMES) {
    const norm = normalizeTimeSlotTo24Hour(raw);
    if (!norm.ok) continue;

    const slotIv = parseTimeSlot(norm.value);
    if (!slotIv.ok) continue;

    let bookedCount = 0;
    for (const ex of parsedExisting) {
      if (
        intervalsOverlap(
          slotIv.startMinutes,
          slotIv.endMinutes,
          ex.startMinutes,
          ex.endMinutes
        )
      ) {
        bookedCount += 1;
      }
    }

    const availableTables = Math.max(0, totalTables - bookedCount);
    rows.push({ timeSlot: norm.value, availableTables });
  }

  rows.sort((a, b) => b.availableTables - a.availableTables);
  return rows;
}
