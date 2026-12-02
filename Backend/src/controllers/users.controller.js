import { User } from "../models/users.js";
import { createError } from "../utils/errorHelper.js";
import { sanitizeUser, generateToken } from "../utils/utilities.js";

// ============================================
// POST /api/v1/users/register — Create a new user
// ============================================
// Role is forced to "customer" — clients can never self-register
// as admin. Only an existing admin (via an admin-protected route)
// should be able to promote a user.
export async function registerUser(req, res, next) {
  try {
    const { fullname, email, password } = req.body;

    if (!fullname || !email || !password) {
      throw createError(
        400,
        "Registration requires fullname, email, and password fields.",
      );
    }

    // Check for duplicate email before attempting to create
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw createError(
        409,
        `An account with the email "${email}" already exists. Please use a different email or log in.`,
      );
    }

    // Never trust the client for role assignment
    const user = await User.create({
      fullname,
      email,
      password,
      role: "customer",
    });

    // Generate a JWT Token for the newly registered user :
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      token,
      data: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// POST /api/v1/users/login — Authenticate & issue JWT
// ============================================
export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw createError(400, "Both email and password are required to log in.");
    }

    // select: false hides password by default — re-select it explicitly
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      throw createError(
        401,
        "Invalid credentials. No account found with that email address.",
      );
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw createError(
        401,
        "Invalid credentials. The password you entered is incorrect.",
      );
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      data: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// GET /api/v1/users — List all users (admin only)
// ============================================
export async function getAllUsers(req, res, next) {
  try {
    const users = await User.find().select("-password");

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// GET /api/v1/users/:id — Fetch a single user
// ============================================
export async function getUserById(req, res, next) {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select("-password");
    if (!user) {
      throw createError(
        404,
        `No user found with ID "${id}". The user may have been deleted.`,
      );
    }

    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// PATCH /api/v1/users/:id — Update a user
// ============================================
// Self-update allowed (auth); admins can update anyone.
// Role, email, and password changes are restricted.
export async function updateUser(req, res, next) {
  try {
    const { id } = req.params;

    const updates = { ...req.body };
    if (Object.keys(updates).length === 0) {
      throw createError(
        400,
        "No update data provided. Send at least one field to update (e.g. fullname).",
      );
    }

    // Prevent clients from tampering with sensitive fields
    delete updates.role;
    delete updates.email;
    delete updates.password;

    if (Object.keys(updates).length === 0) {
      throw createError(
        400,
        "No updatable fields provided. Fields like role, email, and password cannot be changed through this endpoint.",
      );
    }

    const user = await User.findById(id);
    if (!user) {
      throw createError(
        404,
        `No user found with ID "${id}". Cannot update a non-existent user.`,
      );
    }

    // Only the user themselves or an admin may update
    if (req.user._id.toString() !== id && req.user.role !== "admin") {
      throw createError(
        403,
        "Access denied. You can only update your own profile. Contact an admin for help.",
      );
    }

    const updated = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// DELETE /api/v1/users/:id — Delete a user (admin only)
// ============================================
export async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      throw createError(
        404,
        `No user found with ID "${id}". The user may have already been deleted.`,
      );
    }

    await user.deleteOne();

    return res.status(200).json({
      success: true,
      message: `User "${user.fullname}" (${user.email}) has been deleted successfully.`,
    });
  } catch (err) {
    return next(err);
  }
}
