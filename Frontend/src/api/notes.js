// Every request to the server lives in this ONE file.
// Line 1: YOUR PC's IPv4 — never localhost (on the phone, localhost is the phone).
import { getToken } from './session';

export const API_URL = 'http://192.168.100.14:3000/api/v1';

// authFetch = fetch + the token. The guard on the server checks it.
export async function authFetch(url, options = {}) {
  const token = getToken();
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  // The server answered with an error (401, 404, 500...) — fetch
  // does not see that as an error, so we check it ourselves.
  let body = null;
  try {
    body = await res.json();
  } catch {
    // no JSON body (network error page etc.)
  }
  if (!res.ok) {
    throw new Error(body?.message || `Request failed with status ${res.status}`);
  }
  return body;
}

// GET /api/v1/notes — the authenticated user's notes (newest first).
export async function getNotes() {
  const body = await authFetch(`${API_URL}/notes`);
  return body.data;
}

// POST /api/v1/notes — create a note. The answer is the saved note with its _id.
export async function createNote({ title, content, summary, tags }) {
  const body = await authFetch(`${API_URL}/notes`, {
    method: 'POST',
    body: JSON.stringify({ title, content, summary, tags }),
  });
  return body.data;
}

// GET /api/v1/notes/:id — one full note (with content).
export async function getNote(id) {
  const body = await authFetch(`${API_URL}/notes/${id}`);
  return body.data;
}

// PUT /api/v1/notes/:id — update a note. changes = what to change.
export async function updateNote(id, changes) {
  const body = await authFetch(`${API_URL}/notes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(changes),
  });
  return body.data;
}

// DELETE /api/v1/notes/:id — delete a note.
export async function deleteNote(id) {
  await authFetch(`${API_URL}/notes/${id}`, { method: 'DELETE' });
}
