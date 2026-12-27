"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";

export type User = { name: string };
export type ScoreEntry = { game: string; score: number; name: string };

type Session = {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  saveScore: (entry: ScoreEntry) => void;
};

const USER_KEY = "av_user";
const SCORES_KEY = "av_scores";

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// Devuelve el texto crudo para que el snapshot sea estable entre renders.
function readUser() {
  try {
    return localStorage.getItem(USER_KEY);
  } catch {
    return null;
  }
}

// En el servidor y en el primer render del cliente no hay sesión.
const readServerUser = () => null;

function parseUser(raw: string | null): User | null {
  try {
    const value = JSON.parse(raw ?? "null");
    return typeof value?.name === "string" ? { name: value.name } : null;
  } catch {
    return null;
  }
}

function login(user: User) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {}
  notify();
}

function logout() {
  try {
    localStorage.removeItem(USER_KEY);
  } catch {}
  notify();
}

function saveScore(entry: ScoreEntry) {
  try {
    const all = JSON.parse(localStorage.getItem(SCORES_KEY) ?? "[]");
    all.push({ ...entry, at: Date.now() });
    localStorage.setItem(SCORES_KEY, JSON.stringify(all));
  } catch {}
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, readUser, readServerUser);
  const session = useMemo(() => ({ user: parseUser(raw), login, logout, saveScore }), [raw]);

  return <SessionContext value={session}>{children}</SessionContext>;
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession requiere SessionProvider");
  return session;
}
