# Email Validation Regex — Step-by-Step Breakdown

## The Full Expression

```js
match: [
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  "Please provide a valid email address",
]
```

This is a **Mongoose schema validator** (or similar library). The first element is a **regex pattern**, and the second is the **error message** shown when the input doesn't match.

---

## Symbol-by-Symbol Breakdown

| Symbol | Meaning |
|--------|---------|
| `/`    | **Regex delimiter** — marks the start of the regular expression |
| `^`    | **Start anchor** — asserts that the match must begin at the very start of the string (nothing allowed before) |
| `[` `]`| **Character class** — defines a set of characters to match |
| `^` *(inside `[]`)* | **Negation** — when `^` is the first character inside `[]`, it means "any character **except** these" |
| `\s`   | **Whitespace** — matches any whitespace character (spaces, tabs, newlines, etc.) |
| `@`    | **Literal `@`** — the at-sign character, used here inside the negated class to also exclude it |
| `+`    | **One or more** — the preceding element must appear **at least once** (greedy) |
| `@`    | **Literal `@`** — matches the actual `@` symbol separating the local part from the domain |
| `\.`   | **Escaped dot** — matches a literal `.` period character (without `\`, a dot means "any character") |
| `$`    | **End anchor** — asserts that the match must end at the very end of the string (nothing allowed after) |
| `/`    | **Regex delimiter** — marks the end of the regular expression |

---

## Breaking It Into Sections

```
 ^        [^\s@]+        @        [^\s@]+        \.        [^\s@]+        $
 ↑            ↑          ↑            ↑           ↑            ↑          ↑
start    local part   at-sign    domain name    dot      top-level     end
anchor                                                   domain       anchor
```

### 1. `^` — Start of string
Ensures the pattern matches from the **very beginning** of the input. No leading garbage is allowed.

### 2. `[^\s@]+` — Local part (before the `@`)
- `[^\s@]` → any character that is **not** whitespace and **not** `@`
- `+` → one or more of those characters

This matches the **username / local part** of the email, e.g. `john.doe` in `john.doe@example.com`.

### 3. `@` — The at-sign
Matches exactly one literal `@` character, separating the local part from the domain.

### 4. `[^\s@]+` — Domain name
Same rule: one or more characters that are **not** whitespace and **not** `@`.

This matches the **domain name**, e.g. `example` in `john.doe@example.com`.

### 5. `\.` — The dot separator
Matches exactly one literal `.` (period). The backslash **escapes** the dot so it's treated as a real period, not the regex wildcard "any character".

### 6. `[^\s@]+` — Top-level domain (TLD)
One or more characters that are **not** whitespace and **not** `@`.

This matches the **TLD**, e.g. `com` in `john.doe@example.com`.

### 7. `$` — End of string
Ensures the pattern matches all the way to the **very end** of the input. No trailing garbage is allowed.

---

## What It Validates

| Input | Result | Why |
|-------|--------|-----|
| `user@example.com` | ✅ Pass | Valid structure |
| `a@b.c` | ✅ Pass | Minimal but valid |
| `user.name+tag@domain.co.uk` | ✅ Pass | Dots and `+` are allowed in local part; `co.uk` works because `[^\s@]+\.[^\s@]+` matches `domain.co.uk` (the first `\.` grabs the first dot) |
| `@example.com` | ❌ Fail | Missing local part (`+` requires at least 1 char) |
| `user@` | ❌ Fail | Missing domain and TLD |
| `user@domain` | ❌ Fail | Missing `.` and TLD |
| `user @example.com` | ❌ Fail | Space in local part (blocked by `\s` exclusion) |
| `user@@example.com` | ❌ Fail | Double `@` (blocked by `@` exclusion in character class) |

---

## Summary

> This regex performs a **lightweight, basic** email format check:
> *"Something `@` something `.` something — with no spaces or extra `@` signs."*
>
> It is **not** a full RFC 5322 email validator, but it catches the most common formatting errors and is suitable for client-side / schema-level validation.


---
---

# Static Import vs Dynamic Import — Step-by-Step Explanation

## The Two Approaches

### Approach 1: Static Import (at the top)
```js
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';

// ... later in your code
const loader = new PDFLoader('file.pdf');
```

### Approach 2: Dynamic Import (in the middle)
```js
// ... somewhere inside a function
const { PDFLoader } = await import('@langchain/community/document_loaders/fs/pdf');
const loader = new PDFLoader('file.pdf');
```

---

## Step-by-Step Breakdown

### Step 1 — When the module is loaded

| | Static Import | Dynamic Import |
|--|---------------|----------------|
| **When?** | At **file load time**, before any code runs | At **runtime**, only when that line executes |
| **Blocking?** | Yes — the file won't start executing until all static imports are resolved | No — the rest of the app is already running |

**Example:**

```js
// ============= STATIC =============
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
// ⬆ PDFLoader is loaded NOW, even if you never use it

console.log("App started");     // runs AFTER import finishes


// ============ DYNAMIC =============
console.log("App started");     // runs IMMEDIATELY

async function processPDF() {
  const { PDFLoader } = await import('@langchain/community/document_loaders/fs/pdf');
  // ⬆ PDFLoader is loaded only when processPDF() is called
}
```

---

### Step 2 — Syntax differences

| Feature | Static `import` | Dynamic `import()` |
|---------|----------------|-------------------|
| Position | **Must** be at the top level of the file | Can be **anywhere** (inside functions, if-blocks, loops) |
| Syntax | `import { X } from 'module'` | `const { X } = await import('module')` |
| Returns | Binds directly to variables | Returns a **Promise** that resolves to the module object |
| Needs `async`? | No | Yes — you need `await` (or `.then()`) |

**Example — conditional loading (only possible with dynamic import):**

```js
// ❌ STATIC — this is INVALID, you CANNOT put import inside an if-block
if (fileType === 'pdf') {
  import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf'; // SyntaxError!
}

// ✅ DYNAMIC — this WORKS perfectly
if (fileType === 'pdf') {
  const { PDFLoader } = await import('@langchain/community/document_loaders/fs/pdf');
  const loader = new PDFLoader(file);
}
```

---

### Step 3 — Impact on performance & bundle size

| | Static Import | Dynamic Import |
|--|---------------|----------------|
| **Bundle size** | Module is **always** included in the bundle | Module is loaded as a **separate chunk** on demand |
| **Startup time** | Slower — everything loads upfront | Faster — heavy modules load only when needed |
| **Memory** | Module stays in memory for the entire app lifetime | Module loads into memory only when the code path is hit |

**Example — a real-world scenario:**

```js
// ============= STATIC =============
// Even if 90% of users never upload a PDF, the PDFLoader
// library is downloaded and parsed at startup for ALL users
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';


// ============ DYNAMIC =============
// The PDFLoader library is ONLY downloaded when a user
// actually uploads a PDF — saving bandwidth & startup time
async function handleUpload(file) {
  if (file.type === 'application/pdf') {
    const { PDFLoader } = await import('@langchain/community/document_loaders/fs/pdf');
    const loader = new PDFLoader(file.path);
    const docs = await loader.load();
    return docs;
  }
}
```

---

### Step 4 — Error handling

| | Static Import | Dynamic Import |
|--|---------------|----------------|
| **If module is missing** | App **crashes at startup** — nothing runs | Error is **catchable** at runtime with `try/catch` |

**Example:**

```js
// ============= STATIC =============
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
// ⬆ If this package isn't installed, your ENTIRE app fails to start


// ============ DYNAMIC =============
async function loadPDF(filePath) {
  try {
    const { PDFLoader } = await import('@langchain/community/document_loaders/fs/pdf');
    const loader = new PDFLoader(filePath);
    return await loader.load();
  } catch (error) {
    console.error("PDF support not available:", error.message);
    // App keeps running — you can show a friendly message instead of crashing
    return null;
  }
}
```

---

### Step 5 — CommonJS (`require`) vs ES Module context

In **Node.js**, static `import` only works in ES Modules (files with `.mjs` extension or `"type": "module"` in `package.json`). Dynamic `import()` works **everywhere** — even in CommonJS files.

```js
// ============= CommonJS file (e.g. .cjs or default .js) =============

const { PDFLoader } = require('@langchain/community/document_loaders/fs/pdf');
// ⬆ Works, but only if the package supports CommonJS

// If the package is ESM-only (like many modern packages), you MUST use:
const { PDFLoader } = await import('@langchain/community/document_loaders/fs/pdf');
// ⬆ This is often WHY you see dynamic import — the package is ESM-only
//   and your project uses CommonJS
```

---

## Breaking Down Your Specific Line

```js
const { PDFLoader } = await import('@langchain/community/document_loaders/fs/pdf');
```

| Part | What It Does |
|------|-------------|
| `await` | Waits for the module to finish loading (it returns a Promise) |
| `import(...)` | The **dynamic import function** — loads the module at runtime |
| `'@langchain/community/document_loaders/fs/pdf'` | The module path to load |
| `{ PDFLoader }` | **Destructuring** — extracts just the `PDFLoader` export from the module |
| `const` | Stores it in a local variable so you can use it below |

---

## When to Use Which?

| Scenario | Use |
|----------|-----|
| Module is **always needed** | ✅ Static `import` |
| Module is **rarely needed** (e.g., PDF processing) | ✅ Dynamic `import()` |
| Module is needed **conditionally** (based on user input, feature flag, etc.) | ✅ Dynamic `import()` |
| You want **faster app startup** | ✅ Dynamic `import()` for heavy modules |
| You're in a **CommonJS** file importing an **ESM-only** package | ✅ Dynamic `import()` (the only option) |
| You need **tree-shaking** (bundlers removing unused code) | ✅ Static `import` (bundlers can analyze it) |

---

## Quick Visual Summary

```
STATIC IMPORT                         DYNAMIC IMPORT
─────────────────────                  ─────────────────────
  ┌─────────────────┐                   ┌─────────────────┐
  │  App starts      │                   │  App starts      │
  │                  │                   │  (fast! ⚡)      │
  │  Load ALL modules│                   │                  │
  │  ⏳ waiting...   │                   │  Running...      │
  │                  │                   │                  │
  │  Ready!          │                   │  User needs PDF? │
  │                  │                   │  → Load PDFLoader│
  │  Running...      │                   │  ⏳ loading...   │
  └─────────────────┘                   │  Ready! Use it!  │
                                        └─────────────────┘
```



---
---

# Code Review & Refactoring — Nov 4, 2026

> Full review and refactoring of the backend codebase: bug fixes, descriptive error messages, naming conventions, and code organisation.

---

## 1. Bugs Fixed

### 1.1 Global Error Handler Never Fired

**File:** `server.js`

The Express error-handling middleware was registered **after** `startServer()` was called. Express middleware is order-dependent — by the time a request triggered an error, the handler wasn't mounted yet.

```js
// ❌ BEFORE — handler registered after the server starts
startServer();

app.use((err, req, res, next) => { /* ... */ });
```

```js
// ✅ AFTER — handler registered before the server starts
app.use((err, _req, res, _next) => { /* ... */ });

startServer();
```

---

### 1.2 Route Collision — `/:slug` vs `/:id`

**File:** `src/routes/note.route.js`

Two routes shared the exact same pattern. Express can't distinguish them — the first always wins:

```js
// ❌ BEFORE — both match GET /:param
router.get("/:slug", noteController.getNoteBySlug);
router.get("/:id",   noteController.getNoteById);
```

```js
// ✅ AFTER — slug gets its own distinct path
router.get("/slug/:slug", noteController.getNoteBySlug);
router.get("/:id",        noteController.getNoteById);
```

---

### 1.3 `/admin/all` Route Was Unreachable

**File:** `src/routes/note.route.js`

`GET /admin/all` was defined **after** `GET /:id`, so Express matched the string `"admin"` as the `:id` parameter and the admin route was never reached.

```js
// ❌ BEFORE — Express sees "admin" as :id
router.get("/:id",        noteController.getNoteById);
router.get("/admin/all",  noteController.getAllNotes);  // never reached
```

```js
// ✅ AFTER — static paths go first, parameterised paths after
router.get("/admin/all",  admin, noteController.getAllNotes);
router.get("/:id",        noteController.getNoteById);
```

---

### 1.4 `admin` Middleware Threw Synchronously

**File:** `src/middleware/users.auth.js`

The `admin` middleware used a bare `throw` instead of `return next(err)`. In Express 4, synchronous throws inside non-async middleware can crash the process instead of reaching the error handler.

```js
// ❌ BEFORE — bare throw
export const admin = (req, res, next) => {
  if (req.user.role !== "admin") {
    throw error(403, "Access denied.");
  }
  next();
};
```

```js
// ✅ AFTER — pass to error handler via next()
export const admin = (_req, _res, next) => {
  if (_req.user.role !== "admin") {
    return next(createError(403, "Access denied. This action requires administrator privileges."));
  }
  next();
};
```

---

### 1.5 Dead Code in Database Connection

**File:** `src/config/db.js`

`mongoose.connect()` either resolves successfully or throws — it never returns a falsy value. The `if (!conn)` branch was unreachable and referenced the non-existent property `conn.error`.

```js
// ❌ BEFORE — dead code
const conn = await mongoose.connect(process.env.MONGO_DB_URI);
if (!conn) {
  console.log(`mongoDB not Connected with the server ${conn.error}`);
}
```

```js
// ✅ AFTER — validate the URI exists before connecting
const uri = process.env.MONGO_DB_URI;
if (!uri) {
  throw new Error("MONGO_DB_URI is not defined. Please set it in your .env file.");
}
const conn = await mongoose.connect(uri);
```

---

### 1.6 Duplicate `auth` on Admin Note Route

**File:** `src/routes/note.route.js`

`router.use(auth)` already applies `auth` to every route in the file. The admin route redundantly added `auth` a second time.

```js
// ❌ BEFORE — auth runs twice
router.use(auth);
router.get("/admin/all", auth, admin, noteController.getAllNotes);
```

```js
// ✅ AFTER — auth only once (from router.use)
router.use(auth);
router.get("/admin/all", admin, noteController.getAllNotes);
```

---

## 2. Naming Conventions

All functions now follow **camelCase verb-first** naming:

| Before (inconsistent) | After (consistent) | Reason |
|------------------------|---------------------|--------|
| `Login` | `loginUser` | PascalCase → camelCase; added noun |
| `DeleteUser` | `deleteUser` | PascalCase → camelCase |
| `createUser` | `registerUser` | More descriptive — this is user registration |
| `getSingleUser` | `getUserById` | Describes the actual lookup method |
| `error()` | `createError()` | Avoids shadowing built-ins; clearer intent |
| `tokenFunction()` | `generateToken()` | Descriptive verb-noun pattern |

---

## 3. Descriptive Error Messages

Every error now tells the user **what went wrong** and **what to do**:

```js
// ❌ BEFORE — vague
throw error(400, "Title is required");
throw error(404, "Note not found");
throw error(401, "Access Denied . No token is provided");

// ✅ AFTER — descriptive and actionable
throw createError(400, "Note title is required and cannot be empty.");
throw createError(404, 'No note found with ID "xxx". It may have been deleted or does not belong to you.');
throw createError(401, 'Malformed Authorization header. Expected format: "Bearer <token>".');
```

### Full Before / After Table

| Before | After |
|--------|-------|
| `"Title is required"` | `"Note title is required and cannot be empty."` |
| `"Note not found"` | `"No note found with ID \"xxx\". It may have been deleted or does not belong to you."` |
| `"Access Denied . No token is provided"` | `"Malformed Authorization header. Expected format: \"Bearer <token>\"."` |
| `"Email and password are required"` | `"Both email and password are required to log in."` |
| `"Invalid email or password"` | `"Invalid credentials. The password you entered is incorrect."` |
| `"No update data provided"` | `"No update data provided. Send at least one field to update (e.g. title, content, tags)."` |
| `"User data is required"` | `"Registration requires fullname, email, and password fields."` |
| `"Authentication required. Please log in."` | `"Authentication required. No Authorization header was provided. Please log in and include your token."` |

---

## 4. Structural Improvements

### 4.1 Added a 404 Handler

**File:** `server.js`

Catches any request that doesn't match a defined route:

```js
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "The requested resource was not found on this server.",
  });
});
```

---

### 4.2 Consistent API Response Shape

All endpoints now return a `success` field and list endpoints include a `count`:

```js
// Single resource
{ success: true, data: { ... } }

