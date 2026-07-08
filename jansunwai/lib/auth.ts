const SESSION_KEY = "jansunwai:session:v1";

// Demo credential only — replace with a real auth API (JWT/session cookie)
// once the backend exists. Never ship hardcoded credentials to production.
const DEMO_CREDENTIALS = {
  username: "mp_office",
  password: "constituency2026",
};

export interface Session {
  username: string;
  role: "admin";
  loggedInAt: string;
}

export function login(username: string, password: string): boolean {
  if (
    username.trim() === DEMO_CREDENTIALS.username &&
    password === DEMO_CREDENTIALS.password
  ) {
    const session: Session = {
      username,
      role: "admin",
      loggedInAt: new Date().toISOString(),
    };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return true;
  }
  return false;
}

export function logout() {
  window.localStorage.removeItem(SESSION_KEY);
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function isLoggedIn(): boolean {
  return getSession() !== null;
}
