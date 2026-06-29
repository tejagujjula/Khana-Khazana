import mongoose from "mongoose";
import { normalizeTimeSlotTo24Hour } from "../utils/timeSlot.js";

const BOOKING_STATUSES = ["booked", "cancelled"];

function isPositiveInteger(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "A user is required for this booking."],
      index: true,
    },
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "A restaurant is required for this booking."],
      index: true,
    },
    date: {
      type: Date,
      required: [true, "Please choose a booking date."],
      validate: {
        validator(value) {
          return value instanceof Date && !Number.isNaN(value.getTime());
        },
        message: "Please provide a valid booking date.",
      },
    },
    timeSlot: {
      type: String,
      required: [true, "Please choose a time slot."],
      trim: true,
      minlength: [1, "Time slot cannot be empty."],
      maxlength: [100, "Time slot is too long."],
    },
    numberOfGuests: {
      type: Number,
      required: [true, "Please enter the number of guests."],
      min: [1, "There must be at least 1 guest."],
      validate: {
        validator: isPositiveInteger,
        message: "Number of guests must be a whole number.",
      },
    },
    status: {
      type: String,
      enum: {
        values: BOOKING_STATUSES,
        message:
          'Status must be either "booked" or "cancelled". Received: {VALUE}',
      },
      default: "booked",
    },
    cancelledAt: {
      type: Date,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },
    refundStatus: {
      type: String,
      enum: ["none", "processed"],
      default: "none",
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ restaurantId: 1, date: 1 });

/** One active booking per user per restaurant/date/slot; cancelled rows are excluded. */
bookingSchema.index(
  { userId: 1, restaurantId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "booked" },
  }
);

/** Persist timeSlot only in canonical 24-hour form (HH:mm or HH:mm-HH:mm). */
bookingSchema.pre("validate", function normalizeTimeSlotOnSave(next) {
  if (typeof this.timeSlot !== "string" || !this.timeSlot.trim()) {
    return next();
  }
  const result = normalizeTimeSlotTo24Hour(this.timeSlot);
  if (!result.ok) {
    this.invalidate("timeSlot", result.message);
  } else {
    this.timeSlot = result.value;
  }
  next();
});

export const Booking = mongoose.model("Booking", bookingSchema);
