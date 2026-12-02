import jwt from "jsonwebtoken";
import { User } from "../models/users.js";
import { createError } from "../utils/errorHelper.js";

// ============================================
// AUTH MIDDLEWARE — Verify JWT & attach user
// ============================================
// Reads the "Authorization: Bearer <token>" header,
// verifies the token, and attaches the full user
// document (without password) to `req.user` so
// downstream controllers can use it for both
// authentication and authorization.

export const auth = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw createError(
        401,
        "Authentication required. No Authorization header was provided. Please log in and include your token.",
      );
    }

    // Expect format: "Bearer <token>"
    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
      throw createError(
        401,
        "Acess Denied . No Token provided or the token format is invalid.",
      );
    }
    // Extract the Token from the Parts Array
    const token = parts[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the full user (without password) to the request object
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      throw createError(
        401,
        "The user associated with this token no longer exists. The account may have been deleted.",
      );
    }

    req.user = user;
    next();
  } catch (err) {
    // Distinguish expired vs invalid tokens for a clearer client message
    if (err.name === "TokenExpiredError") {
      return next(
        createError(
          401,
          "Your session has expired. Please log in again to obtain a new token.",
        ),
      );
    }
    if (err.name === "JsonWebTokenError") {
      return next(
        createError(
          401,
          "The provided token is invalid or has been tampered with. Please log in again.",
        ),
      );
    }
    return next(err);
  }
};

// ============================================
// ADMIN MIDDLEWARE — Role-based authorization
// ============================================
// Must be used AFTER `auth` so that req.user is populated.
// Only allows access if the authenticated user has role "admin".

export const admin = (_req, _res, next) => {
  // This guard should never trigger when placed after `auth`, but
  // it protects against accidental misconfiguration of routes.
  if (!_req.user) {
    return next(
      createError(
        401,
        "Authentication required before checking admin privileges. Ensure the auth middleware runs first.",
      ),
    );
  }

  if (_req.user.role !== "admin") {
    return next(
      createError(
        403,
        "Access denied. This action requires administrator privileges.",
      ),
    );
  }

  next();
};
