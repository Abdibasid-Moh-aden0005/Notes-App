import { Note } from "../models/notes.js";
import { createError } from "../utils/errorHelper.js";
import { sanitizeNote, isValidObjectId } from "../utils/utilities.js";

// ============================================
// POST /api/v1/notes — Create a new note
// ============================================
export async function createNote(req, res, next) {
  try {
    const { title, content, summary, tags } = req.body;

    if (!title || !title.trim()) {
      throw createError(400, "Note title is required and cannot be empty.");
    }

    // Owner comes from the authenticated user, never the request body
    const note = await Note.create({
      title,
      content,
      summary,
      tags,
      owner: req.user._id,
    });

    return res.status(201).json({ success: true, data: sanitizeNote(note) });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// GET /api/v1/notes — List the authenticated user's notes
// ============================================
export async function getMyNotes(req, res, next) {
  try {
    const notes = await Note.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .select("-content"); // List view doesn't need the full body

    return res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// GET /api/v1/notes/slug/:slug — Fetch one note by slug
// ============================================
export async function getNoteBySlug(req, res, next) {
  try {
    const { slug } = req.params;

    const note = await Note.findOne({
      slug,
      owner: req.user._id,
    });

    if (!note) {
      throw createError(
        404,
        `No note found with slug "${slug}". It may have been deleted or does not belong to you.`,
      );
    }

    return res.status(200).json({ success: true, data: sanitizeNote(note) });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// GET /api/v1/notes/:id — Fetch a single note by ID
// ============================================
export async function getNoteById(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw createError(
        400,
        `"${id}" is not a valid note ID. Please provide a valid 24-character MongoDB ObjectId.`,
      );
    }

    const note = await Note.findOne({
      _id: id,
      owner: req.user._id,
    });

    if (!note) {
      throw createError(
        404,
        `No note found with ID "${id}". It may have been deleted or does not belong to you.`,
      );
    }

    return res.status(200).json({ success: true, data: sanitizeNote(note) });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// PUT /api/v1/notes/:id — Update a note
// ============================================
// Only the note owner (or an admin) may update it.
export async function updateNote(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw createError(
        400,
        `"${id}" is not a valid note ID. Please provide a valid 24-character MongoDB ObjectId.`,
      );
    }

    const updates = { ...req.body };
    if (Object.keys(updates).length === 0) {
      throw createError(
        400,
        "No update data provided. Send at least one field to update (e.g. title, content, tags).",
      );
    }

    // Never let the client reassign ownership or rewrite the slug
    delete updates.owner;
    // delete updates.slug;

    const note = await Note.findById(id);
    if (!note) {
      throw createError(
        404,
        `No note found with ID "${id}". Cannot update a non-existent note.`,
      );
    }

    // Ownership check: owner or admin only
    if (
      req.user._id.toString() !== note.owner.toString() &&
      req.user.role !== "admin"
    ) {
      throw createError(
        403,
        "Access denied. You can only update notes that you own.",
      );
    }

    const updated = await Note.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({ success: true, data: sanitizeNote(updated) });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// DELETE /api/v1/notes/:id — Delete a note
// ============================================
// Only the note owner (or an admin) may delete it.
export async function deleteNote(req, res, next) {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      throw createError(
        400,
        `"${id}" is not a valid note ID. Please provide a valid 24-character MongoDB ObjectId.`,
      );
    }

    const note = await Note.findById(id);
    if (!note) {
      throw createError(
        404,
        `No note found with ID "${id}". It may have already been deleted.`,
      );
    }

    if (
      req.user._id.toString() !== note.owner.toString() &&
      req.user.role !== "admin"
    ) {
      throw createError(
        403,
        "Access denied. You can only delete notes that you own.",
      );
    }

    await note.deleteOne();

    return res.status(200).json({
      success: true,
      message: `Note "${note.title}" has been deleted successfully.`,
    });
  } catch (err) {
    return next(err);
  }
}

// ============================================
// GET /api/v1/notes/admin/all — List all notes (admin only)
// ============================================
export async function getAllNotes(req, res, next) {
  try {
    const notes = await Note.find()
      .sort({ createdAt: -1 })
      .populate("owner", "fullname email");

    return res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (err) {
    return next(err);
  }
}
