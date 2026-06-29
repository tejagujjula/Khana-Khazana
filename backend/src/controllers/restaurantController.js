import mongoose from "mongoose";
import { Booking } from "../models/booking.model.js";
import { Restaurant } from "../models/restaurant.model.js";

function mongooseFieldErrors(err) {
  if (err.name !== "ValidationError" || !err.errors) return [];
  return Object.values(err.errors).map((e) => ({
    field: e.path,
    message: e.message,
  }));
}

/**
 * POST /api/restaurants — create a restaurant (admin only).
 */
export async function createRestaurant(req, res) {
  try {
    const { name, location, totalTables, image } = req.body;

    const restaurant = await Restaurant.create({
      name,
      location,
      totalTables,
      image,
    });

    res.status(201).json({
      message: "Restaurant created successfully.",
      restaurant,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation failed.",
        errors: mongooseFieldErrors(err),
      });
    }

    if (err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: "Invalid restaurant data." });
    }

    console.error("createRestaurant error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}

/**
 * PUT /api/restaurants/:id — update restaurant (admin only).
 */
export async function updateRestaurant(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid restaurant id." });
    }

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    const { name, location, totalTables, availableTables } = req.body;
    let hasUpdate = false;

    if (name !== undefined) {
      restaurant.name = name;
      hasUpdate = true;
    }
    if (location !== undefined) {
      restaurant.location = location;
      hasUpdate = true;
    }
    if (totalTables !== undefined) {
      restaurant.totalTables = totalTables;
      hasUpdate = true;
    }
    if (availableTables !== undefined) {
      restaurant.availableTables = availableTables;
      hasUpdate = true;
    }

    if (!hasUpdate) {
      return res.status(400).json({
        message: "Provide at least one field to update: name, location, totalTables, availableTables.",
      });
    }

    await restaurant.save();

    res.json({
      message: "Restaurant updated successfully.",
      restaurant,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation failed.",
        errors: mongooseFieldErrors(err),
      });
    }

    if (err instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: "Invalid restaurant data." });
    }

    console.error("updateRestaurant error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}

/**
 * DELETE /api/restaurants/:id — delete restaurant (admin only).
 */
export async function deleteRestaurant(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid restaurant id." });
    }

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found." });
    }

    const bookingCount = await Booking.countDocuments({
      restaurantId: id,
    });

    if (bookingCount > 0) {
      return res.status(409).json({
        message:
          "Cannot delete a restaurant that has bookings. Remove or cancel bookings first.",
      });
    }

    await Restaurant.findByIdAndDelete(id);

    res.json({
      message: "Restaurant deleted successfully.",
      id,
    });
  } catch (err) {
    console.error("deleteRestaurant error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}

/**
 * GET /api/restaurants — list restaurants (admin only).
 * Used by admin dashboards for filtering.
 */
export async function listRestaurants(req, res) {
  try {
    const restaurants = await Restaurant.find()
      .select("name location image")
      .sort({ name: 1 })
      .lean();

    return res.json({ restaurants });
  } catch (err) {
    console.error("listRestaurants error:", err);
    return res.status(500).json({
      message: "Something went wrong. Please try again later.",
    });
  }
}
