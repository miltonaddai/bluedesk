import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, ArrowUpDown, CheckCircle2, Download, Plus, Search, Trash2, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentAvatar, ChannelIcon, CustomerAvatar, PageHeader, PriorityTag, SlaTimer, StatusBadge, Tag, channelMeta, selectCls } from "@/components/bits";
import { type Channel, type Priority, type Status, type Ticket } from "@/lib/seedData";
import { useWorkspaceData } from "@/lib/workspace";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type SortKey = "number" | "subject" | "customer" | "priority" | "status" | "sla" | "updated";

const prioRank: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
const statusRank: Record<Status, number> = { open: 0, pending: 1, resolved: 2 };

function updatedMinutes(u: string) {
  if (u === "now") return 0;
  const n = parseInt(u, 10) || 0;
  if (u.includes("d")) return n * 1440;
  if (u.includes("h")) return n * 60;
  return n;
}

export function TicketsPage() {
  const { tickets, bulkUpdate } = useStore();
  const { agents, customers } = useWorkspaceData();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | Status>("all");
  const [priority, setPriority] = useState<"all" | Priority>("all");
  const [channel, setChannel] = useState<"all" | Channel>("all");
  const [assignee, setAssignee] = useState<string>("all");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "updated", dir: "asc" });
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = tickets.filter((t) => {
      const c = customers.find((x) => x.id === t.customerId)!;
      if (status !== "all" && t.status !== status) return false;
      if (priority !== "all" && t.priority !== priority) return false;
      if (channel !== "all" && t.channel !== channel) return false;
      if (assignee === "unassigned" && t.assigneeId !== null) return false;
      if (assignee !== "all" && assignee !== "unassigned" && t.assigneeId !== assignee) return false;
      if (q && !(t.subject.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || String(t.number).includes(q))) return false;
      return true;
    });
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const ca = customers.find((x) => x.id === a.customerId)!.name;
      const cb = customers.find((x) => x.id === b.customerId)!.name;
      switch (sort.key) {
        case "number":
          return (a.number - b.number) * dir;
        case "subject":
          return a.subject.localeCompare(b.subject) * dir;
        case "customer":
          return ca.localeCompare(cb) * dir;
        case "priority":
          return (prioRank[a.priority] - prioRank[b.priority]) * dir;
        case "status":
          return (statusRank[a.status] - statusRank[b.status]) * dir;
        case "sla":
          return ((a.slaMinutes ?? 1e9) - (b.slaMinutes ?? 1e9)) * dir;
        default:
          return (updatedMinutes(a.updated) - updatedMinutes(b.updated)) * dir;
      }
    });
  }, [tickets, customers, query, status, priority, channel, assignee, sort]);

  const allChecked = rows.length > 0 && rows.every((r) => selected.has(r.id));

  function toggleSort(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  }

  function toggle(id: string) {
    setSelected((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  const Th = ({ k, children, className }: { k: SortKey; children: React.ReactNode; className?: string }) => (
    <th className={cn("px-2 py-3 text-left text-[12px] font-semibold text-muted-foreground", className)}>
      <button type="button" onClick={() => toggleSort(k)} className="inline-flex items-center gap-1 hover:text-foreground">
        {children}
        {sort.key === k ? sort.dir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-40" />}
      </button>
    </th>
  );

  const ids = [...selected];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Tickets"
        description={`${tickets.length} tickets across all channels`}
        actions={
          <>
            <Button variant="outline" size="sm">
              <Download data-icon="inline-start" /> Export
            </Button>
            <Button size="sm">
              <Plus data-icon="inline-start" /> New ticket
            </Button>
          </>
        }
      />

      <div className="overflow-hidden panel">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <label className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tickets…" className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-2 text-[13px] outline-none focus:border-ring focus:ring-3 focus:ring-ring/30" />
          </label>
          <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={selectCls} aria-label="Filter status">
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
          </select>
          <select value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)} className={selectCls} aria-label="Filter priority">
            <option value="all">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} className={selectCls} aria-label="Filter channel">
            <option value="all">All channels</option>
            {(Object.keys(channelMeta) as Channel[]).map((c) => (
              <option key={c} value={c}>
                {channelMeta[c].label}
              </option>
            ))}
          </select>
          <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className={selectCls} aria-label="Filter assignee">
            <option value="all">All agents</option>
            <option value="unassigned">Unassigned</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <span className="num ml-auto text-xs text-muted-foreground">{rows.length} results</span>
        </div>

        <AnimatePresence initial={false}>
          {selected.size > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-b border-border bg-accent/60"
            >
              <div className="flex flex-wrap items-center gap-2 px-2 py-3">
                <span className="text-[13px] font-medium text-accent-foreground">{selected.size} selected</span>
                <Button size="xs" variant="outline" onClick={() => bulkUpdate(ids, { status: "resolved" })}>
                  <CheckCircle2 data-icon="inline-start" /> Mark resolved
                </Button>
                <Button size="xs" variant="outline" onClick={() => bulkUpdate(ids, { assigneeId: "a1" })}>
                  <UserPlus data-icon="inline-start" /> Assign to me
                </Button>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) bulkUpdate(ids, { priority: e.target.value as Priority });
                    e.target.value = "";
                  }}
                  className={cn(selectCls, "h-7 text-xs")}
                  aria-label="Set priority"
                >
                  <option value="">Set priority…</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <Button size="xs" variant="ghost" className="text-danger">
                  <Trash2 data-icon="inline-start" /> Delete
                </Button>
                <button type="button" onClick={() => setSelected(new Set())} className="ml-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                  <X className="size-3" /> Clear
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[900px] border-collapse text-[13px]">
            <thead className="bg-background/70">
              <tr className="border-b border-border">
                <th className="w-10 px-2 py-3">
                  <input type="checkbox" aria-label="Select all" checked={allChecked} onChange={() => setSelected(allChecked ? new Set() : new Set(rows.map((r) => r.id)))} className="size-3.5 accent-blue-600" />
                </th>
                <Th k="number">ID</Th>
                <Th k="subject">Subject</Th>
                <Th k="customer">Customer</Th>
                <th className="px-2 py-3 text-left text-[12px] font-semibold text-muted-foreground">Channel</th>
                <Th k="status">Status</Th>
                <Th k="priority">Priority</Th>
                <Th k="sla">SLA</Th>
                <th className="px-2 py-3 text-left text-[12px] font-semibold text-muted-foreground">Assignee</th>
                <Th k="updated">Updated</Th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {rows.map((t) => (
                  <TicketRow key={t.id} t={t} checked={selected.has(t.id)} onToggle={() => toggle(t.id)} onOpen={() => navigate("/app/inbox")} />
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="flex flex-col md:hidden">
          <AnimatePresence initial={false}>
            {rows.map((t) => {
              const c = customers.find((x) => x.id === t.customerId)!;
              return (
                <motion.div key={t.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className={cn("flex gap-2.5 border-b border-border px-3 py-2.5", selected.has(t.id) && "bg-accent/50")}>
                  <input type="checkbox" aria-label={`Select ticket ${t.number}`} checked={selected.has(t.id)} onChange={() => toggle(t.id)} className="mt-1 size-3.5 accent-blue-600" />
                  <button type="button" onClick={() => navigate("/app/inbox")} className="min-w-0 flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="num text-[11px] text-muted-foreground">#{t.number}</span>
                      <ChannelIcon channel={t.channel} />
                      <span className="ml-auto num text-[11px] text-muted-foreground">{t.updated}</span>
                    </div>
                    <div className="truncate text-[13px] font-medium">{t.subject}</div>
                    <div className="truncate text-[12px] text-muted-foreground">{c.name}</div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <StatusBadge status={t.status} />
                      <PriorityTag priority={t.priority} />
                      <SlaTimer minutes={t.slaMinutes} status={t.status} className="ml-auto" />
                      <AgentAvatar id={t.assigneeId} size={18} />
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        {rows.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">{tickets.length ? "No tickets match these filters." : "No tickets yet."}</div>}
      </div>
    </div>
  );
}

function TicketRow({ t, checked, onToggle, onOpen }: { t: Ticket; checked: boolean; onToggle: () => void; onOpen: () => void }) {
  const { agents, customers } = useWorkspaceData();
  const c = customers.find((x) => x.id === t.customerId)!;
  const a = agents.find((x) => x.id === t.assigneeId);
  return (
    <motion.tr
      layout="position"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onOpen}
      className={cn("cursor-pointer border-b border-border transition-colors hover:bg-muted/60", checked && "bg-accent/50")}
    >
      <td className="px-2 py-3" onClick={(e) => e.stopPropagation()}>
        <input type="checkbox" aria-label={`Select ticket ${t.number}`} checked={checked} onChange={onToggle} className="size-3.5 accent-blue-600" />
      </td>
      <td className="num px-2 py-3 text-muted-foreground">#{t.number}</td>
      <td className="max-w-[260px] px-2 py-3">
        <div className="truncate font-medium">{t.subject}</div>
        <div className="mt-0.5 flex gap-1">
          {t.tags.slice(0, 2).map((tag) => (
            <Tag key={tag} className="h-4 text-[10px]">
              {tag}
            </Tag>
          ))}
        </div>
      </td>
      <td className="px-2 py-3">
        <div className="flex items-center gap-2">
          <CustomerAvatar id={c.id} size={22} />
          <span className="truncate">{c.name}</span>
        </div>
      </td>
      <td className="px-2 py-3">
        <ChannelIcon channel={t.channel} withLabel />
      </td>
      <td className="px-2 py-3">
        <StatusBadge status={t.status} />
      </td>
      <td className="px-2 py-3">
        <PriorityTag priority={t.priority} />
      </td>
      <td className="px-2 py-3">
        <SlaTimer minutes={t.slaMinutes} status={t.status} />
      </td>
      <td className="px-2 py-3">
        <div className="flex items-center gap-1.5">
          <AgentAvatar id={t.assigneeId} size={20} />
          <span className={cn("truncate text-[12.5px]", !a && "text-muted-foreground")}>{a?.name ?? "Unassigned"}</span>
        </div>
      </td>
      <td className="num px-2 py-3 text-muted-foreground">{t.updated}</td>
    </motion.tr>
  );
}
