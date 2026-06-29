import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  clearAuthSession,
  getAuthRole,
  getAuthToken,
  setAuthRole,
  setAuthToken,
} from "../services/authToken.js";
import { getRoleFromAccessToken } from "../utils/jwtRole.js";

const AuthContext = createContext(null);

function readInitialRole() {
  const stored = getAuthRole();
  if (stored) return stored;
  return getRoleFromAccessToken(getAuthToken() || "");
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [token, setTokenState] = useState(() => getAuthToken());
  const [role, setRoleState] = useState(() => readInitialRole());

  const isAuthenticated = Boolean(token);

  const signIn = useCallback((newToken, newRole) => {
    if (!newToken) return;
    setAuthToken(newToken);
    const resolvedRole =
      (newRole != null && String(newRole)) ||
      getRoleFromAccessToken(newToken) ||
      "";
    setAuthRole(resolvedRole);
    setTokenState(newToken);
    setRoleState(resolvedRole);
  }, []);

  const signOut = useCallback(() => {
    clearAuthSession();
    setTokenState(null);
    setRoleState("");
    navigate("/login", { replace: true });
  }, [navigate]);

  const value = useMemo(
    () => ({
      isAuthenticated,
      role,
      signIn,
      signOut,
    }),
    [isAuthenticated, role, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
