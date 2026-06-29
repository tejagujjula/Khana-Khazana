const TOKEN_KEY = "khana_khazana_token";
const ROLE_KEY = "khana_khazana_role";

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getAuthRole() {
  return localStorage.getItem(ROLE_KEY) || "";
}

export function setAuthRole(role) {
  if (role) localStorage.setItem(ROLE_KEY, role);
  else localStorage.removeItem(ROLE_KEY);
}

export function clearAuthRole() {
  localStorage.removeItem(ROLE_KEY);
}

/** Clear JWT and cached role (call on logout). */
export function clearAuthSession() {
  clearAuthToken();
  clearAuthRole();
}
