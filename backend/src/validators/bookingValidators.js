import { body, query } from "express-validator";
import mongoose from "mongoose";
import { normalizeTimeSlotTo24Hour } from "../utils/timeSlot.js";

export const createBookingValidation = [
  body("restaurantId")
    .trim()
    .notEmpty()
    .withMessage("Please select a restaurant.")
    .custom((id) => {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid restaurant id.");
      }
      return true;
    }),
  body("date")
    .notEmpty()
    .withMessage("Please choose a booking date.")
    .custom((value) => {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) {
        throw new Error("Please provide a valid booking date.");
      }
      return true;
    }),
  body("timeSlot")
    .trim()
    .notEmpty()
    .withMessage("Please choose a time slot.")
    .isLength({ max: 100 })
    .withMessage("Time slot is too long.")
    .custom((value) => {
      const r = normalizeTimeSlotTo24Hour(value);
      if (!r.ok) throw new Error(r.message);
      return true;
    }),
  body("numberOfGuests")
    .notEmpty()
    .withMessage("Please enter the number of guests.")
    .isInt({ min: 1 })
    .withMessage("Number of guests must be a whole number of at least 1."),
];

export const getSuggestionsValidation = [
  query("restaurantId")
    .trim()
    .notEmpty()
    .withMessage("Please provide restaurantId.")
    .custom((id) => {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid restaurant id.");
      }
      return true;
    }),
  query("date")
    .notEmpty()
    .withMessage("Please provide a date.")
    .custom((value) => {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) {
        throw new Error("Please provide a valid booking date.");
      }
      return true;
    }),
];

export const getAvailabilityValidation = [
  query("restaurantId")
    .trim()
    .notEmpty()
    .withMessage("Please provide restaurantId.")
    .custom((id) => {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid restaurant id.");
      }
      return true;
    }),
  query("date")
    .notEmpty()
    .withMessage("Please provide a date.")
    .custom((value) => {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) {
        throw new Error("Please provide a valid booking date.");
      }
      return true;
    }),
  query("timeSlot")
    .trim()
    .notEmpty()
    .withMessage("Please provide a time slot.")
    .isLength({ max: 100 })
    .withMessage("Time slot is too long.")
    .custom((value) => {
      const r = normalizeTimeSlotTo24Hour(value);
      if (!r.ok) throw new Error(r.message);
      return true;
    }),
];
