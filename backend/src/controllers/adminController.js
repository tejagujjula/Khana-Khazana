import { Booking } from "../models/booking.model.js";
import { Restaurant } from "../models/restaurant.model.js";
import { User } from "../models/user.model.js";

/**
 * GET /api/admin/stats — admin-only summary stats.
 */
export async function getAdminStats(req, res) {
  try {
    const [totalBookings, totalUsers, totalRestaurants, popularSlots] =
      await Promise.all([
        Booking.countDocuments(),
        User.countDocuments(),
        Restaurant.countDocuments(),
        Booking.aggregate([
          { $group: { _id: "$timeSlot", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 1 },
        ]),
      ]);

    const mostPopularTimeSlot = popularSlots?.[0]?._id || "";

    return res.json({
      totalBookings,
      totalUsers,
      totalRestaurants,
      mostPopularTimeSlot,
    });
  } catch (error) {
    console.error("getAdminStats error:", error);
    return res.status(500).json({ message: "Failed to fetch admin stats" });
  }
}

