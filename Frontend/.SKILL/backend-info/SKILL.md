# name : backend-info

## description : A backend info file for Notes App Frontend , providing models , endpoints, and integration guidelines from the backend API.

# Notes App — API Reference (for Frontend)

Base URL: `http://192.168.100.14:3000/api/v1`

- Mounted in `server.js`: `/api/v1/users` → user routes, `/api/v1/notes` → note routes.
- All request/response bodies are JSON (`express.json()` enabled).
- Health check: `GET /` → `{ status: "OK", message: "Server is running smoothly" }`
- Unknown routes → `404` `{ success: false, message: ... }`.

---

## Authentication

JWT Bearer token. Get one from `/users/register` or `/users/login`, then send it on every protected request:

```
Authorization: Bearer <token>
```

- Token payload: `{ id, role }`, expires in `7d` (or `JWT_EXPIRES_IN`).
- Errors from the auth middleware:
  - `401` — no header, bad format, invalid token, expired token, or deleted user (each with a distinct message).
  - `403` — admin-required endpoint called by non-admin.

### Standard response shape

Success: `{ "success": true, "data": <object|array>, "count"?: number, "message"?: string }`
Error: `{ "success": false, "message": "<human-readable error>" }`

---

## Data Models

### User

| Field                     | Type     | Rules                                                 |
| ------------------------- | -------- | ----------------------------------------------------- |
| `_id`                     | ObjectId | 24-char MongoDB ID                                    |
| `fullname`                | String   | required, 2–50 chars                                  |
| `email`                   | String   | required, unique, lowercase, valid email format       |
| `password`                | String   | required, min 6 chars — **never returned** by the API |
| `role`                    | String   | `"customer"` (default) or `"admin"`                   |
| `createdAt` / `updatedAt` | Date     | auto timestamps                                       |

### Note

| Field                     | Type            | Rules                                                                  |
| ------------------------- | --------------- | ---------------------------------------------------------------------- |
| `_id`                     | ObjectId        | 24-char MongoDB ID                                                     |
| `title`                   | String          | required, max 120 chars                                                |
| `slug`                    | String          | auto-generated from title on create (unique), never accept from client |
| `content`                 | String          | default `""` — **omitted in list responses** (`GET /notes`)            |
| `summary`                 | String          | max 500 chars                                                          |
| `done`                    | Boolean         | default `false`                                                        |
| `tags`                    | String[]        | max 20 tags; empty strings trimmed/removed                             |
| `owner`                   | ObjectId (User) | set from the auth token, never from request body                       |
| `createdAt` / `updatedAt` | Date            | auto timestamps                                                        |

---

## Users Endpoints (`/api/v1/users`)

### 1. Register — `POST /users/register` 🔓 Public

**Body:**

```json
{ "fullname": "Jane Doe", "email": "jane@example.com", "password": "secret123" }
```

Role is forced to `"customer"` — never send `role`.

**201 Response:**