// List of resources
{ success: true, count: 5, data: [ ... ] }

// Error
{ success: false, message: "..." }
```

---

### 4.3 ObjectId Validation

**File:** `src/controllers/notes.controller.js`

Before querying MongoDB, we now validate that the provided ID is a valid 24-character ObjectId. This prevents raw Mongoose `CastError` from leaking to the client:

```js
import { isValidObjectId } from "../utils/utilities.js";

if (!isValidObjectId(id)) {
  throw createError(400, `"${id}" is not a valid note ID. Please provide a valid 24-character MongoDB ObjectId.`);
}
```

---

### 4.4 Duplicate Email Check on Registration

**File:** `src/controllers/users.controller.js`

Returns a clear `409 Conflict` instead of a cryptic MongoDB duplicate-key error:

```js
const existingUser = await User.findOne({ email: email.toLowerCase() });
if (existingUser) {
  throw createError(409, `An account with the email "${email}" already exists.`);
}
```

---

### 4.5 Stack Traces Only in Development

**File:** `server.js`

The global error handler only exposes the stack trace when `NODE_ENV=development`:

```js
return res.status(statusCode).json({
  success: false,
  message,
  ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
});
```

---

## 5. Utility Extraction — Separation of Concerns

Helper functions that perform "external" tasks (JWT signing, sanitisation, validation) were **moved out of controllers** and into a shared utility file.

### Why?

Controllers should only handle **route logic** (parse request → call model → send response). Reusable helper functions belong in a utility module so they can be:
- Imported by any controller that needs them
- Tested independently
- Changed in one place

### The Utility File

**File:** `src/utils/utilities.js`

```js
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

