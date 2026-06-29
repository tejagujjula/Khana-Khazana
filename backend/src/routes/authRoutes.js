import { Router } from "express";
import { signup, login } from "../controllers/authController.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  signupValidation,
  loginValidation,
} from "../validators/authValidators.js";

const router = Router();

router.post("/signup", signupValidation, validateRequest, signup);
router.post("/login", loginValidation, validateRequest, login);

export default router;
