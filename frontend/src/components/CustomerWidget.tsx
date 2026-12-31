import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ChevronRight, HelpCircle, Home, MessageCircle, MessagesSquare, Search, Send, X, CheckCircle2, Paperclip } from "lucide-react";
import { kbCategories } from "@/lib/seedData";
import { useWorkspaceData } from "@/lib/workspace";
import { cn } from "@/lib/utils";

export type LauncherIcon = "chat" | "message" | "help";
export type WidgetPosition = "right" | "left";

export interface WidgetConfig {
  color: string;
  greeting: string;
  subtitle: string;
  position: WidgetPosition;
  icon: LauncherIcon;
  teamIntro: string;
  fields: { name: boolean; email: boolean; order: boolean; topic: boolean };
  showArticles: boolean;
}

export const defaultWidgetConfig: WidgetConfig = {
  color: "#2563eb",
  greeting: "Hi there 👋",
  subtitle: "How can we help you today?",
  position: "right",
  icon: "chat",
  teamIntro: "Our team usually replies in a few minutes.",
  fields: { name: true, email: true, order: true, topic: false },
  showArticles: true,
};

export const brandPresets = [
  { name: "Blue", value: "#2563eb" },
  { name: "Sky", value: "#0284c7" },
  { name: "Teal", value: "#0f766e" },
  { name: "Emerald", value: "#047857" },
  { name: "Slate", value: "#334155" },
  { name: "Amber", value: "#b45309" },
  { name: "Rose", value: "#be123c" },
];

const launcherIcons: Record<LauncherIcon, typeof MessageCircle> = { chat: MessagesSquare, message: MessageCircle, help: HelpCircle };

type View = "home" | "chat" | "message" | "article";

interface ChatMsg {
  id: number;
  from: "me" | "agent";
  text: string;
}

