/**
 * Creates a custom error with an HTTP status code.
 *
 * @param {number} statusCode - HTTP status code (e.g. 400, 404, 500).
 * @param {string} message    - Human-readable error description.
 * @returns {Error} An Error instance with a `statusCode` property.
 *
 * @example
 *   throw createError(404, "The requested note could not be found.");
 */
export function createError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}
