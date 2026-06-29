import { body } from "express-validator";
import { EMAIL_REGEX } from "../models/user.model.js";

export const signupValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Please enter your name.")
    .isLength({ max: 120 })
    .withMessage("Name is too long. Use at most 120 characters."),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Please enter your email address.")
    .matches(EMAIL_REGEX)
    .withMessage(
      "That email does not look valid. Use a format like name@example.com."
    ),
  body("password")
    .notEmpty()
    .withMessage("Please choose a password.")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
];

export const loginValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Please enter your email address.")
    .matches(EMAIL_REGEX)
    .withMessage(
      "That email does not look valid. Use a format like name@example.com."
    ),
  body("password")
    .notEmpty()
    .withMessage("Please enter your password."),
];
