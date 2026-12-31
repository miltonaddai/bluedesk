import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { LoadState } from "@/components/LoadState";
import { useAccount } from "./account";
import { rememberWorkspace, storedWorkspace } from "./lastWorkspace";
import { ApiError, api, messageOf } from "./api";
import { initialsOf } from "./utils";
import * as seed from "./seedData";
import type { Agent, Article, Channel, Customer, Order, Ticket } from "./seedData";

export type Role = Agent["role"];

export interface Invite {
  id: string;
  email: string;
  role: Role;
  expiresAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  channels: Channel[];
  isSample: boolean;
  /** The signed-in account's role; null in the sample. */
  role: Role | null;
  members: Array<Pick<Agent, "id" | "name" | "email" | "role">>;
  /** Pending invites. Only admins receive these. */
  invites: Invite[];
}

export interface NewWorkspace {
  name: string;
  website: string;
  channels: Channel[];
}

/* ---------- Everything the dashboard shows for one workspace ---------- */

interface WorkspaceData {
  workspace: Pick<Workspace, "id" | "name" | "slug" | "website" | "isSample" | "role" | "invites">;
  /** The signed-in member comes first. */
  agents: Agent[];
  customers: Customer[];
  orders: Record<string, Order[]>;
  tickets: Ticket[];
  articles: Article[];
  cannedResponses: typeof seed.cannedResponses;
  channels: typeof seed.channels;
  slaPolicies: typeof seed.slaPolicies;
}

const SAMPLE: WorkspaceData = {
  workspace: { id: "ws_sample", name: "Sample Store", slug: "sample-store", website: "samplestore.example", isSample: true, role: null, invites: [] },
  agents: seed.agents,
  customers: seed.customers,
  orders: seed.orders,
  tickets: seed.tickets,
  articles: seed.articles,
  cannedResponses: seed.cannedResponses,
  channels: seed.channels,
  slaPolicies: seed.slaPolicies,
};

function dataFor(ws: Workspace, userId: string): WorkspaceData {
  if (ws.isSample) return SAMPLE;
  const team = ws.members.map((m, i): Agent => ({ ...m, initials: initialsOf(m.name), color: seed.agents[i % seed.agents.length].color, online: m.id === userId, team: "Support" }));
  const admin = team.find((a) => a.role === "Admin") ?? team[0];
  return {
    workspace: ws,
    agents: [...team.filter((a) => a.id === userId), ...team.filter((a) => a.id !== userId)],
    customers: [],
    orders: {},
    tickets: [],
    articles: [],
    cannedResponses: seed.cannedResponses.map((c) => ({ ...c, body: c.body.replace("Sample Store", ws.name) })),
    channels: seed.channels.filter((c) => ws.channels.includes(c.kind)).map((c) => ({ ...c, detail: "Not connected yet", status: "Setup needed" })),
    slaPolicies: seed.slaPolicies.map((p) => ({ ...p, escalate: p.escalate === seed.agents[0].name ? admin.name : p.escalate })),
  };
}

/** Defaults to the sample, which is what the marketing site and example store show. */
const DataContext = createContext<WorkspaceData>(SAMPLE);
export const useWorkspaceData = () => useContext(DataContext);

/* ---------- Which workspaces exist, and which one is open ---------- */

interface WorkspacesValue {
  workspaces: Workspace[];
  current: Workspace | null;
  select: (id: string) => void;
  create: (input: NewWorkspace) => Promise<void>;
  /** Creates an invite for the open workspace and returns the link to share. */
  invite: (email: string, role: Role) => Promise<string>;
  cancelInvite: (id: string) => Promise<void>;
  setRole: (userId: string, role: Role) => Promise<void>;
  removeMember: (userId: string) => Promise<void>;
}

const WorkspacesContext = createContext<WorkspacesValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { expire } = useAccount();
  const [workspaces, setWorkspaces] = useState<Workspace[] | null>(null);
  const [selectedId, setSelectedId] = useState(storedWorkspace);
  const [error, setError] = useState<string | null>(null);

  const call = useCallback(
    async <T,>(path: string, method?: string, body?: unknown) => {
      try {
        return await api<T>(`/workspaces${path}`, method, body);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) expire();
        throw err;
      }
    },
    [expire],
  );

  const load = useCallback(() => {
    setError(null);
    call<{ items: Workspace[] }>("").then(
      (r) => setWorkspaces(r.items),
      (e) => setError(messageOf(e)),
    );
  }, [call]);
  // Once per sign-in; `call` changes identity whenever the account does
  useEffect(load, []);

  const value = useMemo<WorkspacesValue>(() => {
    const list = workspaces ?? [];
    // With nothing remembered on this device, open the newest real workspace. The sample is only opened on request.
    const current = list.find((w) => w.id === selectedId) ?? list.find((w) => !w.isSample) ?? null;
    const select = (id: string) => {
      setSelectedId(id);
      rememberWorkspace(id);
    };
    const team = `/${current?.id}`;
    const apply = (id: string | undefined, next: Workspace | null) => setWorkspaces((prev) => (prev ?? []).flatMap((w) => (w.id !== id ? [w] : next ? [next] : [])));
    return {
      workspaces: list,
      current,
      select,
      create: async (input) => {
        const ws = await call<Workspace>("", "POST", input);
        setWorkspaces((prev) => [ws, ...(prev ?? [])]);
        select(ws.id);
      },
      invite: async (email, role) => {
        const r = await call<{ token: string; workspace: Workspace }>(`${team}/invites`, "POST", { email, role });
        apply(current?.id, r.workspace);
        return `${window.location.origin}/invite/${r.token}`;
      },
      cancelInvite: async (id) => apply(current?.id, (await call<{ workspace: Workspace }>(`${team}/invites/${id}`, "DELETE")).workspace),
      setRole: async (userId, role) => apply(current?.id, (await call<{ workspace: Workspace }>(`${team}/members/${userId}`, "PATCH", { role })).workspace),
      removeMember: async (userId) => apply(current?.id, (await call<{ workspace: Workspace | null }>(`${team}/members/${userId}`, "DELETE")).workspace),
    };
  }, [workspaces, selectedId, call]);

  if (!workspaces) return <LoadState error={error} onRetry={load} />;
  return <WorkspacesContext.Provider value={value}>{children}</WorkspacesContext.Provider>;
}

export function useWorkspaces() {
  const ctx = useContext(WorkspacesContext);
  if (!ctx) throw new Error("useWorkspaces must be used within WorkspaceProvider");
  return ctx;
}

/** Provides the open workspace's data, or sends people to onboarding when there isn't one. */
export function ActiveWorkspace({ children }: { children: ReactNode }) {
  const { current } = useWorkspaces();
  const { user } = useAccount();
  const data = useMemo(() => current && user && dataFor(current, user.id), [current, user]);
  if (!data) return <Navigate to="/onboarding" replace />;
  return (
    <DataContext.Provider value={data}>
      {/* Remount on switch so no state leaks between workspaces */}
      <Fragment key={data.workspace.id}>{children}</Fragment>
    </DataContext.Provider>
  );
}
