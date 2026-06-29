/**
 * Central place for environment and app configuration (DB URI, JWT secrets, etc.).
 */
const nodeEnv = process.env.NODE_ENV || "development";

export const config = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  /**
   * MongoDB connection string from MONGO_URI.
   * In non-production, defaults to local MongoDB if unset.
   */
  mongoUri:
    process.env.MONGO_URI?.trim() ||
    (nodeEnv === "production"
      ? ""
      : "mongodb://127.0.0.1:27017/khana-khazana"),
  /** Set JWT_SECRET in .env. Required in production. */
  jwtSecret:
    process.env.JWT_SECRET?.trim() ||
    (nodeEnv === "production" ? "" : "dev-only-change-in-.env"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || "7d",
};
