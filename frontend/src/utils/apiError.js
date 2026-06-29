/**
 * Human-readable message from API error responses (axios).
 */
export function getApiErrorMessage(err) {
  if (!err.response) {
    if (err.code === "ERR_NETWORK") {
      return "Cannot reach the server. Make sure the API is running and try again.";
    }
    return err.message || "Something went wrong. Please try again.";
  }

  const { status, data } = err.response;

  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors
      .map((e) => (typeof e === "string" ? e : e.message || e.msg))
      .filter(Boolean)
      .join(" ");
  }

  if (status === 401) {
    return "Please sign in again. Your session may have expired.";
  }
  if (status === 403) {
    return "You do not have permission to perform this action.";
  }
  if (status === 404) {
    return "The requested resource was not found.";
  }
  if (status >= 500) {
    return "The server had a problem. Please try again later.";
  }

  return "Request failed.";
}
