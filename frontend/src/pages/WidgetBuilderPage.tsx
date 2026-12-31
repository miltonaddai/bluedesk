import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, ExternalLink, HelpCircle, MessageCircle, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/bits";
import { CustomerWidget, WidgetLauncher, brandPresets, defaultWidgetConfig, type LauncherIcon, type WidgetConfig } from "@/components/CustomerWidget";
import { cn } from "@/lib/utils";
import { useWorkspaceData } from "@/lib/workspace";


function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="panel p-4">
      <div className="mb-3 text-[13px] font-semibold">{title}</div>
      {children}
    </div>
  );
}

export function WidgetBuilderPage() {
  const { workspace } = useWorkspaceData();
  const snippet = `<script src="https://cdn.bluedesk.app/widget.js" data-workspace="${workspace.slug}"></script>`;
  const [config, setConfig] = useState<WidgetConfig>(defaultWidgetConfig);
  const [open, setOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const set = <K extends keyof WidgetConfig>(k: K, v: WidgetConfig[K]) => setConfig((c) => ({ ...c, [k]: v }));

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
    } catch {
      /* clipboard may be unavailable */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  const icons: Array<{ id: LauncherIcon; icon: typeof MessageCircle; label: string }> = [
    { id: "chat", label: "Chat", icon: MessagesSquare },
    { id: "message", label: "Bubble", icon: MessageCircle },
    { id: "help", label: "Help", icon: HelpCircle },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Widget builder"
        description="Customise the support widget your customers see on your website"
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link to="/demo">
                <ExternalLink data-icon="inline-start" /> Open demo store
              </Link>
            </Button>
            <Button size="sm">Save changes</Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="flex min-w-0 flex-col gap-4">
          <Section title="Brand colour">
            <div className="flex flex-wrap gap-2">
              {brandPresets.map((p) => {
                const active = config.color.toLowerCase() === p.value;
                return (
                  <motion.button
                    key={p.value}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => set("color", p.value)}
                    aria-label={p.name}
                    title={p.name}
                    className={cn("flex size-9 items-center justify-center rounded-lg border-2 transition-colors", active ? "border-foreground" : "border-transparent")}
                    style={{ background: p.value }}
                  >
                    {active && <Check className="size-4 text-white" />}
                  </motion.button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <input type="color" value={config.color} onChange={(e) => set("color", e.target.value)} className="size-8 cursor-pointer rounded-md border border-border bg-transparent p-0.5" aria-label="Custom colour" />
              <input value={config.color} onChange={(e) => set("color", e.target.value)} className="h-8 w-28 font-mono rounded-lg border border-border bg-background px-2 text-[12.5px] outline-none focus:border-ring" aria-label="Hex colour" />
            </div>
          </Section>

          <Section title="Greeting">
            <label className="mb-2 block">
              <span className="mb-1 block text-[12px] text-muted-foreground">Headline</span>
              <input value={config.greeting} onChange={(e) => set("greeting", e.target.value)} className="h-9 w-full rounded-lg border border-border bg-background px-2.5 text-[13px] outline-none focus:border-ring" />
            </label>
            <label className="mb-2 block">
              <span className="mb-1 block text-[12px] text-muted-foreground">Subheading</span>
              <input value={config.subtitle} onChange={(e) => set("subtitle", e.target.value)} className="h-9 w-full rounded-lg border border-border bg-background px-2.5 text-[13px] outline-none focus:border-ring" />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12px] text-muted-foreground">Team intro</span>
              <input value={config.teamIntro} onChange={(e) => set("teamIntro", e.target.value)} className="h-9 w-full rounded-lg border border-border bg-background px-2.5 text-[13px] outline-none focus:border-ring" />
            </label>
          </Section>

          <Section title="Launcher">
            <div className="mb-3">
              <span className="mb-1.5 block text-[12px] text-muted-foreground">Position</span>
              <div className="grid grid-cols-2 gap-2">
                {(["left", "right"] as const).map((p) => (
                  <button key={p} type="button" onClick={() => set("position", p)} className={cn("relative h-14 rounded-lg border bg-muted/40 transition-colors", config.position === p ? "border-primary" : "border-border hover:border-input")}>
                    <span className={cn("absolute bottom-2 size-4 rounded-full", p === "left" ? "left-2" : "right-2")} style={{ background: config.color }} />
                    <span className="text-[12px] capitalize text-muted-foreground">{p}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="mb-1.5 block text-[12px] text-muted-foreground">Icon</span>
              <div className="grid grid-cols-3 gap-2">
                {icons.map((i) => (
                  <button key={i.id} type="button" onClick={() => set("icon", i.id)} className={cn("flex h-14 flex-col items-center justify-center gap-1 rounded-lg border text-[11.5px] transition-colors", config.icon === i.id ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:border-input")}>
                    <i.icon className="size-4" />
                    {i.label}
                  </button>
                ))}
              </div>
            </div>
          </Section>

          <Section title="Pre-chat & contact form">
            <div className="flex flex-col divide-y divide-border">
              {(
                [
                  ["name", "Name"],
                  ["email", "Email"],
                  ["order", "Order number"],
                  ["topic", "Topic dropdown"],
                ] as const
              ).map(([k, label]) => (
                <div key={k} className="flex items-center justify-between py-2">
                  <span className="text-[13px]">{label}</span>
                  <Switch checked={config.fields[k]} onCheckedChange={(v) => set("fields", { ...config.fields, [k]: Boolean(v) })} />
                </div>
              ))}
              <div className="flex items-center justify-between py-2">
                <span className="text-[13px]">Show help articles on home</span>
                <Switch checked={config.showArticles} onCheckedChange={(v) => set("showArticles", Boolean(v))} />
              </div>
            </div>
          </Section>

          <Section title="Install on your website">
            <p className="mb-2 text-[12.5px] text-muted-foreground">Paste this snippet before the closing <code className="font-mono">&lt;/body&gt;</code> tag on every page.</p>
            <div className="flex items-start gap-2 rounded-lg border border-border bg-slate-950 p-3 text-slate-100">
              <code className="font-mono min-w-0 flex-1 break-all text-[12px] leading-relaxed">{snippet}</code>
              <button type="button" onClick={copy} aria-label="Copy snippet" className="flex size-7 shrink-0 items-center justify-center rounded-md bg-white/10 transition-colors hover:bg-white/20">
                {copied ? <Check className="size-3.5 text-green-400" /> : <Copy className="size-3.5" />}
              </button>
            </div>
            <AnimatePresence>{copied && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-1.5 text-[11.5px] text-success">Copied to clipboard</motion.div>}</AnimatePresence>
          </Section>
        </div>

        {/* Live preview */}
        <div className="min-w-0 lg:sticky lg:top-0 lg:self-start">
          <div className="overflow-hidden panel">
            <div className="flex items-center gap-2 border-b border-border px-3 py-2">
              <span className="flex gap-1">
                <span className="size-2.5 rounded-full bg-red-400" />
                <span className="size-2.5 rounded-full bg-amber-400" />
                <span className="size-2.5 rounded-full bg-green-400" />
              </span>
              <span className="num mx-auto rounded-md bg-muted px-3 py-0.5 text-[11px] text-muted-foreground">{workspace.website ?? "yourstore.com"}</span>
              <span className="text-[11px] text-muted-foreground">Live preview</span>
            </div>
            <div className="relative h-[680px] overflow-hidden bg-slate-50 dark:bg-slate-900">
              {/* Site preview behind the widget */}
              <div className="flex items-center justify-between border-b border-border bg-white px-5 py-3 dark:bg-slate-950">
                <span className="text-sm font-bold tracking-tight uppercase text-slate-900 dark:text-white">{workspace.name}</span>
                <span className="hidden gap-4 text-[12px] text-slate-500 sm:flex"><span>Shop</span><span>Collections</span><span>About</span></span>
              </div>
              <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-950">
                    <div className="aspect-[4/3] rounded-md bg-slate-100 dark:bg-slate-800" />
                    <div className="mt-2 h-2 w-3/4 rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="mt-1 h-2 w-1/3 rounded bg-slate-100 dark:bg-slate-800" />
                  </div>
                ))}
              </div>
              <div className={cn("absolute bottom-4 flex flex-col gap-3", config.position === "right" ? "right-4 items-end" : "left-4 items-start")}>
                <CustomerWidget config={config} open={open} onClose={() => setOpen(false)} className="max-h-[590px]" />
                <WidgetLauncher config={config} open={open} onClick={() => setOpen((o) => !o)} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
