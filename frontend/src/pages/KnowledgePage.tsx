import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Bold, Box, CreditCard, Eye, Heading2, Italic, Link2, List, Plus, RotateCcw, Search, Sparkles, Truck, User, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PageHeader, selectCls } from "@/components/bits";
import { kbCategories, type Article } from "@/lib/seedData";
import { useWorkspaceData } from "@/lib/workspace";
import { cn } from "@/lib/utils";

const catIcons: Record<string, LucideIcon> = { truck: Truck, rotate: RotateCcw, card: CreditCard, user: User, box: Box, sparkles: Sparkles };

export function KnowledgePage() {
  const { articles } = useWorkspaceData();
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | Article["status"]>("all");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => (category === "all" || a.category === category) && (status === "all" || a.status === status) && (!q || a.title.toLowerCase().includes(q)));
  }, [articles, category, query, status]);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Knowledge base"
        description="Help articles shown in your widget and help center"
        actions={
          <>
            <Button variant="outline" size="sm">
              <Eye data-icon="inline-start" /> View help center
            </Button>
            <Button size="sm" asChild>
              <Link to="/app/knowledge/new">
                <Plus data-icon="inline-start" /> New article
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {kbCategories.map((c, i) => {
          const Icon = catIcons[c.icon] ?? Box;
          const count = articles.filter((a) => a.category === c.name).length;
          const active = category === c.name;
          return (
            <motion.button
              key={c.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.03 }}
              onClick={() => setCategory(active ? "all" : c.name)}
              className={cn("flex flex-col gap-3 rounded-2xl border bg-card p-4 text-left transition-colors", active ? "border-primary ring-3 ring-primary/15" : "border-border hover:border-input")}
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-primary">
                <Icon className="size-4" />
              </span>
              <span className="text-[14px] font-bold leading-tight">{c.name}</span>
              <span className="text-[11.5px] text-muted-foreground">{count} articles</span>
            </motion.button>
          );
        })}
      </div>

      <div className="overflow-hidden panel">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <label className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles…" className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-2 text-[13px] outline-none focus:border-ring focus:ring-3 focus:ring-ring/30" />
          </label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectCls} aria-label="Category">
            <option value="all">All categories</option>
            {kbCategories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={selectCls} aria-label="Status">
            <option value="all">All statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
          <span className="num ml-auto text-xs text-muted-foreground">{rows.length} articles</span>
        </div>
        <div className="hidden grid-cols-[1fr_180px_100px_90px_90px_120px] gap-3 border-b border-border bg-muted/60 px-4 py-2 text-[12px] font-semibold text-muted-foreground md:grid">
          <span>Title</span>
          <span>Category</span>
          <span>Status</span>
          <span>Views</span>
          <span>Helpful</span>
          <span>Updated</span>
        </div>
        <AnimatePresence initial={false}>
          {rows.map((a) => (
            <motion.div key={a.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <Link to={`/app/knowledge/${a.id}`} className="grid gap-1 border-b border-border px-4 py-3 transition-colors hover:bg-muted/60 md:grid-cols-[1fr_180px_100px_90px_90px_120px] md:items-center md:gap-3">
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium">{a.title}</div>
                  <div className="truncate text-[11.5px] text-muted-foreground">by {a.author}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted-foreground md:contents">
                  <span className="md:truncate">{a.category}</span>
                  <span>
                    <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", a.status === "Published" ? "bg-success-soft text-success" : "bg-muted text-muted-foreground")}>{a.status}</span>
                  </span>
                  <span className="num md:text-foreground"><span className="md:hidden">Views </span>{a.views.toLocaleString()}</span>
                  <span className="num md:text-foreground">{a.helpful ? `${a.helpful}%` : "—"}<span className="md:hidden"> helpful</span></span>
                  <span>{a.updated}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
        {rows.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">{articles.length ? "No articles found." : "No articles yet."}</div>}
      </div>
    </div>
  );
}

export function ArticleEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { articles } = useWorkspaceData();
  const existing = articles.find((a) => a.id === id);
  const isNew = id === "new" || !existing;
  const [title, setTitle] = useState(existing?.title ?? "");
  const [category, setCategory] = useState(existing?.category ?? kbCategories[0].name);
  const [published, setPublished] = useState(existing?.status === "Published");
  const [body, setBody] = useState((existing?.body ?? [""]).join("\n\n"));
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link to="/app/knowledge" className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> Knowledge base
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <AnimatePresence>
            {saved && (
              <motion.span initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-[12px] text-success">
                Saved
              </motion.span>
            )}
          </AnimatePresence>
          <Button variant="outline" size="sm" onClick={() => navigate("/app/knowledge")}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 1800);
            }}
          >
            {published ? "Save & publish" : "Save draft"}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 overflow-hidden panel">
          <div className="border-b border-border p-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Article title"
              className="w-full bg-transparent text-xl font-semibold tracking-tight outline-none placeholder:text-muted-foreground/60"
            />
            <div className="mt-1 text-[12px] text-muted-foreground">{isNew ? "New article" : `Last updated ${existing?.updated} by ${existing?.author}`}</div>
          </div>
          <div className="flex items-center gap-1 border-b border-border px-3 py-1.5">
            {[Bold, Italic, Heading2, List, Link2].map((Icon, i) => (
              <button key={i} type="button" className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" aria-label="Formatting">
                <Icon className="size-3.5" />
              </button>
            ))}
            <div className="ml-auto flex rounded-lg bg-muted p-0.5">
              {(["write", "preview"] as const).map((t) => (
                <button key={t} type="button" onClick={() => setTab(t)} className={cn("relative rounded-md px-2.5 py-1 text-[12px] font-medium capitalize", tab === t ? "text-foreground" : "text-muted-foreground")}>
                  {tab === t && <motion.span layoutId="editor-tab" className="absolute inset-0 rounded-md bg-card shadow-xs" transition={{ duration: 0.2 }} />}
                  <span className="relative">{t}</span>
                </button>
              ))}
            </div>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            {tab === "write" ? (
              <motion.textarea
                key="write"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your article…"
                className="block min-h-[420px] w-full resize-y bg-transparent p-4 text-[14px] leading-relaxed outline-none"
              />
            ) : (
              <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="min-h-[420px] p-5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-primary">{category}</div>
                <h2 className="mt-1 text-2xl font-semibold">{title || "Untitled article"}</h2>
                <div className="mt-4 flex flex-col gap-3 text-[14px] leading-relaxed text-foreground/90">
                  {body.split(/\n\n+/).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
                <div className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-[12.5px] text-muted-foreground">
                  Was this helpful? <Button size="xs" variant="outline">Yes</Button> <Button size="xs" variant="outline">No</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-4">
          <div className="panel p-4">
            <div className="mb-3 text-[13px] font-semibold">Article settings</div>
            <label className="mb-3 block">
              <span className="mb-1 block text-[12px] text-muted-foreground">Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={cn(selectCls, "w-full")}>
                {kbCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium">Published</div>
                <div className="text-[11.5px] text-muted-foreground">Visible in widget & help center</div>
              </div>
              <Switch checked={published} onCheckedChange={(v) => setPublished(Boolean(v))} />
            </div>
            <label className="mt-3 block">
              <span className="mb-1 block text-[12px] text-muted-foreground">SEO slug</span>
              <input defaultValue={(title || "new-article").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")} className="h-8 w-full rounded-lg border border-border bg-background px-2 text-[12.5px] outline-none focus:border-ring" />
            </label>
          </div>
          {!isNew && existing && (
            <div className="panel p-4">
              <div className="mb-3 text-[13px] font-semibold">Performance</div>
              <div className="grid grid-cols-2 gap-3">
                <div><div className="num text-lg font-semibold">{existing.views.toLocaleString()}</div><div className="text-[11.5px] text-muted-foreground">Views</div></div>
                <div><div className="num text-lg font-semibold">{existing.helpful ? `${existing.helpful}%` : "—"}</div><div className="text-[11.5px] text-muted-foreground">Found helpful</div></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
