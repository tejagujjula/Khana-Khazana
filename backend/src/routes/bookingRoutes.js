import { Router } from "express";
import {
  createBooking,
  getAllBookings,
  getAvailability,
  getMyBookings,
  getSuggestions,
  cancelBooking,
} from "../controllers/bookingController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/isAdmin.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  createBookingValidation,
  getAvailabilityValidation,
  getSuggestionsValidation,
} from "../validators/bookingValidators.js";

const router = Router();

/*
 * -----------------------------------------------------------------------------
 * Manual testing (overlap, capacity, suggestions)
 * -----------------------------------------------------------------------------
 * Intervals: single "HH:mm" = 60 min [start, start+60); range "HH:mm-HH:mm" =
 * [start, end). Overlap iff newStart < existingEnd && newEnd > existingStart.
 * Example: [19:00,20:00) overlaps [19:30,21:00) but not [18:00,19:00).
 *
 * 1) Same user, overlapping times
 *    - Book "19:00" (treated as 19:00–20:00). Try "19:30-21:00" or "19:00"
 *      again → 409 "You already booked overlapping slot".
 *
 * 2) Capacity by overlaps (any users)
 *    - With totalTables = N, create N bookings at the same restaurant/date with
 *      intervals that all overlap a new request (e.g. all include 19:30).
 *    - Next overlapping booking → 409 "No tables available".
 *
 * 3) Suggestions / availability track overlaps
 *    - GET /availability and GET /suggestions after bookings; counts use
 *      overlap logic, not exact timeSlot string match.
 * -----------------------------------------------------------------------------
 */

router.get(
  "/suggestions",
  authenticate,
  getSuggestionsValidation,
  validateRequest,
  getSuggestions
);

router.get(
  "/availability",
  authenticate,
  getAvailabilityValidation,
  validateRequest,
  getAvailability
);

router.get("/my", authenticate, getMyBookings);

router.patch("/:id/cancel", authenticate, cancelBooking);

router.get("/", authenticate, isAdmin, getAllBookings);

router.post(
  "/",
  authenticate,
  createBookingValidation,
  validateRequest,
  createBooking
);

export default router;
