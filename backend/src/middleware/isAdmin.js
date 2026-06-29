/**
 * Requires `authenticate` to run first so `req.user` is set.
 */
export function isAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      message: "Forbidden. Admin access required.",
    });
  }
  next();
}
