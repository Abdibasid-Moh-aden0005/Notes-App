import mongoose from "mongoose";

// ---------------------------------------------------------------------------
// Slug helper: turns a title into a URL-friendly slug
//   "My First Note!!" -> "my-first-note"
// ---------------------------------------------------------------------------
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // strip punctuation
    .replace(/[\s_-]+/g, "-") // spaces/underscores -> single dash
    .replace(/^-+|-+$/g, ""); // trim leading/trailing dashes
};

// ---------------------------------------------------------------------------
// NOTE SCHEMA
// ---------------------------------------------------------------------------
const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "A note title is required."],
      trim: true,
      maxlength: [120, "Note title cannot exceed 120 characters."],
    },
    slug: {
      type: String,
      unique: true,
      index: true,
      trim: true,
      lowercase: true,
    },
    content: {
      type: String,
      default: "",
      trim: true,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: [500, "Note summary cannot exceed 500 characters."],
    },
    done: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (tags) => tags.length <= 20,
        message: "A note can have at most 20 tags.",
      },
      set: (tags) =>
        Array.isArray(tags)
          ? tags
              .map((tag) => (typeof tag === "string" ? tag.trim() : tag))
              .filter((tag) => tag && tag.length > 0)
          : [],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Every note must belong to a user (owner)."],
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// ---------------------------------------------------------------------------
// PRE-SAVE HOOK: generate the slug once, from the title, when the note is
// first created. The slug is left untouched on later updates.
// ---------------------------------------------------------------------------
noteSchema.pre("save", async function () {
  if (this.slug) return;

  const base = generateSlug(this.title) || `note-${Date.now()}`;
  let slug = base;
  let counter = 1;

  // Ensure slug uniqueness by appending a counter if needed
  while (
    await this.constructor.exists({
      slug,
      _id: { $ne: this._id },
    })
  ) {
    slug = `${base}-${counter++}`;
  }

  this.slug = slug;
});

// ---------------------------------------------------------------------------
// Indexes
// ---------------------------------------------------------------------------
noteSchema.index({ owner: 1, updatedAt: -1 });
noteSchema.index({ slug: 1, owner: 1 }, { unique: true });

// Compile the model AFTER all hooks and indexes are defined.
export const Note = mongoose.model("Note", noteSchema);
