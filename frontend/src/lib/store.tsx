import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ME, tickets as seedTickets, type Message, type Priority, type Status, type Ticket } from "./seedData";

type Theme = "light" | "dark";

interface StoreValue {
  theme: Theme;
  toggleTheme: () => void;
  tickets: Ticket[];
  updateTicket: (id: string, patch: Partial<Pick<Ticket, "status" | "priority" | "assigneeId" | "unread" | "tags">>) => void;
  bulkUpdate: (ids: string[], patch: Partial<Pick<Ticket, "status" | "priority" | "assigneeId">>) => void;
  addMessage: (ticketId: string, kind: Message["kind"], body: string, attachments?: string[]) => void;
  me: string;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem("bd-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [tickets, setTickets] = useState<Ticket[]>(() => seedTickets.map((t) => ({ ...t, messages: [...t.messages] })));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("bd-theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);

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
                { id: `m-${Date.now()}`, kind, author: kind === "customer" ? t.messages[0]?.author ?? "Customer" : "Maya Fake Chen", body, time: "Just now", attachments },
              ],
            }
          : t,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({ theme, toggleTheme, tickets, updateTicket, bulkUpdate, addMessage, me: ME }),
    [theme, toggleTheme, tickets, updateTicket, bulkUpdate, addMessage],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export type { Status, Priority };
