import { randomUUID } from "node:crypto";
import { Router, type Request, type Response } from "express";
import { hashToken, newToken, requireUser, type User } from "./auth.js";
import { db, transaction } from "./db.js";
import { parseEmail, text } from "./validate.js";

const CHANNELS = ["chat", "email", "whatsapp", "instagram"];
const ROLES = ["Admin", "Supervisor", "Agent"] as const;
type Role = (typeof ROLES)[number];
const INVITE_MS = 7 * 24 * 60 * 60 * 1000;

interface WorkspaceRow {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  channels: string;
  is_sample: number;
  created_at: string;
  /** The signed-in account's role; null in the sample, which nobody belongs to. */
  role: Role | null;
}

interface InviteRow {
  id: string;
  workspace_id: string;
  workspace_name: string;
  email: string;
  role: Role;
}

const VISIBLE = `
  SELECT w.*, m.role FROM workspaces w
  LEFT JOIN members m ON m.workspace_id = w.id AND m.user_id = ?
  WHERE (m.user_id IS NOT NULL OR w.is_sample = 1)`;
const listWorkspaces = db.prepare(`${VISIBLE} ORDER BY w.is_sample, w.created_at DESC`);
const findWorkspace = db.prepare(`${VISIBLE} AND w.id = ?`);
const slugTaken = db.prepare("SELECT 1 FROM workspaces WHERE slug = ?");
const insertWorkspace = db.prepare("INSERT INTO workspaces (id, name, slug, website, channels, created_at) VALUES (?, ?, ?, ?, ?, ?)");

const listMembers = db.prepare("SELECT u.id, u.name, u.email, m.role FROM members m JOIN users u ON u.id = m.user_id WHERE m.workspace_id = ? ORDER BY m.created_at, u.id");
const findMember = db.prepare("SELECT role FROM members WHERE workspace_id = ? AND user_id = ?");
const memberByEmail = db.prepare("SELECT 1 FROM members m JOIN users u ON u.id = m.user_id WHERE m.workspace_id = ? AND u.email = ?");
const countAdmins = db.prepare("SELECT count(*) AS n FROM members WHERE workspace_id = ? AND role = 'Admin'");
const insertMember = db.prepare("INSERT INTO members (workspace_id, user_id, role, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING");
const updateRole = db.prepare("UPDATE members SET role = ? WHERE workspace_id = ? AND user_id = ?");
const deleteMember = db.prepare("DELETE FROM members WHERE workspace_id = ? AND user_id = ?");

const listInvites = db.prepare("SELECT id, email, role, expires_at AS expiresAt FROM invites WHERE workspace_id = ? ORDER BY created_at");
const saveInvite = db.prepare(`
  INSERT INTO invites (id, workspace_id, email, role, token_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT (workspace_id, email) DO UPDATE SET role = excluded.role, token_hash = excluded.token_hash, expires_at = excluded.expires_at`);
const findInvite = db.prepare(`
  SELECT i.id, i.workspace_id, w.name AS workspace_name, i.email, i.role
  FROM invites i JOIN workspaces w ON w.id = i.workspace_id WHERE i.token_hash = ? AND i.expires_at > ?`);
const deleteInvite = db.prepare("DELETE FROM invites WHERE workspace_id = ? AND id = ?");

const userOf = (res: Response) => res.locals.user as User;

function toWorkspace(row: WorkspaceRow) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    website: row.website,
    channels: JSON.parse(row.channels) as string[],
    isSample: row.is_sample === 1,
    createdAt: row.created_at,
    role: row.role,
    members: listMembers.all(row.id),
    invites: row.role === "Admin" ? listInvites.all(row.id) : [],
  };
}

const visibleWorkspace = (userId: string, id: string) => findWorkspace.get(userId, id) as unknown as WorkspaceRow | undefined;

/** Answers 404 or 403 and returns undefined unless the signed-in account is an admin of `:id`. */
function adminWorkspace(req: Request<{ id: string }>, res: Response) {
  const row = visibleWorkspace(userOf(res).id, req.params.id);
  if (!row) res.status(404).json({ error: "Workspace not found." });
  else if (row.role !== "Admin") res.status(403).json({ error: "Only admins can manage the team." });
  else return row;
  return undefined;
}