```json
{
  "success": true,
  "token": "<jwt>",
  "data": {
    "_id": "...",
    "fullname": "Jane Doe",
    "email": "jane@example.com",
    "role": "customer",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**Errors:** `400` missing fields / invalid email / short password · `409` email already registered.

### 2. Login — `POST /users/login` 🔓 Public

**Body:**

```json
{ "email": "jane@example.com", "password": "secret123" }
```

**200 Response:**

```json
{
  "success": true,
  "message": "Login successful.",
  "token": "<jwt>",
  "data": { "_id": "...", "fullname": "...", "email": "...", "role": "..." }
}
```

**Errors:** `400` missing email or password · `401` wrong email or wrong password (separate messages).

### 3. Get user by ID — `GET /users/:id` 🔒 Auth

**200 Response:** `{ "success": true, "data": <user without password> }`
**Errors:** `404` user not found.

### 4. Update user — `PATCH /users/:id` 🔒 Auth (self or admin only)

**Updatable field:** `fullname` only. `role`, `email`, `password` are stripped server-side; sending only those → `400`.

**Body:**

```json
{ "fullname": "New Name" }
```

**200 Response:** `{ "success": true, "data": <updated user without password> }`

**Errors:** `400` empty body / only restricted fields · `403` updating someone else's profile (non-admin) · `404` user not found.

### 5. List all users — `GET /users` 👑 Admin only

**200 Response:** `{ "success": true, "count": n, "data": [user, ...] }` (no passwords)
**Errors:** `403` not admin.

### 6. Delete user — `DELETE /users/:id` 👑 Admin only

**200 Response:** `{ "success": true, "message": "User \"Jane Doe\" (...) has been deleted successfully." }`
**Errors:** `404` user not found.

---

## Notes Endpoints (`/api/v1/notes`) — 🔒 all require Auth

### 1. Create note — `POST /notes`

**Body (title required):**

```json
{
  "title": "My First Note",
  "content": "Some text...",
  "summary": "Optional summary",
  "tags": ["work", "ideas"]
}
```

`owner` is taken from the token; `slug` is auto-generated — don't send either.

**201 Response:** `{ "success": true, "data": <full note incl. content, slug> }`

**Errors:** `400` missing/empty title · `422`-style validation (e.g. >20 tags, >120 title) via error handler.

### 2. List my notes — `GET /notes`

Returns the authenticated user's notes, newest first. **`content` is excluded** from each item to keep the list light.

**200 Response:**

```json
{ "success": true, "count": 2, "data": [ { "_id": "...", "title": "...", "slug": "...", "summary": "...", "tags": [...], "owner": "...", "createdAt": "...", "updatedAt": "..." } ] }
```

> Frontend tip: to show/edit full text, fetch the single note by id or slug afterwards.

### 3. Get note by slug — `GET /notes/slug/:slug`

**200 Response:** `{ "success": true, "data": <full note> }`
**Errors:** `404` no note with that slug for this user.

### 4. Get note by ID — `GET /notes/:id`

`id` must be a valid 24-char MongoDB ObjectId.

**Errors:** `400` invalid ObjectId format · `404` not found or not owned by you.

### 5. Update note — `PUT /notes/:id`

Owner or admin only. `owner` is stripped (can't reassign). Body must include at least one field. `slug` is not regenerated on update.

**Body (any subset):**

```json
{ "title": "Updated Title", "content": "New text", "summary": "New summary", "tags": ["a", "b"] }
```

**200 Response:** `{ "success": true, "data": <updated note> }`

**Errors:** `400` invalid ID / empty body · `403` not the owner · `404` not found.

### 6. Delete note — `DELETE /notes/:id`

Owner or admin only.

**200 Response:** `{ "success": true, "message": "Note \"<title>\" has been deleted successfully." }`
**Errors:** `400` invalid ID · `403` not the owner · `404` not found.

### 7. List all notes — `GET /notes/admin/all` 👑 Admin only

⚠️ Call this exact path — it must come before any `/:id`. Returns **all users' notes** with full `content`, and `owner` populated as `{ _id, fullname, email }`.

**200 Response:** `{ "success": true, "count": n, "data": [note, ...] }`
**Errors:** `403` not admin.

---

## Quick Status-Code Reference

| Code | Meaning                                                            |
| ---- | ------------------------------------------------------------------ |
| 200  | OK                                                                 |
| 201  | Created (register, create note)                                    |
| 400  | Bad request — missing/empty/invalid fields or ObjectId             |
| 401  | Not authenticated — missing/invalid/expired token, bad credentials |
| 403  | Forbidden — not the owner or not admin                             |
| 404  | Not found (also for unknown routes)                                |
| 409  | Conflict — duplicate email on register                             |

## Frontend Integration Checklist

1. Store the JWT from register/login (e.g. AsyncStorage) and attach `Authorization: Bearer <token>` to every `/notes` and authenticated `/users` request.
2. On `401` with "session has expired" / invalid token, clear stored token and return to login.
3. Use `GET /notes` for lists (no `content`) and `GET /notes/:id` or `/notes/slug/:slug` for the detail screen.
4. Always send `Content-Type: application/json`.
5. Never trust client-side role — the server enforces `customer`/`admin`; hide admin UI based on `data.role` from login response.
