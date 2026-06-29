import { Review } from "../models/review.model.js";
import { Booking } from "../models/booking.model.js";

/**
 * Create a new review for a booking.
 */
export async function createReview(req, res) {
  try {
    const userId = req.user.id;
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating) {
      return res.status(400).json({ message: "Booking ID and rating are required." });
    }

    // Find the booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    // Validation: Booking belongs to user
    if (booking.userId.toString() !== userId) {
      return res.status(403).json({ message: "You don't have permission to review this booking." });
    }

    // Validation: Booking status must be "booked"
    if (booking.status !== "booked") {
      return res.status(400).json({ message: "Can only review active/completed bookings." });
    }

    // Validation: Prevent duplicate review
    const existingReview = await Review.findOne({ bookingId });
    if (existingReview) {
      return res.status(409).json({ message: "You have already reviewed this booking." });
    }

    // Create the review
    const review = await Review.create({
      userId,
      restaurantId: booking.restaurantId,
      bookingId,
      rating,
      comment,
    });

    res.status(201).json({
      message: "Review submitted successfully.",
      review,
    });
  } catch (error) {
    console.error("createReview error:", error);
    res.status(500).json({ message: "Failed to submit review." });
  }
}

/**
 * Get all reviews for a specific restaurant.
 */
export async function getRestaurantReviews(req, res) {
  try {
    const { restaurantId } = req.params;

    const reviews = await Review.find({ restaurantId })
      .populate("userId", "name") // populating user name to display who wrote it
      .sort({ createdAt: -1 });

    let averageRating = 0;
    if (reviews.length > 0) {
      const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
      averageRating = Number((sum / reviews.length).toFixed(1));
    }

    res.json({
      averageRating,
      totalReviews: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("getRestaurantReviews error:", error);
    res.status(500).json({ message: "Failed to fetch reviews." });
  }
}
