import { useCallback, useState } from "react";

/**
 * Wraps async work with a single pending flag (loading spinners).
 */
export function useAsyncAction() {
  const [pending, setPending] = useState(false);

  const run = useCallback(async (fn) => {
    setPending(true);
    try {
      return await fn();
    } finally {
      setPending(false);
    }
  }, []);

  return { run, pending };
}
