import mongoose from "mongoose";
import bcrypt from "bcrypt";

// ---------------------------------------------------------------------------
// USER SCHEMA
// ---------------------------------------------------------------------------
const userSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters long."],
      maxlength: [50, "Full name cannot exceed 50 characters."],
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address (e.g. user@example.com).",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: [6, "Password must be at least 6 characters long."],
      select: false, // Excluded from query results by default for security
    },
    role: {
      type: String,
      enum: {
        values: ["customer", "admin"],
        message: 'Role must be either "customer" or "admin".',
      },
      default: "customer",
    },
  },
  {
    timestamps: true,
  },
);

// ---------------------------------------------------------------------------
// PRE-SAVE HOOK: Hash password before persisting
// Only runs when the password field has been modified.
// ---------------------------------------------------------------------------
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// ---------------------------------------------------------------------------
// INSTANCE METHOD: Compare a candidate password against the stored hash
// Used during login to validate credentials.
// ---------------------------------------------------------------------------
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// IMPORTANT: Compile the model AFTER all hooks & methods are defined.
// Adding to userSchema.methods after mongoose.model() would silently drop them.
export const User = mongoose.model("User", userSchema);
