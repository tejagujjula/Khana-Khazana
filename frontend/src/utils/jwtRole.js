/**
 * Read `role` claim from JWT payload (client-side only; not a security check).
 */
export function getRoleFromAccessToken(token) {
  if (!token || typeof token !== "string") return "";
  const parts = token.split(".");
  if (parts.length < 2) return "";
  try {
    let b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4;
    if (pad) b64 += "=".repeat(4 - pad);
    const json = JSON.parse(atob(b64));
    return typeof json.role === "string" ? json.role : "";
  } catch {
    return "";
  }
}
