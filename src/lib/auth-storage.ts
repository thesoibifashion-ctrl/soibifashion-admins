export type AuthUser = {
  id: string;
  email: string;
  role: string;
  [key: string]: unknown;
};

export type AuthSession = {
  accessToken: string;
  tokenType?: string;
  expiresIn?: string | number;
  user: AuthUser;
};

const STORAGE_KEY = "soibi-admin-auth";
let accessToken: string | null = null;
let currentUser: AuthUser | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function tokenIsValid(token: unknown): token is string {
  if (typeof token !== "string") return false;
  try {
    const payload = token.split(".")[1];
    if (!payload) return false;
    const claims = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return typeof claims.exp === "number" && claims.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function persist() {
  if (typeof window === "undefined") return;
  if (accessToken && currentUser) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken, user: currentUser }));
  } else {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

function clearSession() {
  accessToken = null;
  currentUser = null;
  if (typeof window !== "undefined") window.localStorage.removeItem(STORAGE_KEY);
  notify();
}

export const authStorage = {
  getToken: () => accessToken,
  getUser: () => currentUser,
  setSession: (session: AuthSession) => {
    if (!tokenIsValid(session.accessToken) || !session.user || typeof session.user.role !== "string") {
      clearSession();
      return false;
    }
    accessToken = session.accessToken;
    currentUser = session.user;
    persist();
    notify();
    return true;
  },
  setToken: (token: string) => {
    if (!tokenIsValid(token)) {
      clearSession();
      return;
    }
    accessToken = token;
    persist();
    notify();
  },
  removeToken: clearSession,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

export function initializeAuth(): void {
  if (typeof window === "undefined") return;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const session = JSON.parse(saved) as Partial<AuthSession>;
    if (!tokenIsValid(session.accessToken) || !session.user || typeof session.user.role !== "string") {
      clearSession();
      return;
    }
    accessToken = session.accessToken;
    currentUser = session.user;
    notify();
  } catch {
    clearSession();
  }
}

export function logout(): void {
  clearSession();
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    initializeAuth();
    if (event.newValue === null) clearSession();
  });
}
