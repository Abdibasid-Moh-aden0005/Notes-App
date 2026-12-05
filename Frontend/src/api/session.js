// Where the token lives: memory while the app is open + AsyncStorage
// so the user stays logged in after closing the app (auto-login).
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@notes_app_token';

let token = null;

// Called when the app starts: read the token from the phone's storage.
export async function loadSession() {
  try {
    token = await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    token = null;
  }
  return token;
}

// After login: keep the token in memory AND in storage.
export async function saveSession(newToken) {
  token = newToken;
  await AsyncStorage.setItem(TOKEN_KEY, newToken);
}

// Log out = forget the token in both places. The server is not asked.
export async function clearSession() {
  token = null;
  await AsyncStorage.removeItem(TOKEN_KEY);
}

// api/notes.js asks this for the token on every request.
export function getToken() {
  return token;
}