// ── Sanitization ──────────────────────────────────────────────

/** Strip password before sending a user object to the client. */
export const sanitizeUser = (user) => {
  const obj = user.toObject();
  delete obj.password;
  return obj;
};

/** Convert a note document to a plain object. */
export const sanitizeNote = (note) => note.toObject();

// ── Authentication ────────────────────────────────────────────

/** Sign a JWT with the user's id and role. */
export const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
  );
};

// ── Validation ────────────────────────────────────────────────

/** Check whether a string is a valid MongoDB ObjectId. */
export const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);
```

### What Each Controller Imports

```js
// src/controllers/users.controller.js
import { sanitizeUser, generateToken } from "../utils/utilities.js";

// src/controllers/notes.controller.js
import { sanitizeNote, isValidObjectId } from "../utils/utilities.js";
```

---

## 6. Final Project Structure

```
backend-practice/
├── .env                                  # Environment variables
├── package.json                          # Dependencies & scripts
├── server.js                             # Express app entry point
└── src/
    ├── config/
    │   └── db.js                         # MongoDB connection
    ├── controllers/
    │   ├── notes.controller.js           # Note CRUD (route logic only)
    │   └── users.controller.js           # User CRUD (route logic only)
    ├── middleware/
    │   └── users.auth.js                 # JWT auth + admin guard
    ├── models/
    │   ├── notes.js                      # Note schema + slug hook
    │   └── users.js                      # User schema + password hashing
    ├── routes/
    │   ├── note.route.js                 # Note endpoints
    │   └── user.route.js                 # User endpoints
    └── utils/
        ├── errorHelper.js                # createError() factory
        └── utilities.js                  # Shared helpers (token, sanitize, validate)
