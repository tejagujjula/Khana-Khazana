import { validationResult } from "express-validator";

/**
 * Sends 400 with structured errors after express-validator chains run.
 */
export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      message: "Validation failed.",
      errors: result.array().map((e) => ({
        field: e.path,
        message: e.msg,
      })),
    });
  }
  next();
}
