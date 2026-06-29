import { Router } from "express";
import {
  createReview,
  getRestaurantReviews,
} from "../controllers/reviewController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", authenticate, createReview);
router.get("/:restaurantId", getRestaurantReviews);

export default router;