```

---

## 7. API Route Reference

### User Routes — `/api/v1/users`

| Method | Path | Auth | Role | Handler | Description |
|--------|------|------|------|---------|-------------|
| POST | `/register` | — | — | `registerUser` | Create a new account |
| POST | `/login` | — | — | `loginUser` | Authenticate & get JWT |
| GET | `/` | ✅ | admin | `getAllUsers` | List all users |
| GET | `/:id` | ✅ | any | `getUserById` | Get a single user |
| PATCH | `/:id` | ✅ | self/admin | `updateUser` | Update profile |
| DELETE | `/:id` | ✅ | admin | `deleteUser` | Delete a user |

### Note Routes — `/api/v1/notes`

All note routes require authentication (`auth` middleware applied via `router.use`).

| Method | Path | Role | Handler | Description |
|--------|------|------|---------|-------------|
| POST | `/` | any | `createNote` | Create a new note |
| GET | `/` | any | `getMyNotes` | List your notes |
| GET | `/admin/all` | admin | `getAllNotes` | List all notes (admin) |
| GET | `/slug/:slug` | any | `getNoteBySlug` | Get note by slug |
| GET | `/:id` | any | `getNoteById` | Get note by ID |
| PUT | `/:id` | owner/admin | `updateNote` | Update a note |
| DELETE | `/:id` | owner/admin | `deleteNote` | Delete a note |
