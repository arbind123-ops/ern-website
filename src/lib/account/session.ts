"use client";
/**
 * PREVIEW ACCOUNT STORE. Keeps the signed-in fan, their league entries and club
 * registrations in this browser's localStorage so the flows can be demoed end to end.
 * Production replaces this with Auth.js (phone OTP) + Postgres (User, LeagueEntry,
 * TournamentTeam, Order, Payment), and nothing about payments is trusted from the browser.
 */
import { useSyncExternalStore } from "react";

export type LeagueEntryRec = {
  league: string;
  leagueName: string;
  type: "classic" | "survival";
  teamId: number;
  teamName: string;
  status: "paid_pending_join" | "joined";
  code?: string;
  receipt: string;
  gatewayRef: string;
  amountPaisa: number;
  at: string;
};

export type ClubPlayerRec = { name: string; pos: "GK" | "DEF" | "MID" | "FWD"; no: number; dob: string; phone: string };
export type ClubRegRec = {
  season: string;
  club: string;
  clubName: string;
  players: ClubPlayerRec[];
  status: "pending_verification" | "approved";
  receipt: string;
  gatewayRef: string;
  amountPaisa: number;
  at: string;
};

export type Session = {
  user: { name: string; phone: string; email?: string; createdAt: string } | null;
  entries: LeagueEntryRec[];
  clubs: ClubRegRec[];
};

const KEY = "ern-preview-session";
const EVT = "ern-session-change";
const EMPTY: Session = { user: null, entries: [], clubs: [] };
let cacheRaw: string | null = null;
let cache: Session = EMPTY;

function read(): Session {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch {}
  if (raw === cacheRaw) return cache;
  cacheRaw = raw;
  try { cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY; } catch { cache = EMPTY; }
  return cache;
}

function write(next: Session) {
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  window.dispatchEvent(new Event(EVT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
}

export function useSession(): Session {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const sessionActions = {
  signIn(user: { name: string; phone: string; email?: string }) {
    write({ ...read(), user: { ...user, createdAt: new Date().toISOString() } });
  },
  signOut() {
    write(EMPTY);
  },
  addEntry(e: LeagueEntryRec) {
    const s = read();
    write({ ...s, entries: [e, ...s.entries.filter((x) => !(x.league === e.league && x.teamId === e.teamId))] });
  },
  markJoined(league: string, teamId: number) {
    const s = read();
    write({ ...s, entries: s.entries.map((x) => (x.league === league && x.teamId === teamId ? { ...x, status: "joined" } : x)) });
  },
  addClub(c: ClubRegRec) {
    const s = read();
    write({ ...s, clubs: [c, ...s.clubs.filter((x) => !(x.season === c.season && x.club === c.club))] });
  },
};

/** Nepali mobile numbers: 10 digits starting 97 or 98. */
export const isNepaliMobile = (v: string) => /^9[78]\d{8}$/.test(v.replace(/[\s-]/g, "").replace(/^\+?977/, ""));
export const normalizePhone = (v: string) => v.replace(/[\s-]/g, "").replace(/^\+?977/, "");
