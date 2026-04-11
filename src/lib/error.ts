/**
 * Extracts a user-friendly error message from a FastAPI (Pydantic) error response.
 * Handles both validation errors (detail as array) and general errors (detail/message as string/object).
 *
 * @param error - The error object returned by FastAPI (axiox/fetch error .response.data or similar)
 * @returns The most relevant and readable error message, or undefined if not found
 */
export function extractErrorMessage(error: any): string | undefined {
  if (!error) return undefined;

  // Try to get the "detail" property which is standard for FastAPI errors
  // Handle different error structures: error.detail, error.data.detail, error.response.data.detail
  const detail =
    error.detail ??
    error?.data?.detail ??
    error?.response?.data?.detail ??
    error?.message;

  // Case 1: Validation error array (Pydantic validation errors)
  if (Array.isArray(detail)) {
    // Compose readable message(s) from array of errors
    return detail
      .map((err: any) => {
        /**
         * err object example:
         * {
         *   "type": "missing",
         *   "loc": ["body", "lat"],
         *   "msg": "Field required",
         *   "input": {...}
         * }
         */
        // Compose: "[Location]: [msg]"
        if (Array.isArray(err.loc) && typeof err.msg === "string") {
          // Only include the key in location after the first ("body", "query", etc.)
          const path = err.loc.slice(1).join(".");
          return path ? `[${path}] ${err.msg}` : err.msg;
        }
        // fallback
        if (err.msg) return String(err.msg);
        if (err.message) return String(err.message);
        return JSON.stringify(err);
      })
      .join("; ");
  }

  // Case 2: detail is a string (simple error)
  if (typeof detail === "string") {
    return detail;
  }

  // Case 3: detail is an object, possibly with a "msg" or "message"
  if (typeof detail === "object" && detail !== null) {
    if (detail.msg) return String(detail.msg);
    if (detail.message) return String(detail.message);
    // Handle { errors: [...] } or other nested detail?
    if (Array.isArray(detail.errors)) {
      return detail.errors
        .map((e: any) => e.msg || e.message || JSON.stringify(e))
        .join("; ");
    }
    // fallback: show all values
    return Object.values(detail)
      .map((v) => (typeof v === "string" ? v : JSON.stringify(v)))
      .join("; ");
  }

  // Case 4: Check if error has data but detail wasn't found - try to extract from data
  if (error?.data && typeof error.data === "object") {
    if (error.data.message) return String(error.data.message);
    if (error.data.error) return String(error.data.error);
  }

  // Case 5: error as string itself (fallback)
  if (typeof error === "string") return error;

  // Case 6: If we have a status code, return a generic error message
  if (error?.status) {
    return `Error ${error.status}: ${error.statusText || "An error occurred"}`;
  }

  // Final fallback: return undefined instead of stringifying to avoid JSON output
  return undefined;
}
