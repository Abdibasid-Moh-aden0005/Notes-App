import { Router } from "express";
import * as noteController from "../controllers/notes.controller.js";
import { auth, admin } from "../middleware/users.auth.js";

const router = Router();

// All note routes require authentication.
router.use(auth);

// ---------------------------------------------------------------------------
// Admin-only route — MUST be defined BEFORE the parameterised /:id routes,
// otherwise Express would treat "admin" as an :id or :slug parameter.
// ---------------------------------------------------------------------------
router.get("/admin/all", admin, noteController.getAllNotes);

// ---------------------------------------------------------------------------
// CRUD for the authenticated user's notes
// ---------------------------------------------------------------------------
router.post("/", noteController.createNote);
router.get("/", noteController.getMyNotes);
router.get("/slug/:slug", noteController.getNoteBySlug);
router.get("/:id", noteController.getNoteById);
router.put("/:id", noteController.updateNote);
router.delete("/:id", noteController.deleteNote);

export default router;
