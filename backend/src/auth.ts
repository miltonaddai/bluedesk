import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Router, type Request, type RequestHandler, type Response } from "express";
import { db } from "./db.js";
import { parseEmail, text } from "./validate.js";

const SESSION_COOKIE = "bluedesk_session";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_FAILURES = 10;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;

export interface User {
  id: string;
  name: string;
  email: string;
}

const findByEmail = db.prepare("SELECT id, name, email, password_hash FROM users WHERE email = ?");
const insertUser = db.prepare("INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING");
const insertSession = db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)");
const deleteSession = db.prepare("DELETE FROM sessions WHERE token_hash = ?");
const deleteExpired = db.prepare("DELETE FROM sessions WHERE expires_at <= ?");
const findBySession = db.prepare("SELECT u.id, u.name, u.email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?");

/** Session and invite tokens are random, so a plain hash is enough to keep a leaked database from exposing them. */
export const newToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

const derive = promisify(scrypt) as (password: string, salt: Buffer, length: number) => Promise<Buffer>;

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}:${(await derive(password, salt, 64)).toString("base64")}`;
}

async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":").map((part) => Buffer.from(part, "base64"));
  return timingSafeEqual(await derive(password, salt, 64), hash);
}

/** Checked when an email has no account, so sign-in takes the same time either way. */
const decoyHash = hashPassword(newToken());

function sessionToken(req: Request) {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === SESSION_COOKIE) return value;
  }
  return undefined;
}

const cookieOptions = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" } as const;

function startSession(res: Response, userId: string) {
  const token = newToken();
  const now = Date.now();
  deleteExpired.run(new Date(now).toISOString());
  insertSession.run(hashToken(token), userId, new Date(now + SESSION_MS).toISOString());
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_MS });
}

function currentUser(req: Request) {
  const token = sessionToken(req);
  return token ? (findBySession.get(hashToken(token), new Date().toISOString()) as unknown as User | undefined) : undefined;
}

/** Rejects signed-out requests and puts the account on `res.locals.user`. */
export const requireUser: RequestHandler = (req, res, next) => {
  const user = currentUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to continue." });
    return;
  }
  res.locals.user = user;
  next();
};

const failures = new Map<string, { count: number; until: number }>();

export const auth = Router();

auth.get("/me", (req, res) => {
  res.json({ user: currentUser(req) ?? null });
});

auth.post("/signup", async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = text(body.name);
  const email = parseEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  const errors: Record<string, string> = {};
  if (!name || name.length > 80) errors.name = "Enter your name (up to 80 characters).";
  if (!email) errors.email = "Enter a valid email address.";
  if (password.length < 8 || password.length > 200) errors.password = "Use at least 8 characters.";
  if (!email || Object.keys(errors).length > 0) {
    res.status(400).json({ error: "Some details need fixing.", errors });
    return;
  }

  const user: User = { id: `usr_${randomUUID()}`, name, email };
  const { changes } = insertUser.run(user.id, name, email, await hashPassword(password), new Date().toISOString());
  if (changes === 0) {
    res.status(409).json({ error: "That email is taken.", errors: { email: "This email already has an account. Sign in instead." } });
    return;
  }
  startSession(res, user.id);
  res.status(201).json({ user });
});

auth.post("/login", async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const email = parseEmail(body.email) ?? "";
  const password = typeof body.password === "string" ? body.password.slice(0, 201) : "";

  const now = Date.now();
  for (const [key, f] of failures) if (f.until <= now) failures.delete(key);
  const key = `${req.ip} ${email}`;
  const failed = failures.get(key) ?? { count: 0, until: now + FAILURE_WINDOW_MS };
  if (failed.count >= MAX_FAILURES) {
    res.status(429).json({ error: "Too many attempts. Wait 15 minutes, then try again." });
    return;
  }
  // Counted before the slow check so parallel guesses can't slip past the limit
  failed.count++;
  failures.set(key, failed);

  const row = findByEmail.get(email) as unknown as (User & { password_hash: string }) | undefined;
  const ok = await verifyPassword(password, row?.password_hash ?? (await decoyHash));
  if (!row || !ok) {
    res.status(400).json({ error: "That email and password don't match." });
    return;
  }
  failures.delete(key);
  startSession(res, row.id);
  res.json({ user: { id: row.id, name: row.name, email: row.email } });
});

auth.post("/logout", (req, res) => {
  const token = sessionToken(req);
  if (token) deleteSession.run(hashToken(token));
  res.clearCookie(SESSION_COOKIE, cookieOptions);
  res.json({ user: null });
});