function uniqueSlug(name: string) {
  const base =
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "workspace";
  let slug = base;
  for (let n = 2; slugTaken.get(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** Accepts "shop.com" or a full URL and keeps the host. Returns undefined when it isn't a website. */
function parseHost(input: string) {
  try {
    const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    return url.hostname.includes(".") && !url.username ? url.host : undefined;
  } catch {
    return undefined;
  }
}

export const workspaces = Router();
workspaces.use(requireUser);

workspaces.get("/", (_req, res) => {
  res.json({ items: (listWorkspaces.all(userOf(res).id) as unknown as WorkspaceRow[]).map(toWorkspace) });
});

workspaces.post("/", (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = text(body.name);
  const websiteInput = text(body.website);
  const website = websiteInput ? parseHost(websiteInput) : null;
  const requested: unknown[] = Array.isArray(body.channels) ? body.channels : [];
  const channels = CHANNELS.filter((c) => requested.includes(c));

  const errors: Record<string, string> = {};
  if (!name || name.length > 60) errors.name = "Enter a workspace name (up to 60 characters).";
  if (website === undefined) errors.website = "Enter a website like yourstore.com, or leave it blank.";
  if (channels.length === 0) errors.channels = "Pick at least one channel.";
  if (Object.keys(errors).length > 0) {
    res.status(400).json({ error: "Some details need fixing.", errors });
    return;
  }

  const user = userOf(res);
  const id = `ws_${randomUUID()}`;
  const now = new Date().toISOString();
  transaction(() => {
    insertWorkspace.run(id, name, uniqueSlug(name), website ?? null, JSON.stringify(channels), now);
    insertMember.run(id, user.id, "Admin", now);
  });
  res.status(201).json(toWorkspace(visibleWorkspace(user.id, id)!));
});

/* ---------- Team ---------- */

// There is no outgoing email yet, so the admin gets the token back and shares the link themselves.
// Inviting the same address again replaces the earlier link.
workspaces.post("/:id/invites", (req, res) => {
  const ws = adminWorkspace(req, res);
  if (!ws) return;
  const email = parseEmail(req.body?.email);
  const role = ROLES.find((r) => r === req.body?.role);
  const errors: Record<string, string> = {};
  if (!email) errors.email = "Enter a valid email address.";
  else if (memberByEmail.get(ws.id, email)) errors.email = "This person is already on the team.";
  if (!role) errors.role = "Pick a role.";
  if (!email || !role || errors.email) {
    res.status(400).json({ error: "Some details need fixing.", errors });
    return;
  }
  const token = newToken();
  const now = Date.now();
  saveInvite.run(`inv_${randomUUID()}`, ws.id, email, role, hashToken(token), new Date(now + INVITE_MS).toISOString(), new Date(now).toISOString());
  res.status(201).json({ token, workspace: toWorkspace(ws) });
});

workspaces.delete("/:id/invites/:inviteId", (req, res) => {
  const ws = adminWorkspace(req, res);
  if (!ws) return;
  deleteInvite.run(ws.id, req.params.inviteId);
  res.json({ workspace: toWorkspace(ws) });
});

const isLastAdmin = (workspaceId: string, role: Role) => role === "Admin" && (countAdmins.get(workspaceId) as { n: number }).n === 1;

workspaces.patch("/:id/members/:userId", (req, res) => {
  const ws = adminWorkspace(req, res);
  if (!ws) return;
  const role = ROLES.find((r) => r === req.body?.role);
  const member = findMember.get(ws.id, req.params.userId) as { role: Role } | undefined;
  if (!role) res.status(400).json({ error: "Pick a role." });
  else if (!member) res.status(404).json({ error: "That person is no longer on the team." });
  else if (role !== "Admin" && isLastAdmin(ws.id, member.role)) res.status(409).json({ error: "A workspace needs at least one admin. Make someone else an admin first." });
  else {
    updateRole.run(role, ws.id, req.params.userId);
    res.json({ workspace: toWorkspace(visibleWorkspace(userOf(res).id, ws.id)!) });
  }
});

/** Admins can remove anyone; everyone can remove themselves. `workspace` is null once you've left. */
workspaces.delete("/:id/members/:userId", (req, res) => {
  const user = userOf(res);
  const leaving = req.params.userId === user.id;
  const ws = leaving ? visibleWorkspace(user.id, req.params.id) : adminWorkspace(req, res);
  if (!ws) {
    if (leaving) res.status(404).json({ error: "Workspace not found." });
    return;
  }
  const member = findMember.get(ws.id, req.params.userId) as { role: Role } | undefined;
  if (!member) res.status(404).json({ error: "That person is no longer on the team." });
  else if (isLastAdmin(ws.id, member.role)) res.status(409).json({ error: "A workspace needs at least one admin. Make someone else an admin first." });
  else {
    deleteMember.run(ws.id, req.params.userId);
    res.json({ workspace: leaving ? null : toWorkspace(ws) });
  }
});

/* ---------- Accepting an invite ---------- */

export const invites = Router();

function openInvite(token: string, res: Response) {
  const invite = findInvite.get(hashToken(token), new Date().toISOString()) as unknown as InviteRow | undefined;
  if (!invite) res.status(404).json({ error: "This invite has expired or was cancelled. Ask an admin for a new link." });
  return invite;
}

invites.get("/:token", (req, res) => {
  const invite = openInvite(req.params.token, res);
  if (invite) res.json({ workspaceName: invite.workspace_name, email: invite.email, role: invite.role });
});

invites.post("/:token/accept", requireUser, (req, res) => {
  const invite = openInvite(String(req.params.token), res);
  if (!invite) return;
  const user = userOf(res);
  if (user.email !== invite.email) {
    res.status(403).json({ error: `This invite is for ${invite.email}. Sign in with that email to join.` });
    return;
  }
  transaction(() => {
    insertMember.run(invite.workspace_id, user.id, invite.role, new Date().toISOString());
    deleteInvite.run(invite.workspace_id, invite.id);
  });
  res.json({ workspaceId: invite.workspace_id });
});
