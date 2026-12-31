import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Clock3,
  Inbox,
  Info,
  Lock,
  Mail,
  MapPin,
  MessageSquarePlus,
  MoreHorizontal,
  Paperclip,
  Phone,
  Search,
  Send,
  StickyNote,
  Tag as TagIcon,
  UserRound,
  Users,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentAvatar, ChannelIcon, CustomerAvatar, PriorityTag, SlaTimer, StatusBadge, Tag, channelMeta, selectCls } from "@/components/bits";
import { type Channel, type Priority, type Status, type Ticket } from "@/lib/seedData";
import { useWorkspaceData } from "@/lib/workspace";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type ViewKey = "all" | "mine" | "unassigned" | "open" | "pending" | "resolved" | Channel;

const VIEWS: Array<{ key: ViewKey; label: string; icon: typeof Inbox; group: "views" | "status" | "channels" }> = [
  { key: "all", label: "All tickets", icon: Inbox, group: "views" },
  { key: "mine", label: "Mine", icon: UserRound, group: "views" },
  { key: "unassigned", label: "Unassigned", icon: Users, group: "views" },
  { key: "open", label: "Open", icon: CircleDot, group: "status" },
  { key: "pending", label: "Pending", icon: Clock3, group: "status" },
  { key: "resolved", label: "Resolved", icon: CheckCircle2, group: "status" },
  { key: "chat", label: "Chat", icon: channelMeta.chat.icon, group: "channels" },
  { key: "email", label: "Email", icon: Mail, group: "channels" },
  { key: "whatsapp", label: "WhatsApp", icon: channelMeta.whatsapp.icon, group: "channels" },
  { key: "instagram", label: "Instagram", icon: channelMeta.instagram.icon, group: "channels" },
];

function matchesView(t: Ticket, view: ViewKey, me: string) {
  switch (view) {
    case "all":
      return true;
    case "mine":
      return t.assigneeId === me;
    case "unassigned":
      return t.assigneeId === null;
    case "open":
    case "pending":
    case "resolved":
      return t.status === view;
    default:
      return t.channel === view;
  }
}

