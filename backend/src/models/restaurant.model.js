import mongoose from "mongoose";

function isPositiveInteger(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}

function isNonNegativeInteger(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please enter the restaurant name."],
      trim: true,
      minlength: [1, "Name cannot be empty."],
      maxlength: [200, "Name is too long. Use at most 200 characters."],
    },
    location: {
      type: String,
      required: [true, "Please enter the restaurant location."],
      trim: true,
      minlength: [1, "Location cannot be empty."],
      maxlength: [500, "Location is too long. Use at most 500 characters."],
    },
    totalTables: {
      type: Number,
      required: [true, "Please enter the total number of tables."],
      min: [1, "Total tables must be at least 1."],
      validate: {
        validator: isPositiveInteger,
        message: "Total tables must be a whole number (integer).",
      },
    },
    availableTables: {
      type: Number,
      min: [0, "Available tables cannot be negative."],
      validate: {
        validator: isNonNegativeInteger,
        message: "Available tables must be a whole number (integer).",
      },
    },
    image: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Default availableTables to totalTables when omitted (create / first save).
 * Ensures capacity rule runs after both values are set.
 */
restaurantSchema.pre("validate", function syncAvailableTables() {
  if (
    (this.availableTables === undefined || this.availableTables === null) &&
    this.totalTables != null &&
    !Number.isNaN(this.totalTables)
  ) {
    this.availableTables = this.totalTables;
  }

  if (
    this.availableTables != null &&
    this.totalTables != null &&
    this.availableTables > this.totalTables
  ) {
    this.invalidate(
      "availableTables",
      "Available tables cannot be greater than total tables."
    );
  }
});

export const Restaurant = mongoose.model("Restaurant", restaurantSchema);
