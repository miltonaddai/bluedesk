import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, Package, Search, Zap } from "lucide-react";
import { AgentAvatar, Avatar, ChannelIcon, CustomerAvatar, StatusBadge } from "@/components/bits";
import { agents, articles, customers, orders, tickets, volumeSeries, type Channel } from "@/lib/seedData";
import { cn } from "@/lib/utils";

/*
 * Illustrations for the landing page cards. Each one is a small, simplified
 * piece of the real product drawn from the same seed data as the dashboard.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

/** Drops into place as it scrolls into view; stagger with `i` for the waterfall effect. */
export function Fall({ i = 0, distance = 56, className, children }: { i?: number; distance?: number; className?: string; children: ReactNode }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: -distance }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.75, delay: i * 0.11, ease: EASE }}>
      {children}
    </motion.div>
  );
}

const tile = "rounded-2xl border border-border bg-card shadow-[0_10px_30px_-18px_rgb(15_23_42/0.35)]";

export function InboxGraphic() {
  const sources: Channel[] = ["chat", "email", "whatsapp", "instagram"];
  const rows = sources.map((c) => tickets.find((t) => t.channel === c)!);
  return (
    <div className="flex w-full flex-col gap-2.5" aria-hidden>
      {rows.map((t, i) => (
        <Fall key={t.id} i={i + 1} distance={36} className="flex items-center gap-3">
          <span className={cn(tile, "flex size-14 shrink-0 items-center justify-center")}>
            <ChannelIcon channel={t.channel} className="[&>svg]:size-5" />
          </span>
          <span className="hidden h-0.5 w-8 shrink-0 rounded-full bg-primary/35 sm:block lg:w-14" />
          <div className={cn(tile, "flex min-w-0 flex-1 items-center gap-3 px-4 py-2.5")}>
            <CustomerAvatar id={t.customerId} size={34} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-bold">{customers.find((c) => c.id === t.customerId)!.name}</div>
              <div className="truncate text-[13px] text-muted-foreground">{t.subject}</div>
            </div>
            <StatusBadge status={t.status} className="hidden sm:inline-flex" />
            <AgentAvatar id={t.assigneeId} size={26} />
          </div>
        </Fall>
      ))}
    </div>
  );
}

export function WidgetGraphic() {
  return (
    <div className="relative w-full" aria-hidden>
      <div className="rounded-2xl bg-[#0a1533] p-5 font-mono text-[13px] leading-relaxed text-blue-100">
        <span className="text-blue-300/70">&lt;script</span>
        <br />
        <span className="pl-4 text-sky-300">src</span>=<span className="break-all">"cdn.bluedesk.app/widget.js"</span>
        <br />
        <span className="pl-4 text-sky-300">data-workspace</span>="sample-store"
        <span className="text-blue-300/70">&gt;&lt;/script&gt;</span>
      </div>
      <Fall i={3} distance={40} className="relative -mt-3 ml-auto w-[78%] max-w-[320px]">
        <div className="overflow-hidden rounded-2xl border border-white/20 bg-card text-foreground shadow-2xl">
          <div className="bg-primary px-4 py-3 text-white">
            <div className="text-[16px] font-extrabold">Hi there 👋</div>
            <div className="text-[12.5px] text-white/85">How can we help you today?</div>
          </div>
          <div className="flex flex-col gap-2 p-3 text-[13px] font-semibold">
            <div className="flex items-center justify-between rounded-xl bg-muted px-3 py-2.5">Send us a message <ArrowRight className="size-4 text-primary" /></div>
            <div className="flex items-center justify-between rounded-xl bg-muted px-3 py-2.5">Track your order <ArrowRight className="size-4 text-primary" /></div>
          </div>
        </div>
      </Fall>
    </div>
  );
}

export function KnowledgeGraphic() {
  const hits = articles.filter((a) => a.category === "Orders & Shipping");
  return (
    <div className="w-full" aria-hidden>
      <div className={cn(tile, "flex items-center gap-2.5 px-4 py-3.5 text-[14px] font-medium")}>
        <Search className="size-4 text-primary" /> delivery
        <span className="bd-pulse -ml-2 h-4 w-0.5 bg-primary" />
      </div>
      <div className="mt-2.5 flex flex-col gap-2">
        {hits.map((a, i) => (
          <Fall key={a.id} i={i + 1} distance={24}>
            <div className={cn(tile, "flex items-center justify-between gap-3 px-4 py-3")}>
              <span className="truncate text-[13.5px] font-semibold">{a.title}</span>
              <span className="num shrink-0 text-[12.5px] text-muted-foreground">{a.helpful}% helpful</span>
            </div>
          </Fall>
        ))}
      </div>
    </div>
  );
}

