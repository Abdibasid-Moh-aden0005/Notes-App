# Frontend Progress — Notes App

Session goal: match the Practical Activity Guides #7, #8, #9 designs while keeping the
backend fields (`title`, `summary`, `content`, `tags`, `done`).

## Backend recap (from `.SKILL/backend-info/SKILL.md`)

- Base URL: `http://192.168.100.14:3000/api/v1`
- Auth: `Authorization: Bearer <token>`
- Notes (all require auth):
  - `GET /notes` — list; `content` is omitted.
  - `POST /notes` — create; body `{ title, content, summary, tags }`; `slug`/`owner` server-side.
  - `GET /notes/:id` — full note.
  - `PUT /notes/:id` — update any subset, e.g. `{ done: true }`.
  - `DELETE /notes/:id` — delete.
- Note model: `title`, `slug`, `content`, `summary`, `done`, `tags[]`, `owner`, timestamps.
- Users: `POST /users/register`, `POST /users/login`, `GET/PATCH/DELETE /users/:id`, admin list/delete.

## What was changed this session

### `src/components/NoteItem.jsx`

- Matched the PDF card design: `bg-white rounded-xl px-4 py-4 mb-3 flex-row items-center`.
- Not done: hollow grey circle (`w-5 h-5 rounded-full border-2 border-gray-300`).
- Done: filled green circle (`bg-green-600`) and grey title with `line-through`.
- Kept backend extras below the title: optional `summary` and tag chips.
- No shadow, no slug shown (PDF design).

### `src/components/NoteInput.jsx`

- Matched PDF input row: white `rounded-xl` input + green Add button (`ml-2 justify-center`).
- Placeholder changed to `Write a new note...`.
- Add button shows `Adding...` while saving.
- Added extra inputs for backend fields:
  - `Summary (optional)`
  - `Content (optional)` (multiline)
  - Tag chips: `design`, `technology`, `sports` (toggle selected/unselected).
- Exported `TAGS` constant for easy future updates.

### `src/app/notes.jsx`

- State now holds `text`, `summary`, `content`, and `tags`.
- `handleAdd` sends all fields: `{ title, summary, content, tags }` and clears the form.
- `handleToggle` now updates `done` (`{ done: !note.done }`) instead of resending the title.
- `confirmDelete` matches the PDF alert: title `Delete note?`, message = note title, buttons
  `CANCEL` / `DELETE`.
- Added logout: `clearSession()` + `router.replace("/")`, passed to `<Header onLogout={...} />`.
- Removed unused `useEffect` / `Text` imports.

### `src/api/notes.js`

- `createNote` now accepts and sends `tags`.

### `src/components/Header.jsx`

- Matched PDF: title `My Notes` with grey count text (`text-gray-500`), removed the border.
- Kept the `Log out` link (Guide #9).

### `src/app/_layout.jsx`

- Set `headerShown: false` for `login` and `notes` so the custom PDF-style header is not
  duplicated by the Expo Router stack header.

## Design reference (from the PDFs)

- Card: `bg-white rounded-xl px-4 py-4 mb-3 flex-row items-center`
- Done indicator: green filled circle; undone: hollow grey circle.
- Done title: `text-base text-gray-400 line-through`.
- Input: `bg-white rounded-xl px-4 py-3 text-base`, Add button
  `bg-green-600 rounded-xl px-5 ml-2 justify-center`, label `text-white font-semibold text-base`.
- Background: light grey (`bg-gray-50`).

## Verification

- Ran `npx eslint` on all changed files: no errors.
- Ran `npx prettier --write` on changed files.
- `npm run lint` reports only pre-existing warnings in `src/app/login.jsx`
  (`Alert`, `Link`, `handleLogout` unused).

## Later / to update

- Replace the fixed tags `design`, `technology`, `sports` in `NoteInput.jsx` when the real
  tag list is ready.
- Optional PDF bonuses not implemented: done count in header ("2 of 5 done"), pull-to-refresh
  spinner tied to `loading`, rename button in the delete alert.
