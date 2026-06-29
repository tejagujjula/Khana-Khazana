import { Router } from "express";
import { getAdminStats } from "../controllers/adminController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { isAdmin } from "../middleware/isAdmin.js";

const router = Router();

router.get("/stats", authenticate, isAdmin, getAdminStats);

export default router;