export function CustomerWidget({ config, open, onClose, className }: { config: WidgetConfig; open: boolean; onClose: () => void; className?: string }) {
  const reduce = useReducedMotion();
  const { agents, articles, workspace } = useWorkspaceData();
  const [view, setView] = useState<View>("home");
  const [query, setQuery] = useState("");
  const [articleId, setArticleId] = useState<string | null>(null);
  const [chat, setChat] = useState<ChatMsg[]>([
    { id: 1, from: "agent", text: `Hi! I'm ${agents[0].name} from ${workspace.name} support. What can I help you with?` },
  ]);
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pub = articles.filter((a) => a.status === "Published");
    return q ? pub.filter((a) => a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)) : pub.slice(0, 4);
  }, [query, articles]);

  const article = articles.find((a) => a.id === articleId);

  function sendChat() {
    const t = draft.trim();
    if (!t) return;
    setChat((c) => [...c, { id: Date.now(), from: "me", text: t }]);
    setDraft("");
    setTimeout(() => {
      setChat((c) => [...c, { id: Date.now() + 1, from: "agent", text: "Thanks! Let me check that for you — one moment." }]);
    }, 900);
  }

  const headerTitle = view === "home" ? config.greeting : view === "chat" ? "Chat with us" : view === "message" ? "Leave a message" : "Help article";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="widget"
          role="dialog"
          aria-label="Support widget"
          initial={{ opacity: 0, y: reduce ? 0 : 16, scale: reduce ? 1 : 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: reduce ? 0 : 12, scale: reduce ? 1 : 0.97 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: config.position === "right" ? "bottom right" : "bottom left" }}
          className={cn("flex h-[560px] max-h-[calc(100dvh-7rem)] w-[370px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-2xl", className)}
        >
          {/* Header */}
          <div className="relative shrink-0 px-4 pb-4 pt-4 text-white" style={{ background: `linear-gradient(135deg, ${config.color}, color-mix(in srgb, ${config.color} 75%, #0f172a))` }}>
            <div className="flex items-center gap-2">
              {view !== "home" && (
                <button type="button" aria-label="Back" onClick={() => setView("home")} className="flex size-7 items-center justify-center rounded-lg bg-white/15 transition-colors hover:bg-white/25">
                  <ArrowLeft className="size-4" />
                </button>
              )}
              <div className="flex -space-x-2">
                {agents.slice(0, 3).map((a, i) => (
                  <span key={a.id} className="flex size-7 items-center justify-center rounded-full border-2 text-[10px] font-semibold" style={{ background: ["#ffffff", "#e0f2fe", "#dbeafe"][i], borderColor: config.color, color: config.color }}>
                    {a.initials}
                  </span>
                ))}
              </div>
              <span className="ml-auto flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10.5px]">
                <span className="size-1.5 rounded-full bg-green-300" /> Online
              </span>
              <button type="button" aria-label="Close widget" onClick={onClose} className="flex size-7 items-center justify-center rounded-lg bg-white/15 transition-colors hover:bg-white/25">
                <X className="size-4" />
              </button>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={view} initial={{ opacity: 0, y: reduce ? 0 : 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }} className="mt-3">
                <div className={cn("font-semibold tracking-tight", view === "home" ? "text-xl" : "text-base")}>{headerTitle}</div>
                {view === "home" && <div className="text-sm text-white/85">{config.subtitle}</div>}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Body */}
          <div className="relative min-h-0 flex-1 overflow-hidden bg-background">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={view}
                initial={{ opacity: 0, x: reduce ? 0 : view === "home" ? -12 : 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduce ? 0 : view === "home" ? 12 : -12 }}
                transition={{ duration: 0.18 }}
                className="flex h-full flex-col"
              >
                {view === "home" && (
                  <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
                    <button type="button" onClick={() => setView("chat")} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-left shadow-xs transition-colors hover:border-input">
                      <span className="flex size-9 items-center justify-center rounded-lg text-white" style={{ background: config.color }}>
                        <Send className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium">Send us a message</span>
                        <span className="block text-[12px] text-muted-foreground">{config.teamIntro}</span>
                      </span>
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </button>
                    <button type="button" onClick={() => { setSent(false); setView("message"); }} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-left shadow-xs transition-colors hover:border-input">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground">
                        <MessageCircle className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13.5px] font-medium">Leave a message</span>
                        <span className="block text-[12px] text-muted-foreground">We'll reply by email</span>
                      </span>
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </button>
                    {config.showArticles && articles.length > 0 && (
                      <div className="rounded-xl border border-border bg-card shadow-xs">
                        <div className="border-b border-border p-2">
                          <label className="relative block">
                            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for help…" className="h-8 w-full rounded-lg bg-muted pl-8 pr-2 text-[13px] outline-none placeholder:text-muted-foreground" />
                          </label>
                        </div>
                        <div className="flex flex-col">
                          {results.map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => {
                                setArticleId(a.id);
                                setView("article");
                              }}
                              className="flex items-center gap-2 border-b border-border px-3 py-2 text-left text-[13px] transition-colors last:border-0 hover:bg-muted"
                            >
                              <span className="min-w-0 flex-1 truncate">{a.title}</span>
                              <ChevronRight className="size-3.5 text-muted-foreground" />
                            </button>
                          ))}
                          {results.length === 0 && <div className="px-3 py-4 text-center text-[12.5px] text-muted-foreground">No articles found. Try sending us a message.</div>}
                        </div>
                      </div>
                    )}
                    {config.showArticles && articles.length > 0 && !query && (
                      <div className="flex flex-wrap gap-1.5">
                        {kbCategories.slice(0, 4).map((c) => (
                          <button key={c.id} type="button" onClick={() => setQuery(c.name.split(" ")[0])} className="rounded-full border border-border bg-card px-2.5 py-1 text-[11.5px] text-muted-foreground transition-colors hover:text-foreground">
                            {c.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {view === "chat" && (
                  <>
                    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3">
                      <div className="text-center text-[11px] text-muted-foreground">Today</div>
                      <AnimatePresence initial={false}>
                        {chat.map((m) => (
                          <motion.div
                            key={m.id}
                            initial={{ opacity: 0, y: reduce ? 0 : 8, scale: reduce ? 1 : 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.18 }}
                            className={cn("flex", m.from === "me" ? "justify-end" : "justify-start")}
                          >
                            <div
                              className={cn("max-w-[80%] break-words rounded-2xl px-3 py-2 text-[13px] leading-relaxed", m.from === "me" ? "rounded-br-sm text-white" : "rounded-bl-sm border border-border bg-card")}
                              style={m.from === "me" ? { background: config.color } : undefined}
                            >
                              {m.text}
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 border-t border-border bg-card p-2">
                      <button type="button" aria-label="Attach" className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted">
                        <Paperclip className="size-4" />
                      </button>
                      <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendChat()}
                        placeholder="Write a message…"
                        className="h-9 min-w-0 flex-1 rounded-lg bg-muted px-3 text-[13px] outline-none placeholder:text-muted-foreground"
                      />
                      <motion.button whileTap={{ scale: 0.9 }} type="button" aria-label="Send" onClick={sendChat} className="flex size-9 items-center justify-center rounded-lg text-white" style={{ background: config.color }}>
                        <Send className="size-4" />
                      </motion.button>
                    </div>
                  </>
                )}

                {view === "message" && (
                  <div className="min-h-0 flex-1 overflow-y-auto p-3">
                    <AnimatePresence mode="wait" initial={false}>
                      {sent ? (
                        <motion.div key="sent" initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="flex flex-col items-center gap-2 py-10 text-center">
                          <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 20 }} className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
                            <CheckCircle2 className="size-6" />
                          </motion.span>
                          <div className="text-[15px] font-semibold">Message sent</div>
                          <div className="max-w-[240px] text-[12.5px] text-muted-foreground">Thanks! Our team will get back to you by email, usually within a few hours.</div>
                          <button type="button" onClick={() => setView("home")} className="mt-2 text-[12.5px] font-medium" style={{ color: config.color }}>
                            Back to home
                          </button>
                        </motion.div>
                      ) : (
                        <motion.form
                          key="form"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          onSubmit={(e) => {
                            e.preventDefault();
                            setSent(true);
                          }}
                          className="flex flex-col gap-2.5"
                        >
                          <p className="text-[12.5px] text-muted-foreground">Leave us a message and we'll reply by email.</p>
                          {config.fields.name && <Field label="Name" placeholder="Your name" />}
                          {config.fields.email && <Field label="Email" placeholder="you@example.com" type="email" required />}
                          {config.fields.order && <Field label="Order number (optional)" placeholder="#AC-10420" />}
                          {config.fields.topic && (
                            <label className="block">
                              <span className="mb-1 block text-[12px] font-medium">Topic</span>
                              <select className="h-9 w-full rounded-lg border border-border bg-card px-2 text-[13px] outline-none">
                                <option>Order issue</option>
                                <option>Returns & refunds</option>
                                <option>Product question</option>
                                <option>Other</option>
                              </select>
                            </label>
                          )}
                          <label className="block">
                            <span className="mb-1 block text-[12px] font-medium">Message</span>
                            <textarea required rows={4} placeholder="How can we help?" className="w-full resize-none rounded-lg border border-border bg-card px-2.5 py-2 text-[13px] outline-none focus:border-ring" />
                          </label>
                          <motion.button whileTap={{ scale: 0.98 }} type="submit" className="h-9 rounded-lg text-[13px] font-medium text-white" style={{ background: config.color }}>
                            Send message
                          </motion.button>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {view === "article" && article && (
                  <div className="min-h-0 flex-1 overflow-y-auto p-4">
                    <div className="text-[11px] font-medium uppercase tracking-wider" style={{ color: config.color }}>
                      {article.category}
                    </div>
                    <h3 className="mt-1 text-lg font-semibold">{article.title}</h3>
                    <div className="mt-3 flex flex-col gap-2.5 text-[13px] leading-relaxed text-foreground/90">
                      {article.body.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                    <div className="mt-5 rounded-xl border border-border bg-card p-3 text-center">
                      <div className="text-[12.5px] text-muted-foreground">Still need help?</div>
                      <button type="button" onClick={() => setView("chat")} className="mt-1 text-[13px] font-medium" style={{ color: config.color }}>
                        Chat with our team
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom nav */}
          <div className="grid shrink-0 grid-cols-3 border-t border-border bg-card">
            {(
              [
                { id: "home" as View, label: "Home", icon: Home },
                { id: "chat" as View, label: "Messages", icon: MessagesSquare },
                { id: "message" as View, label: "Contact", icon: HelpCircle },
              ]
            ).map((t) => {
              const active = view === t.id || (t.id === "home" && view === "article");
              return (
                <button key={t.id} type="button" onClick={() => setView(t.id)} className="relative flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-medium transition-colors" style={{ color: active ? config.color : undefined }}>
                  <t.icon className={cn("size-4", !active && "text-muted-foreground")} />
                  <span className={cn(!active && "text-muted-foreground")}>{t.label}</span>
                </button>
              );
            })}
          </div>
          <div className="shrink-0 bg-card pb-1.5 text-center text-[10px] text-muted-foreground">
            Powered by <span className="font-semibold text-primary">Bluedesk</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, placeholder, type = "text", required }: { label: string; placeholder: string; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-medium">{label}</span>
      <input type={type} required={required} placeholder={placeholder} className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-[13px] outline-none focus:border-ring" />
    </label>
  );
}

export function WidgetLauncher({ config, open, onClick, className }: { config: WidgetConfig; open: boolean; onClick: () => void; className?: string }) {
  const Icon = launcherIcons[config.icon];
  return (
    <motion.button
      type="button"
      aria-label={open ? "Close support chat" : "Open support chat"}
      onClick={onClick}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      className={cn("relative flex size-14 items-center justify-center rounded-full text-white shadow-lg", className)}
      style={{ background: config.color }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={open ? "x" : "icon"} initial={{ rotate: -90, opacity: 0, scale: 0.6 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.6 }} transition={{ duration: 0.18 }} className="flex">
          {open ? <X className="size-6" /> : <Icon className="size-6" />}
        </motion.span>
      </AnimatePresence>
      {!open && <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full border-2 border-white bg-red-500 text-[10px] font-bold">1</span>}
    </motion.button>
  );
}