export function AutomationGraphic() {
  const steps = [
    { icon: <ChannelIcon channel="instagram" className="[&>svg]:size-4" />, k: "When", v: "Channel is Instagram" },
    { icon: <Zap className="size-4 text-warning" />, k: "Set", v: "First response in 1 h" },
    { icon: <AgentAvatar id="a5" size={24} />, k: "Assign", v: "Sofia Fake Alvarez" },
  ];
  return (
    <div className="flex w-full flex-col" aria-hidden>
      {steps.map((s, i) => (
        <Fall key={s.k} i={i + 1} distance={28}>
          {i > 0 && <span className="ml-8 block h-5 w-0.5 bg-primary/35" />}
          <div className={cn(tile, "flex items-center gap-3 px-4 py-3")}>
            <span className="flex size-9 items-center justify-center rounded-xl bg-muted">{s.icon}</span>
            <span className="w-12 text-[13px] text-muted-foreground">{s.k}</span>
            <span className="truncate text-[14px] font-bold">{s.v}</span>
          </div>
        </Fall>
      ))}
    </div>
  );
}

export function ReportsGraphic() {
  const max = Math.max(...volumeSeries.map((d) => d.created));
  return (
    <div className={cn(tile, "w-full p-5")} aria-hidden>
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-semibold text-muted-foreground">Tickets this week</span>
        <span className="text-[24px] font-extrabold tracking-tight">1,284</span>
      </div>
      <div className="mt-4 flex h-32 items-end justify-between gap-2">
        {volumeSeries.map((d, i) => (
          <div key={d.day} className="flex h-full flex-1 flex-col items-center gap-2">
            <div className="flex w-full flex-1 items-end justify-center">
              <motion.div
                className={cn("w-full max-w-6 rounded-t-[4px]", d.created === max ? "bg-primary" : "bg-primary/30")}
                initial={{ height: 0 }}
                whileInView={{ height: `${(d.created / max) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.2 + i * 0.06, ease: EASE }}
              />
            </div>
            <span className="text-[12px] text-muted-foreground">{d.day}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContextGraphic() {
  const c = customers[0];
  return (
    <div className="grid w-full grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]" aria-hidden>
      <Fall i={1} distance={40}>
        <div className={cn(tile, "h-full p-5 text-foreground")}>
          <div className="flex items-center gap-3">
            <Avatar name={c.name} color={c.color} size={48} />
            <div className="min-w-0">
              <div className="truncate text-[17px] font-extrabold tracking-tight">{c.name}</div>
              <div className="truncate text-[13px] text-muted-foreground">{c.company}</div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-muted p-3">
              <div className="text-[20px] font-extrabold tracking-tight">${c.lifetimeValue.toLocaleString()}</div>
              <div className="text-[12.5px] text-muted-foreground">Lifetime value</div>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <div className="text-[20px] font-extrabold tracking-tight">{tickets.filter((t) => t.customerId === c.id).length}</div>
              <div className="text-[12.5px] text-muted-foreground">Tickets</div>
            </div>
          </div>
        </div>
      </Fall>
      <div className="flex flex-col gap-2.5">
        {orders[c.id].map((o, i) => (
          <Fall key={o.id} i={i + 2} distance={40}>
            <div className={cn(tile, "flex items-center gap-3 px-4 py-3 text-foreground")}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-primary"><Package className="size-[18px]" /></span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-bold">{o.item}</div>
                <div className="num text-[12.5px] text-muted-foreground">{o.id}</div>
              </div>
              <span className="hidden text-[13px] text-muted-foreground sm:inline">{o.status}</span>
              <span className="num w-12 text-right text-[14px] font-bold">${o.amount}</span>
            </div>
          </Fall>
        ))}
      </div>
    </div>
  );
}

export function ResolvedGraphic() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 text-foreground" aria-hidden>
      {tickets.filter((t) => t.status === "resolved").slice(0, 3).map((t, i) => (
        <Fall key={t.id} i={i + 1}>
          <div className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3.5 shadow-2xl">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-[18px]" strokeWidth={3} /></span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-bold">{t.subject}</div>
              <div className="truncate text-[13px] text-muted-foreground">Resolved by {agents.find((a) => a.id === t.assigneeId)?.name}</div>
            </div>
            <CustomerAvatar id={t.customerId} size={32} />
          </div>
        </Fall>
      ))}
    </div>
  );
}