function ViewsList({ view, setView, counts }: { view: ViewKey; setView: (v: ViewKey) => void; counts: Record<ViewKey, number> }) {
  const groups: Array<{ id: "views" | "status" | "channels"; label: string }> = [
    { id: "views", label: "Views" },
    { id: "status", label: "Status" },
    { id: "channels", label: "Channels" },
  ];
  return (
    <div className="flex flex-col gap-5 pt-2">
      {groups.map((g) => (
        <div key={g.id}>
          <div className="px-3 pb-1.5 text-[12px] font-semibold text-muted-foreground">{g.label}</div>
          <div className="flex flex-col gap-0.5">
            {VIEWS.filter((v) => v.group === g.id).map((v) => {
              const active = view === v.key;
              return (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => setView(v.key)}
                  className={cn(
                    "relative flex h-9 items-center gap-2.5 rounded-xl px-3 text-left text-[13.5px] transition-colors",
                    active ? "font-bold text-foreground" : "font-medium text-muted-foreground hover:bg-card/70 hover:text-foreground",
                  )}
                >
                  {active && <motion.span layoutId="inbox-view-active" className="absolute inset-0 rounded-xl border border-border bg-card" transition={{ duration: 0.2 }} />}
                  <v.icon className="relative size-4" />
                  <span className="relative flex-1 truncate">{v.label}</span>
                  <span className={cn("num relative text-[12px]", active ? "font-bold text-primary" : "text-muted-foreground")}>{counts[v.key]}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function InboxPage() {
  const { tickets, me, updateTicket } = useStore();
  const { customers } = useWorkspaceData();
  const reduce = useReducedMotion();
  const [view, setView] = useState<ViewKey>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"newest" | "sla" | "priority">("newest");
  const [selectedId, setSelectedId] = useState<string | null>(tickets[0]?.id ?? null);
  const [mobileThread, setMobileThread] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(() => typeof window !== "undefined" && window.innerWidth >= 1600);
  const [viewsOpen, setViewsOpen] = useState(false);

  const counts = useMemo(() => {
    const c = {} as Record<ViewKey, number>;
    for (const v of VIEWS) c[v.key] = tickets.filter((t) => matchesView(t, v.key, me)).length;
    return c;
  }, [tickets, me]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const prioRank: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
    const filtered = tickets.filter((t) => {
      if (!matchesView(t, view, me)) return false;
      if (!q) return true;
      const c = customers.find((x) => x.id === t.customerId);
      return t.subject.toLowerCase().includes(q) || (c?.name.toLowerCase().includes(q) ?? false) || String(t.number).includes(q);
    });
    if (sort === "sla") return [...filtered].sort((a, b) => (a.slaMinutes ?? 1e9) - (b.slaMinutes ?? 1e9));
    if (sort === "priority") return [...filtered].sort((a, b) => prioRank[a.priority] - prioRank[b.priority]);
    return filtered;
  }, [tickets, customers, view, me, query, sort]);

  const selected = tickets.find((t) => t.id === selectedId) ?? null;
  const viewLabel = VIEWS.find((v) => v.key === view)?.label ?? "All tickets";

  function openTicket(id: string) {
    setSelectedId(id);
    setMobileThread(true);
    updateTicket(id, { unread: false });
  }

  return (
    <div className="flex h-full min-h-0 w-full gap-3 p-3 pt-0 sm:px-5 sm:pb-5">
      {/* Views pane */}
      <aside className="hidden w-[188px] shrink-0 overflow-y-auto min-[1360px]:block">
        <div className="flex h-14 items-center justify-between pl-3 pr-1">
          <span className="text-[22px] font-extrabold tracking-tight">Inbox</span>
          <Button size="icon-sm" variant="ghost" aria-label="New ticket">
            <MessageSquarePlus />
          </Button>
        </div>
        <ViewsList view={view} setView={setView} counts={counts} />
      </aside>

      {/* Ticket list */}
      <section className={cn("panel flex min-w-0 flex-col overflow-hidden lg:w-[346px] lg:shrink-0 2xl:w-[370px]", mobileThread ? "hidden lg:flex" : "flex flex-1 lg:flex-none")}>
        <div className="flex h-14 shrink-0 items-center gap-2 px-4">
          <button type="button" onClick={() => setViewsOpen((o) => !o)} className="flex min-w-0 items-center gap-1 text-[16px] font-extrabold tracking-tight min-[1360px]:pointer-events-none">
            <span className="truncate">{viewLabel}</span>
            <ChevronDown className={cn("size-3.5 text-muted-foreground transition-transform min-[1360px]:hidden", viewsOpen && "rotate-180")} />
          </button>
          <span className="num rounded-full bg-muted px-2 py-0.5 text-[12px] font-semibold text-muted-foreground">{list.length}</span>
          <div className="ml-auto flex items-center gap-1">
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className={cn(selectCls, "h-8 text-[12.5px]")} aria-label="Sort tickets">
              <option value="newest">Newest</option>
              <option value="sla">SLA due</option>
              <option value="priority">Priority</option>
            </select>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {viewsOpen && (
            <motion.div
              key="views"
              className="max-h-[50dvh] overflow-y-auto border-b border-border px-2 pb-3 min-[1360px]:hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              <div>
                <ViewsList
                  view={view}
                  setView={(v) => {
                    setView(v);
                    setViewsOpen(false);
                  }}
                  counts={counts}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="shrink-0 border-b border-border px-3 pb-3">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search this view…"
              className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-2 text-[13px] outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/30"
            />
          </label>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((t) => {
              const c = customers.find((x) => x.id === t.customerId)!;
              const last = t.messages[t.messages.length - 1];
              const active = t.id === selectedId;
              return (
                <motion.button
                  layout={!reduce}
                  key={t.id}
                  type="button"
                  onClick={() => openTicket(t.id)}
                  initial={{ opacity: 0, y: reduce ? 0 : -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: reduce ? 0 : -12 }}
                  transition={{ duration: 0.18 }}
                  className={cn(
                    "relative mb-1 flex w-full gap-3 rounded-xl px-3 py-3 text-left transition-colors",
                    active ? "bg-accent" : "hover:bg-muted/70",
                  )}
                >
                  <div className="relative self-start">
                    <CustomerAvatar id={t.customerId} size={40} />
                    <span className="absolute -bottom-2 -right-1.5 flex size-5 items-center justify-center rounded-full bg-card shadow-sm ring-1 ring-border">
                      <ChannelIcon channel={t.channel} className="[&>svg]:size-3" />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={cn("truncate text-[14px]", t.unread ? "font-extrabold" : "font-semibold")}>{c.name}</span>
                      {t.unread && <span className="size-2 shrink-0 rounded-full bg-primary" />}
                      <span className="num ml-auto shrink-0 text-[11px] text-muted-foreground">{t.updated}</span>
                    </div>
                    <div className={cn("truncate text-[13px]", t.unread ? "font-semibold text-foreground" : "text-foreground/90")}>{t.subject}</div>
                    <div className="truncate text-[12px] text-muted-foreground">{last?.kind === "note" ? "Note: " : ""}{last?.body}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <StatusBadge status={t.status} />
                      <PriorityTag priority={t.priority} />
                      <SlaTimer minutes={t.slaMinutes} status={t.status} className="ml-auto" />
                      <AgentAvatar id={t.assigneeId} size={18} />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
          {list.length === 0 && (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No tickets in this view.
              {tickets.length === 0 && <Link to="/app/widget" className="mt-3 block font-semibold text-primary hover:underline lg:hidden">Set up your widget</Link>}
            </div>
          )}
        </div>
      </section>

      {/* Conversation */}
      <section className={cn("panel min-w-0 flex-1 flex-col overflow-hidden", mobileThread ? "flex" : "hidden lg:flex")}>
        {selected ? (
          <Conversation key={selected.id} ticket={selected} onBack={() => setMobileThread(false)} onToggleDetails={() => setDetailsOpen((o) => !o)} detailsOpen={detailsOpen} />
        ) : (
          <div className="flex flex-1 items-center justify-center p-8">
            {tickets.length > 0 ? (
              <span className="text-sm text-muted-foreground">Select a ticket</span>
            ) : (
              <div className="max-w-sm text-center">
                <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-primary"><Inbox className="size-6" /></span>
                <h2 className="mt-5 text-[22px] font-extrabold tracking-tight">Your inbox is ready</h2>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">Conversations from your customers will show up here. Start by setting up the widget for your website.</p>
                <Button size="lg" className="mt-6" asChild>
                  <Link to="/app/widget">Set up your widget</Link>
                </Button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Details sidebar (wide screens) */}
      <AnimatePresence initial={false}>
        {detailsOpen && selected && (
          <motion.aside
            key="details"
            className="panel hidden shrink-0 overflow-hidden min-[1600px]:block"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="h-full w-[298px] overflow-y-auto">
              <CustomerDetails ticket={selected} onClose={() => setDetailsOpen(false)} />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Details sheet (below 1600px) */}
      <AnimatePresence>
        {detailsOpen && selected && (
          <div className="min-[1600px]:hidden">
            <motion.div key="d-ov" className="fixed inset-0 z-50 bg-slate-950/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setDetailsOpen(false)} />
            <motion.aside
              key="d-sheet"
              className="fixed inset-y-0 right-0 z-50 w-[340px] max-w-[90vw] overflow-y-auto border-l border-border bg-card shadow-xl"
              initial={{ x: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <CustomerDetails ticket={selected} onClose={() => setDetailsOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Conversation({ ticket, onBack, onToggleDetails, detailsOpen }: { ticket: Ticket; onBack: () => void; onToggleDetails: () => void; detailsOpen: boolean }) {
  const { updateTicket, addMessage } = useStore();
  const { agents, cannedResponses, customers } = useWorkspaceData();
  const reduce = useReducedMotion();
  const customer = customers.find((c) => c.id === ticket.customerId)!;
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [draft, setDraft] = useState("");
  const [cannedOpen, setCannedOpen] = useState(false);
  const [files, setFiles] = useState<string[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [ticket.messages.length]);

  function send() {
    const body = draft.trim();
    if (!body && files.length === 0) return;
    addMessage(ticket.id, mode === "reply" ? "agent" : "note", body || "(attachment)", files.length ? files : undefined);
    setDraft("");
    setFiles([]);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Thread header */}
      <div className="flex shrink-0 flex-col gap-3 border-b border-border px-3 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <button type="button" onClick={onBack} aria-label="Back to list" className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden">
            <ArrowLeft className="size-4" />
          </button>
          <CustomerAvatar id={ticket.customerId} size={40} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-[17px] font-extrabold tracking-tight">{ticket.subject}</h2>
            </div>
            <div className="flex items-center gap-1.5 truncate text-[12.5px] text-muted-foreground">
              <span className="num">#{ticket.number}</span>
              <span>·</span>
              <ChannelIcon channel={ticket.channel} withLabel />
              <span>·</span>
              <span className="truncate">{customer.name}</span>
            </div>
          </div>
          <Button size="sm" variant={ticket.status === "resolved" ? "outline" : "default"} className="hidden sm:inline-flex" onClick={() => updateTicket(ticket.id, { status: ticket.status === "resolved" ? "open" : "resolved" })}>
            <CheckCircle2 data-icon="inline-start" />
            {ticket.status === "resolved" ? "Reopen" : "Resolve"}
          </Button>
          <Button size="icon-sm" variant={detailsOpen ? "secondary" : "ghost"} aria-label="Customer details" onClick={onToggleDetails}>
            <Info />
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label="More actions" className="hidden sm:inline-flex">
            <MoreHorizontal />
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <span className="hidden 2xl:inline">Status</span>
            <select value={ticket.status} onChange={(e) => updateTicket(ticket.id, { status: e.target.value as Status })} className={cn(selectCls, "h-8 text-[12.5px] capitalize")} aria-label="Status">
              <option value="open">Open</option>
              <option value="pending">Pending</option>
              <option value="resolved">Resolved</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <span className="hidden 2xl:inline">Priority</span>
            <select value={ticket.priority} onChange={(e) => updateTicket(ticket.id, { priority: e.target.value as Priority })} className={cn(selectCls, "h-8 text-[12.5px] capitalize")} aria-label="Priority">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <span className="hidden 2xl:inline">Assignee</span>
            <select value={ticket.assigneeId ?? ""} onChange={(e) => updateTicket(ticket.id, { assigneeId: e.target.value || null })} className={cn(selectCls, "h-8 max-w-[150px] text-[12.5px]")} aria-label="Assignee">
              <option value="">Unassigned</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <SlaTimer minutes={ticket.slaMinutes} status={ticket.status} className="ml-auto" />
          <Button size="xs" variant={ticket.status === "resolved" ? "outline" : "default"} className="sm:hidden" onClick={() => updateTicket(ticket.id, { status: ticket.status === "resolved" ? "open" : "resolved" })}>
            {ticket.status === "resolved" ? "Reopen" : "Resolve"}
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 overflow-y-auto bg-background/60 px-3 py-5 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-4">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            Created {ticket.createdAt} via {channelMeta[ticket.channel].label}
            <span className="h-px flex-1 bg-border" />
          </div>
          <AnimatePresence initial={false}>
            {ticket.messages.map((m) => {
              if (m.kind === "system") return null;
              const mine = m.kind !== "customer";
              return (
                <motion.div
                  key={m.id}
                  layout={!reduce ? "position" : false}
                  initial={{ opacity: 0, y: reduce ? 0 : 10, scale: reduce ? 1 : 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className={cn("flex gap-2", mine ? "justify-end" : "justify-start")}
                >
                  {!mine && <CustomerAvatar id={ticket.customerId} size={28} className="mt-5" />}
                  <div className={cn("flex max-w-[85%] flex-col sm:max-w-[75%]", mine ? "items-end" : "items-start")}>
                    <div className="mb-1 flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
                      {m.kind === "note" && <Lock className="size-3" />}
                      <span className="font-medium">{m.kind === "note" ? `Internal note · ${m.author}` : m.author}</span>
                      <span>· {m.time}</span>
                    </div>
                    <div
                      className={cn(
                        "whitespace-pre-wrap break-words rounded-2xl border px-4 py-2.5 text-[14px] leading-relaxed",
                        m.kind === "customer" && "rounded-tl-md border-border bg-card",
                        m.kind === "agent" && "rounded-tr-md border-primary bg-primary text-primary-foreground",
                        m.kind === "note" && "rounded-tr-md border-note-border bg-note text-note-foreground",
                      )}
                    >
                      {m.body}
                      {m.attachments && m.attachments.length > 0 && (
                        <div className="mt-2 flex flex-col gap-1">
                          {m.attachments.map((f) => (
                            <span key={f} className="inline-flex items-center gap-1 rounded-md bg-black/10 px-1.5 py-0.5 text-[11.5px]">
                              <Paperclip className="size-3" /> {f}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  {m.kind === "agent" && <AgentAvatar id={ticket.assigneeId ?? "a1"} size={28} className="mt-5" />}
                  {m.kind === "note" && <AgentAvatar id="a1" size={28} className="mt-5" />}
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div ref={endRef} />
        </div>
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-border p-2 sm:p-4">
        <div className={cn("mx-auto max-w-4xl rounded-2xl border transition-colors", mode === "note" ? "border-note-border bg-note/60" : "border-border bg-background focus-within:border-ring")}>
          <div className="flex items-center gap-1 border-b border-border/70 px-2 pt-1.5">
            {(["reply", "note"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={cn("relative flex h-8 items-center gap-1.5 whitespace-nowrap px-2.5 text-[13px] font-bold transition-colors", mode === m ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {m === "note" && <StickyNote className="size-3.5" />}
                {m === "reply" ? "Reply" : "Internal note"}
                {mode === m && <motion.span layoutId={`composer-tab-${ticket.id}`} className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-primary" transition={{ duration: 0.2 }} />}
              </button>
            ))}
            <span className="ml-auto hidden truncate pb-1 text-[11px] text-muted-foreground sm:inline">
              {mode === "reply" ? `To: ${customer.email}` : "Only visible to your team"}
            </span>
          </div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
            }}
            rows={3}
            placeholder={mode === "reply" ? `Reply to ${customer.name.split(" ")[0]}…` : "Add an internal note…"}
            className="block w-full resize-none bg-transparent px-3 py-2 text-[13.5px] outline-none placeholder:text-muted-foreground"
          />
          <AnimatePresence initial={false}>
            {files.length > 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex flex-wrap gap-1 overflow-hidden px-3 pb-1">
                {files.map((f) => (
                  <span key={f} className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-1.5 py-0.5 text-[11.5px]">
                    <Paperclip className="size-3" /> {f}
                    <button type="button" aria-label={`Remove ${f}`} onClick={() => setFiles((p) => p.filter((x) => x !== f))}>
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          <div className="relative flex items-center gap-1 px-2 pb-2">
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setFiles((p) => [...p, f.name]);
                e.target.value = "";
              }}
            />
            <Button size="icon-sm" variant="ghost" aria-label="Attach file" onClick={() => fileRef.current?.click()}>
              <Paperclip />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setCannedOpen((o) => !o)}>
              <Zap data-icon="inline-start" />
              <span className="hidden sm:inline">Canned responses</span>
              <span className="sm:hidden">Canned</span>
            </Button>
            <AnimatePresence>
              {cannedOpen && (
                <motion.div
                  initial={{ opacity: 0, y: reduce ? 0 : 6, scale: reduce ? 1 : 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: reduce ? 0 : 6, scale: reduce ? 1 : 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute bottom-10 left-2 z-20 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-popover shadow-lg"
                >
                  <div className="border-b border-border px-3 py-2 text-[12px] font-semibold text-muted-foreground">Canned responses</div>
                  <div className="max-h-64 overflow-y-auto p-1">
                    {cannedResponses.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setDraft((d) => (d ? `${d}\n${c.body}` : c.body));
                          setCannedOpen(false);
                        }}
                        className="block w-full rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-muted"
                      >
                        <div className="text-[12.5px] font-medium">{c.title}</div>
                        <div className="truncate text-[11.5px] text-muted-foreground">{c.body}</div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <motion.div className="ml-auto" whileTap={{ scale: 0.96 }}>
              <Button size="sm" onClick={send} variant={mode === "note" ? "secondary" : "default"} className={cn(mode === "note" && "bg-amber-500 text-white hover:bg-amber-600")}>
                <Send data-icon="inline-start" />
                {mode === "reply" ? "Send" : "Add note"}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CustomerDetails({ ticket, onClose }: { ticket: Ticket; onClose?: () => void }) {
  const { tickets } = useStore();
  const { customers, orders } = useWorkspaceData();
  const c = customers.find((x) => x.id === ticket.customerId)!;
  const past = tickets.filter((t) => t.customerId === c.id && t.id !== ticket.id);
  const ords = orders[c.id] ?? [];
  return (
    <div className="flex flex-col">
      <div className="flex h-14 items-center justify-between px-5">
        <span className="text-[16px] font-extrabold tracking-tight">Customer</span>
        {onClose && (
          <button type="button" aria-label="Close details" onClick={onClose} className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
            <X className="size-4" />
          </button>
        )}
      </div>
      <div className="flex flex-col items-center gap-3 border-b border-border px-5 pb-5 pt-2 text-center">
        <CustomerAvatar id={c.id} size={64} />
        <div>
          <Link to={`/app/customers/${c.id}`} className="text-[17px] font-extrabold tracking-tight hover:text-primary hover:underline">
            {c.name}
          </Link>
          <div className="text-[12px] text-muted-foreground">{c.company !== "—" ? c.company : "Individual customer"}</div>
        </div>
        <div className="flex flex-wrap justify-center gap-1">
          <Tag className="border-brand-200 bg-brand-50 text-accent-foreground">{c.plan}</Tag>
          {c.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2.5 border-b border-border px-5 py-4 text-[13px]">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Mail className="size-3.5 shrink-0" />
          <span className="truncate text-foreground">{c.email}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Phone className="size-3.5 shrink-0" />
          <span className="text-foreground">{c.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" />
          <span className="text-foreground">{c.location}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock3 className="size-3.5 shrink-0" />
          <span>
            Customer since {c.since} · <span className="num">${c.lifetimeValue.toLocaleString()}</span> LTV
          </span>
        </div>
      </div>
      <div className="border-b border-border px-5 py-4">
        <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-muted-foreground">
          <TagIcon className="size-3" /> Ticket tags
        </div>
        <div className="flex flex-wrap gap-1">
          {ticket.tags.length ? ticket.tags.map((t) => <Tag key={t}>{t}</Tag>) : <span className="text-[12px] text-muted-foreground">No tags</span>}
          <button type="button" className="inline-flex h-5 items-center rounded-md border border-dashed border-input px-1.5 text-[11px] text-muted-foreground hover:text-foreground">
            + Add
          </button>
        </div>
      </div>
      <div className="border-b border-border px-5 py-4">
        <div className="mb-2 text-[12px] font-semibold text-muted-foreground">Recent orders</div>
        <div className="flex flex-col gap-1.5">
          {ords.map((o) => (
            <div key={o.id} className="rounded-xl bg-muted/70 p-3">
              <div className="flex items-center justify-between">
                <span className="num text-[12px] font-medium">{o.id}</span>
                <span
                  className={cn(
                    "rounded-md px-1.5 text-[10.5px] font-medium",
                    o.status === "Delivered" ? "bg-success-soft text-success" : o.status === "In transit" ? "bg-info-soft text-info" : o.status === "Refunded" ? "bg-muted text-muted-foreground" : "bg-warning-soft text-warning",
                  )}
                >
                  {o.status}
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between text-[12px] text-muted-foreground">
                <span className="truncate">{o.item}</span>
                <span className="num">${o.amount}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="px-4 py-3">
        <div className="mb-2 text-[12px] font-semibold text-muted-foreground">Past tickets ({past.length})</div>
        <div className="flex flex-col gap-1">
          {past.length === 0 && <span className="text-[12px] text-muted-foreground">No other tickets.</span>}
          {past.map((t) => (
            <div key={t.id} className="flex items-start gap-2 rounded-lg px-1.5 py-1.5 hover:bg-muted">
              <ChannelIcon channel={t.channel} className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px]">{t.subject}</div>
                <div className="num text-[11px] text-muted-foreground">
                  #{t.number} · {t.updated} ago
                </div>
              </div>
              <StatusBadge status={t.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
