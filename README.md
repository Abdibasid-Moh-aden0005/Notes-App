# Notes App

A full-stack mobile notes application. The **Frontend** is an Expo / React Native
app (Expo Router + NativeWind), and the **Backend** is a Node.js / Express +
MongoDB REST API secured with JWT.

Users create an account, log in, and manage their own private notes. Each note has a
title, optional summary and content, tags, and a `done` state for checking items off.

---

## What the app does

### Authentication

- **Register** a new account (`fullname`, `email`, `password`). Role is always
  forced to `customer`.
- **Log in** with email and password.
- **Stay logged in** — the JWT is saved in `AsyncStorage` and restored on app start
  (the start screen redirects to `/notes` if a token exists, otherwise `/login`).
- **Log out** — clears the stored token and returns to the login screen.
- Every protected request sends `Authorization: Bearer <token>`.

### Notes

- **Create** a note with a title (required) plus optional summary, content, and tags.
  The `slug` and `owner` are generated server-side.
- **List** the current user's notes, newest first, in a scrollable list with
  pull-to-refresh. The list is lightweight — note `content` is omitted.
- **Toggle done** — tap a note card to mark it done/undone (green filled circle vs.
  hollow grey circle, title struck through when done).
- **Delete** — long-press a note card and confirm in the alert.
- **Empty state** — a friendly message is shown when the user has no notes.
- **Error banner** — failed requests show a readable message with a "Try again" button.
- `Get note by ID` / `by slug` is available in the API for fetching full content.

### Admin (role-gated, server-enforced)

- List all users.
- Delete any user.
- List all notes from every user (with full content and populated owner info).

> The client never trusts a user-supplied role — the server enforces
> `customer` / `admin`, and admin UI should be hidden based on `data.role`
> returned from login.

---

## Tech stack

| Layer    | Stack                                                                                    |
| -------- | ---------------------------------------------------------------------------------------- |
| Frontend | Expo 58, React Native 0.88, Expo Router, React 19, NativeWind 5 (Tailwind), AsyncStorage |
| Backend  | Node.js, Express, MongoDB (Mongoose), JWT (`jsonwebtoken`), bcrypt                       |
| API base | `http://<host>:<PORT>/api/v1`                                                            |

---

## API overview

All bodies are JSON. Success responses follow
`{ "success": true, "data": ..., "count"?: number, "message"?: string }`
and errors follow `{ "success": false, "message": "..." }`.

### Users — `/api/v1/users`

| Method | Path              | Access            | Purpose                     |
| ------ | ----------------- | ----------------- | --------------------------- |
| POST   | `/users/register` | Public            | Create account, returns JWT |
| POST   | `/users/login`    | Public            | Log in, returns JWT         |
| GET    | `/users/:id`      | Auth              | Fetch a user (no password)  |
| PATCH  | `/users/:id`      | Auth (self/admin) | Update `fullname` only      |
| GET    | `/users`          | Admin             | List all users              |
| DELETE | `/users/:id`      | Admin             | Delete a user               |

### Notes — `/api/v1/notes` (all require auth)

| Method | Path                | Purpose                                    |
| ------ | ------------------- | ------------------------------------------ |
| POST   | `/notes`            | Create a note                              |
| GET    | `/notes`            | List my notes (newest first, no `content`) |
| GET    | `/notes/slug/:slug` | Get one full note by slug                  |
| GET    | `/notes/:id`        | Get one full note by ID                    |
| PUT    | `/notes/:id`        | Update a note (owner/admin)                |
| DELETE | `/notes/:id`        | Delete a note (owner/admin)                |
| GET    | `/notes/admin/all`  | List every user's notes (admin)            |

### Data models

**User** — `fullname` (2–50), `email` (unique, lowercase), `password` (min 6,
never returned), `role` (`customer` | `admin`), timestamps.

**Note** — `title` (required, ≤120), `slug` (auto, unique), `content` (default `""`,
omitted from list), `summary` (≤500), `tags[]` (≤20), `owner` (from token),
timestamps.

### Status codes

`200` OK · `201` Created · `400` Bad request · `401` Unauthenticated · `403`
Forbidden · `404` Not found · `409` Duplicate email.

---

## Project structure

```
Notes-App/
├── Backend/            Express + MongoDB REST API
│   ├── API.md          Full API reference (source of truth)
│   ├── server.js       App entry, mounts /api/v1
│   └── src/
│       ├── models/     User & Note schemas
│       ├── controllers/ users & notes logic
│       ├── routes/     users & notes routes
│       ├── middleware/ JWT auth + role guard
│       └── config/     MongoDB connection
└── Frontend/           Expo / React Native app
    └── src/
        ├── app/        index (start), login, notes screens
        ├── api/        auth, notes, session helpers
        └── components/ Header, NoteInput, NoteItem, EmptyState, ErrorBanner
```

---

## Getting started

### Backend

```bash
cd Backend
npm install
npm start        # listens on PORT (default 3000), needs MongoDB
```

### Frontend

```bash
cd Frontend
npm install
npx expo start -c         # expo start
```

Set the API base URL in `Frontend/src/api/notes.js` to your machine's LAN IPv4
(not `localhost` when testing on a physical phone), e.g.
`http://192.168.x.x:3000/api/v1`.

---

## Notes for integrators

1. Store the JWT and attach `Authorization: Bearer <token>` on every protected call.
2. On `401` (expired/invalid token) clear storage and return to login.
3. Use `GET /notes` for lists, then `GET /notes/:id` or `/notes/slug/:slug` for
   full detail (content is not in the list response).
4. Always send `Content-Type: application/json`.
5. Never trust client-side role — the server enforces access.

See [`Backend/API.md`](Backend/API.md) for the complete endpoint-by-endpoint reference.
