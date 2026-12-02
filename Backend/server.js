import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./src/config/db.js";
import userRouter from "./src/routes/user.route.js";
import noteRouter from "./src/routes/note.route.js";

// Load environment variables before anything else
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ---------------------------------------------------------------------------
// Global Middleware
// ---------------------------------------------------------------------------

// Parse incoming JSON request bodies
app.use(express.json());

// ---------------------------------------------------------------------------
// Health Check
// ---------------------------------------------------------------------------

app.get("/health", (_req, res) => {
  res.json({ status: "OK", message: "Server is running smoothly" });
});

// ---------------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------------

app.use("/api/v1/users", userRouter);
app.use("/api/v1/notes", noteRouter);

// ---------------------------------------------------------------------------
// 404 Handler — catches any request that didn't match a route above
// ---------------------------------------------------------------------------

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "The requested resource was not found on this server.",
  });
});

// ---------------------------------------------------------------------------
// Global Error Handler
// Must be registered BEFORE the server starts listening, and MUST have
// exactly four parameters so Express recognises it as an error handler.
// ---------------------------------------------------------------------------

app.use((err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "An unexpected internal server error occurred.";

  console.error(
    `[Error] ${err.message} | Status: ${statusCode} | Stack: ${err.stack}`,
  );

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// ---------------------------------------------------------------------------
// Start Server
// ---------------------------------------------------------------------------

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
