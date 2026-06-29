import { createContext, useContext, useMemo } from "react";
import { toast as notify } from "react-toastify";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const value = useMemo(
    () => ({
      showToast: (msg) => notify(msg),
      success: (msg) => notify.success(msg),
      error: (msg) => notify.error(msg),
      warning: (msg) => notify.warning(msg),
      info: (msg) => notify.info(msg),
      // Backwards compatible alias (older pages used `danger`).
      danger: (msg) => notify.error(msg),
    }),
    []
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
