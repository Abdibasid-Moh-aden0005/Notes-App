import jwt from "jsonwebtoken";
import mongoose from "mongoose";

// ---------------------------------------------------------------------------
// Sanitization Helpers
// ---------------------------------------------------------------------------

/**
 * Strip the password field before sending a user object to the client.
 * @param {import("mongoose").Document} user - Mongoose user document.
 * @returns {Object} Plain object without the password field.
 */
export const sanitizeUser = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

/**
 * Convert a Mongoose note document to a plain object.
 * @param {import("mongoose").Document} note - Mongoose note document.
 * @returns {Object} Plain object representation of the note.
 */
export const sanitizeNote = (note) => note.toObject();

// ---------------------------------------------------------------------------
// Authentication Helpers
// ---------------------------------------------------------------------------

/**
 * Sign a JWT containing the user's id and role.
 * @param {Object} user - User document with `_id` and `role`.
 * @returns {string} Signed JWT token.
 */
export const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// ---------------------------------------------------------------------------
// Validation Helpers
// ---------------------------------------------------------------------------

/**
 * Check whether a string is a valid MongoDB ObjectId.
 * @param {string} id - The string to validate.
 * @returns {boolean} `true` if valid, `false` otherwise.
 */
export const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
