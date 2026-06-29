import { Router } from "express";
import authRoutes from "./authRoutes.js";
import adminRoutes from "./adminRoutes.js";
import bookingRoutes from "./bookingRoutes.js";
import restaurantRoutes from "./restaurantRoutes.js";
import reviewRoutes from "./reviewRoutes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ ok: true, service: "khana-khazana-api" });
});

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/bookings", bookingRoutes);
router.use("/restaurants", restaurantRoutes);
router.use("/reviews", reviewRoutes);

export default router;
