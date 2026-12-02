import { Router } from "express";
import * as userController from "../controllers/users.controller.js";
import { auth, admin } from "../middleware/users.auth.js";

const router = Router();

// ---------------------------------------------------------------------------
// Public routes (no authentication required)
// ---------------------------------------------------------------------------
router.post("/register", userController.registerUser);
router.post("/login", userController.loginUser);

// ---------------------------------------------------------------------------
// Authenticated routes (any logged-in user)
// ---------------------------------------------------------------------------
router.get("/:id", auth, userController.getUserById);
router.patch("/:id", auth, userController.updateUser);

// ---------------------------------------------------------------------------
// Admin-only routes
// ---------------------------------------------------------------------------
router.get("/", auth, admin, userController.getAllUsers);
router.delete("/:id", auth, admin, userController.deleteUser);

export default router;
