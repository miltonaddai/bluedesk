import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Message, Priority, Status, Ticket } from "./seedData";
import { useAccount } from "./account";
import { useWorkspaceData } from "./workspace";

interface StoreValue {
  tickets: Ticket[];
  updateTicket: (id: string, patch: Partial<Pick<Ticket, "status" | "priority" | "assigneeId" | "unread" | "tags">>) => void;
  bulkUpdate: (ids: string[], patch: Partial<Pick<Ticket, "status" | "priority" | "assigneeId">>) => void;
  addMessage: (ticketId: string, kind: Message["kind"], body: string, attachments?: string[]) => void;
  me: string;
}

const StoreContext = createContext<StoreValue | null>(null);

/** Working copy of the active workspace's tickets. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const { agents, tickets: initialTickets } = useWorkspaceData();
  const authorName = useAccount().user?.name ?? agents[0].name;
  const me = agents[0].id;
  const [tickets, setTickets] = useState<Ticket[]>(() => initialTickets.map((t) => ({ ...t, messages: [...t.messages] })));

  const updateTicket = useCallback<StoreValue["updateTicket"]>((id, patch) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const bulkUpdate = useCallback<StoreValue["bulkUpdate"]>((ids, patch) => {
    const set = new Set(ids);
    setTickets((prev) => prev.map((t) => (set.has(t.id) ? { ...t, ...patch } : t)));
  }, []);

  const addMessage = useCallback<StoreValue["addMessage"]>((ticketId, kind, body, attachments) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              unread: false,
              updated: "now",
              messages: [
                ...t.messages,
                { id: `m-${Date.now()}`, kind, author: kind === "customer" ? t.messages[0]?.author ?? "Customer" : authorName, body, time: "Just now", attachments },
              ],
            }
          : t,
      ),
    );
  }, [authorName]);

  const value = useMemo(
    () => ({ tickets, updateTicket, bulkUpdate, addMessage, me }),
    [tickets, updateTicket, bulkUpdate, addMessage, me],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export type { Status, Priority };
