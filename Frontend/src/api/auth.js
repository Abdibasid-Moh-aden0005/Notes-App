// The login and register requests.
import { API_URL, authFetch } from "./notes";

// POST /api/v1/users/login — the answer holds the token.
export async function login(email, password) {
  const body = await authFetch(`${API_URL}/users/login`, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return { token: body.token, user: body.data };
}

// POST /api/v1/users/register — the answer also holds a token.
export async function register(fullname, email, password) {
  const body = await authFetch(`${API_URL}/users/register`, {
    method: "POST",
    body: JSON.stringify({ fullname, email, password }),
  });
  return { token: body.token, user: body.data };
}
