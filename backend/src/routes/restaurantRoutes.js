import { Router } from "express";
import {
  createRestaurant,
  deleteRestaurant,
  listRestaurants,
  updateRestaurant,
} from "../controllers/restaurantController.js";
import { authenticate as protect } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/isAdmin.js";

const router = Router();

router.get("/", protect, listRestaurants);
router.post("/", protect, isAdmin, createRestaurant);
router.put("/:id", protect, isAdmin, updateRestaurant);
router.delete("/:id", protect, isAdmin, deleteRestaurant);

export default router;
