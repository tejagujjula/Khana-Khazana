import mongoose from "mongoose";
import { Booking } from "../models/booking.model.js";
import { Restaurant } from "../models/restaurant.model.js";
import { computeSlotSuggestions } from "../services/bookingSlotSuggestionService.js";
import {
  intervalFromStoredTimeSlot,
  intervalsOverlap,
  normalizeTimeSlotTo24Hour,
  parseTimeSlot,
} from "../utils/timeSlot.js";

/** Normalize to UTC midnight so all bookings on the same calendar day match in queries. */
function startOfUtcDay(input) {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  const t = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate()
  );
  return new Date(t);
}

function mongooseFieldErrors(err) {
  if (err.name !== "ValidationError" || !err.errors) return [];
  return Object.values(err.errors).map((e) => ({
    field: e.path,
    message: e.message,
  }));
}

/**
 * POST /api/bookings — authenticated user creates a booking if capacity allows.
 *
 * Overlap: reservations use half-open intervals from parseTimeSlot() (single
 * "HH:mm" = 60 min block). Overlapping bookings count toward capacity; same user
 * cannot add any overlapping booking. See bookingRoutes.js for manual tests.
 */
export async function createBooking(req, res) {
  try {
    const { restaurantId, date, timeSlot, numberOfGuests, paymentStatus } = req.body;
    const userId = req.user.id;
    const guests = Number(numberOfGuests);

    if (!guests || guests < 1) {
      return res.status(400).json({
        message: "Number of guests must be at least 1"
      });
    }

    if (guests > 20) {
      return res.status(400).json({
        message: "Maximum 20 guests allowed per booking"
      });
    }

    if (paymentStatus !== "paid") {
      return res.status(400).json({ message: "Payment required to confirm booking" });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    const dayStart = startOfUtcDay(date);
    if (!dayStart) {
      return res.status(400).json({
        message: "Please provide a valid booking date.",
      });
    }

    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      return res.status(400).json({ message: "Cannot book for past dates." });
    }

    const slotNorm = normalizeTimeSlotTo24Hour(timeSlot);
    if (!slotNorm.ok) {
      return res.status(400).json({ message: slotNorm.message });
    }
    const slot = slotNorm.value;

    // Temporary debug — remove after verifying timeSlot normalization in production.
    console.log("[createBooking] timeSlot (incoming):", timeSlot);
    console.log("[createBooking] timeSlot (normalized):", slot);

    const newInterval = parseTimeSlot(slot);
    if (!newInterval.ok) {
      return res.status(400).json({ message: newInterval.message });
    }

    if (selectedDate.getTime() === today.getTime()) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      if (newInterval.startMinutes < currentMinutes) {
        return res.status(400).json({ message: "Booking time must be in the future." });
      }
    }

    const existingBookings = await Booking.find({
      restaurantId,
      date: dayStart,
      status: "booked",
    })
      .select("userId timeSlot")
      .lean();

    let overlappingCount = 0;
    let userHasOverlap = false;
    const userIdStr = String(userId);

    for (const b of existingBookings) {
      const existingIv = intervalFromStoredTimeSlot(b.timeSlot);
      if (!existingIv) continue;

      if (
        !intervalsOverlap(
          newInterval.startMinutes,
          newInterval.endMinutes,
          existingIv.startMinutes,
          existingIv.endMinutes
        )
      ) {
        continue;
      }

      overlappingCount += 1;
      const bookingUserStr = String(b.userId);
      if (bookingUserStr === userIdStr) {
        userHasOverlap = true;
      }
    }

    if (userHasOverlap) {
      return res.status(409).json({
        message: "You already booked overlapping slot",
      });
    }

    if (overlappingCount >= restaurant.totalTables) {
      return res.status(409).json({ message: "No tables available" });
    }

    const booking = await Booking.create({
      userId,
      restaurantId,
      date: dayStart,
      timeSlot: slot,
      numberOfGuests: guests,
      paymentStatus,
    });

    const tablesRequired = Math.ceil(guests / 4);

    res.status(201).json({
      message: `Booking confirmed. ${tablesRequired} table(s) allocated.`,
      booking,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation failed.",
        errors: mongooseFieldErrors(err),
      });
    }

    if (err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: "Invalid booking data." });
    }

    if (err.code === 11000) {
      return res.status(409).json({
        message: "You already booked overlapping slot",
      });
    }

    console.error("createBooking error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}

/**
 * GET /api/bookings/availability — table counts for a restaurant, date, and slot.
 * Query: restaurantId, date, timeSlot (same date normalization as create booking).
 */
export async function getAvailability(req, res) {
  try {
    const { restaurantId, date, timeSlot } = req.query;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    const dayStart = startOfUtcDay(date);
    if (!dayStart) {
      return res.status(400).json({
        message: "Please provide a valid booking date.",
      });
    }

    const slotNorm = normalizeTimeSlotTo24Hour(timeSlot);
    if (!slotNorm.ok) {
      return res.status(400).json({ message: slotNorm.message });
    }
    const slot = slotNorm.value;

    console.log("[getAvailability] timeSlot (incoming):", timeSlot);
    console.log("[getAvailability] timeSlot (normalized):", slot);

    const queryInterval = parseTimeSlot(slot);
    if (!queryInterval.ok) {
      return res.status(400).json({ message: queryInterval.message });
    }

    const existingBookings = await Booking.find({
      restaurantId,
      date: dayStart,
      status: "booked",
    })
      .select("timeSlot")
      .lean();

    let bookedTables = 0;
    for (const b of existingBookings) {
      const existingIv = intervalFromStoredTimeSlot(b.timeSlot);
      if (!existingIv) continue;
      if (
        intervalsOverlap(
          queryInterval.startMinutes,
          queryInterval.endMinutes,
          existingIv.startMinutes,
          existingIv.endMinutes
        )
      ) {
        bookedTables += 1;
      }
    }

    const totalTables = restaurant.totalTables;
    const availableTables = Math.max(0, totalTables - bookedTables);

    res.json({
      totalTables,
      bookedTables,
      availableTables,
    });
  } catch (err) {
    if (err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: "Invalid request parameters." });
    }

    console.error("getAvailability error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}

/**
 * GET /api/bookings — list all bookings (admin only).
 * Optional query: date, restaurantId (same date normalization as other booking APIs).
 */
export async function getAllBookings(req, res) {
  try {
    const filter = {};

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 5;
    const safePage = page < 1 ? 1 : page;
    const safeLimit = limit < 1 ? 5 : limit;
    const skip = (safePage - 1) * safeLimit;

    if (req.query.restaurantId) {
      const rid = String(req.query.restaurantId).trim();
      if (!mongoose.Types.ObjectId.isValid(rid)) {
        return res.status(400).json({ message: "Invalid restaurant id." });
      }
      filter.restaurantId = rid;
    }

    if (req.query.date) {
      const dayStart = startOfUtcDay(req.query.date);
      if (!dayStart) {
        return res.status(400).json({
          message: "Please provide a valid date filter.",
        });
      }
      filter.date = dayStart;
    }

    const total = await Booking.countDocuments(filter);

    const bookings = await Booking.find(filter)
      .populate("restaurantId", "name")
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean();

    res.json({
      bookings,
      total,
      page: safePage,
      totalPages: Math.ceil(total / safeLimit),
    });
  } catch (err) {
    if (err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: "Invalid query parameters." });
    }

    console.error("getAllBookings error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}

/**
 * GET /api/bookings/suggestions — ranked fixed slots by remaining table capacity.
 * Query: restaurantId, date (same day normalization as create / availability).
 * Response: [{ timeSlot, availableTables }, ...] sorted by availableTables desc.
 */
export async function getSuggestions(req, res) {
  try {
    const { restaurantId, date } = req.query;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    const dayStart = startOfUtcDay(date);
    if (!dayStart) {
      return res.status(400).json({
        message: "Please provide a valid booking date.",
      });
    }

    const suggestions = await computeSlotSuggestions(
      restaurantId,
      dayStart,
      restaurant.totalTables
    );

    res.json(suggestions);
  } catch (err) {
    if (err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: "Invalid request parameters." });
    }

    console.error("getSuggestions error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}

/**
 * GET /api/bookings/my — list bookings for the authenticated user.
 */
export async function getMyBookings(req, res) {
  try {
    const userId = req.user.id;

    const bookings = await Booking.find({ userId })
      .populate("restaurantId", "name location")
      .sort({ createdAt: -1 });

    const formatted = bookings.map((b) => ({
      id: b._id,
      restaurantName: b.restaurantId?.name,
      location: b.restaurantId?.location,
      date: b.date,
      timeSlot: b.timeSlot,
      status: b.status,
      paymentStatus: b.paymentStatus || "pending",
      refundStatus: b.refundStatus || "none",
    }));

    res.json(formatted);
  } catch (error) {
    console.error("getMyBookings error:", error);
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
}

/**
 * PATCH /api/bookings/:id/cancel — cancel a booking.
 */
export async function cancelBooking(req, res) {
  try {
    const bookingId = req.params.id;
    const userId = req.user.id;

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.userId.toString() !== userId) {
      return res.status(403).json({ message: "You don't have permission to cancel this booking" });
    }

    if (booking.status !== "booked") {
      return res.status(400).json({ message: "Cannot cancel this booking" });
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();

    if (booking.paymentStatus === "paid") {
      booking.refundStatus = "processed";
    }

    await booking.save();

    res.json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    console.error("cancelBooking error:", error);
    res.status(500).json({ message: "Failed to cancel booking" });
  }
}
