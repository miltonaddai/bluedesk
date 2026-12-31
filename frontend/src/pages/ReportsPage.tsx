import { useState } from "react";
import { motion } from "motion/react";
import { ArrowDownRight, ArrowUpRight, CalendarDays, Download, Smile, Timer, CheckCheck, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentAvatar, PageHeader, selectCls } from "@/components/bits";
import { agentPerformance, channelBreakdown, reportKpis, responseTrend, volumeSeries } from "@/lib/seedData";
import { useWorkspaceData } from "@/lib/workspace";
import { cn } from "@/lib/utils";

const kpis = [
  { key: "firstResponse", label: "First response time", icon: Timer, ...reportKpis.firstResponse },
  { key: "resolution", label: "Resolution time", icon: CheckCheck, ...reportKpis.resolution },
  { key: "csat", label: "CSAT score", icon: Smile, ...reportKpis.csat },
  { key: "volume", label: "Ticket volume", icon: Inbox, ...reportKpis.volume },
];

const niceMax = (v: number, step: number) => Math.ceil(v / step) * step;

function ChartTip({ children, x, y }: { children: React.ReactNode; x: string; y: string }) {
  return (
    <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl border border-border bg-popover px-3 py-2 text-[12.5px] shadow-lg" style={{ left: x, top: y }}>
      {children}
    </div>
  );
}

function VolumeChart() {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...volumeSeries.map((d) => Math.max(d.created, d.resolved))), 50);
  const ticks = [0, 50, 100, 150, 200, 250].filter((t) => t <= max);
  return (
    <div className="grid h-80 grid-cols-[32px_1fr] grid-rows-[1fr_28px] gap-x-2">
      <div className="relative">
        {ticks.map((t) => (
          <span key={t} className="num absolute right-0 translate-y-1/2 text-[13px] text-muted-foreground" style={{ bottom: `${(t / max) * 100}%` }}>{t}</span>
        ))}
      </div>
      <div className="relative flex" onMouseLeave={() => setActive(null)}>
        {ticks.map((t) => (
          <span key={t} className="absolute inset-x-0 h-px bg-border" style={{ bottom: `${(t / max) * 100}%` }} />
        ))}
        {volumeSeries.map((d, i) => (
          <button
            key={d.day}
            type="button"
            aria-label={`${d.day}: ${d.created} created, ${d.resolved} resolved`}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            className={cn("relative flex h-full flex-1 cursor-default items-end justify-center gap-0.5 rounded-t-lg outline-none transition-colors", active === i && "bg-muted/60")}
          >
            <motion.span className="w-[30%] max-w-6 rounded-t-[4px] bg-chart-1" initial={{ height: 0 }} animate={{ height: `${(d.created / max) * 100}%` }} transition={{ duration: 0.5, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }} />
            <motion.span className="w-[30%] max-w-6 rounded-t-[4px] bg-chart-2" initial={{ height: 0 }} animate={{ height: `${(d.resolved / max) * 100}%` }} transition={{ duration: 0.5, delay: i * 0.04 + 0.06, ease: [0.22, 1, 0.36, 1] }} />
          </button>
        ))}
        {active !== null && (
          <ChartTip x={`${((active + 0.5) / volumeSeries.length) * 100}%`} y={`${(1 - Math.max(volumeSeries[active].created, volumeSeries[active].resolved) / max) * 100 - 3}%`}>
            <span className="font-bold">{volumeSeries[active].day}</span>
            <span className="mt-1 flex items-center gap-2"><span className="size-2 rounded-sm bg-chart-1" /> Created <b className="num ml-auto">{volumeSeries[active].created}</b></span>
            <span className="flex items-center gap-2"><span className="size-2 rounded-sm bg-chart-2" /> Resolved <b className="num ml-auto">{volumeSeries[active].resolved}</b></span>
          </ChartTip>
        )}
      </div>
      <span />
      <div className="flex pt-2">
        {volumeSeries.map((d, i) => (
          <span key={d.day} className={cn("flex-1 text-center text-[12.5px]", active === i ? "font-bold text-foreground" : "text-muted-foreground")}>{d.day}</span>
        ))}
      </div>
    </div>
  );
}

function TrendChart() {
  const [active, setActive] = useState<number | null>(null);
  const n = responseTrend.length;
  const max = niceMax(Math.max(...responseTrend), 2);
  const ticks = [0, 2, 4, 6, 8].filter((t) => t <= max);
  const px = (i: number) => (i / (n - 1)) * 100;
  const py = (v: number) => (1 - v / max) * 100;
  const line = responseTrend.map((v, i) => `${i === 0 ? "M" : "L"}${px(i).toFixed(2)},${py(v).toFixed(2)}`).join(" ");
  const dot = active ?? n - 1;
  const ago = (i: number) => (i === n - 1 ? "Today" : i === n - 2 ? "Yesterday" : `${n - 1 - i} days ago`);
  return (
    <div className="grid h-60 grid-cols-[32px_1fr] grid-rows-[1fr_28px] gap-x-2">
      <div className="relative">
        {ticks.map((t) => (
          <span key={t} className="num absolute right-0 translate-y-1/2 text-[13px] text-muted-foreground" style={{ bottom: `${(t / max) * 100}%` }}>{t}m</span>
        ))}
      </div>
      <div
        className="relative mr-2"
        role="img"
        aria-label={`First response time fell from ${responseTrend[0]} to ${responseTrend[n - 1]} minutes over 14 days`}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setActive(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))));
        }}
        onMouseLeave={() => setActive(null)}
      >
        {ticks.map((t) => (
          <span key={t} className="absolute inset-x-0 h-px bg-border" style={{ bottom: `${(t / max) * 100}%` }} />
        ))}
        <motion.svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full text-chart-1" initial={{ clipPath: "inset(-5% 100% -5% 0)" }} animate={{ clipPath: "inset(-5% 0% -5% 0)" }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <path d={`${line} L100,100 L0,100 Z`} fill="currentColor" opacity="0.1" />
          <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </motion.svg>
        {active !== null && <span className="absolute inset-y-0 w-px bg-input" style={{ left: `${px(active)}%` }} />}
        <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-chart-1 ring-2 ring-card" style={{ left: `${px(dot)}%`, top: `${py(responseTrend[dot])}%` }} />
        {active !== null && (
          <ChartTip x={`${Math.max(8, Math.min(92, px(active)))}%`} y={`${py(responseTrend[active]) - 6}%`}>
            <b className="num">{responseTrend[active].toFixed(1)} min</b> <span className="text-muted-foreground">{ago(active)}</span>
          </ChartTip>
        )}
      </div>
      <span />
      <div className="mr-2 flex justify-between pt-2 text-[12.5px] text-muted-foreground"><span>13 days ago</span><span>Today</span></div>
    </div>
  );
}

export function ReportsPage() {
  const { agents, workspace } = useWorkspaceData();
  const [range, setRange] = useState("7d");
  if (!workspace.isSample) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader title="Reports" description="Support performance across all channels" />
        <div className="panel flex flex-col items-center px-6 py-20 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary"><Timer className="size-6" /></span>
          <h2 className="mt-5 text-[22px] font-extrabold tracking-tight">Nothing to report yet</h2>
          <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-muted-foreground">Response times, satisfaction and ticket volume will appear here once your team starts handling conversations.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Reports"
        description="Support performance across all channels"
        actions={
          <>
            <label className="flex items-center gap-1.5">
              <CalendarDays className="size-4 text-muted-foreground" />
              <select value={range} onChange={(e) => setRange(e.target.value)} className={selectCls} aria-label="Date range">
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last quarter</option>
              </select>
            </label>
            <Button variant="outline" size="sm">
              <Download data-icon="inline-start" /> Export
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map((k, i) => {
          const improved = k.key === "csat" ? k.change > 0 : k.change < 0;
          const lead = i === 0;
          return (
            <motion.div key={k.key} initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }} className={cn("panel p-4 sm:p-6", lead && "border-transparent bg-hero text-white")}>
              <div className="flex items-center justify-between gap-2">
                <span className={cn("text-[13.5px] font-semibold", lead ? "text-white/85" : "text-muted-foreground")}>{k.label}</span>
                <k.icon className={cn("size-[18px] shrink-0", lead ? "text-white" : "text-primary")} />
              </div>
              <div className="mt-4 text-[26px] font-extrabold leading-none tracking-[-0.04em] sm:text-[40px]">{k.value}</div>
              <div className={cn("mt-4 flex flex-wrap items-center gap-x-1.5 text-[13px] font-bold", lead ? "text-white" : k.key === "volume" ? "text-foreground" : improved ? "text-success" : "text-danger")}>
                {k.change > 0 ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
                {k.change > 0 ? "+" : ""}
                {k.change}% <span className={cn("font-medium", lead ? "text-white/85" : "text-muted-foreground")}>vs previous period</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel p-5 sm:p-6 lg:col-span-2">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <div className="text-[17px] font-extrabold tracking-tight">Ticket volume</div>
              <div className="text-[13px] text-muted-foreground">Created vs resolved per day</div>
            </div>
            <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-chart-1" /> Created</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-chart-2" /> Resolved</span>
            </div>
          </div>
          <VolumeChart />
        </div>
        <div className="panel p-5 sm:p-6">
          <div className="text-[17px] font-extrabold tracking-tight">By channel</div>
          <div className="text-[13px] text-muted-foreground">Share of conversations</div>
          <div className="mt-6 flex flex-col gap-5">
            {channelBreakdown.map((c, i) => (
              <div key={c.channel}>
                <div className="mb-2 flex items-center justify-between text-[14px] font-semibold">
                  <span>{c.channel}</span>
                  <span className="num font-medium text-muted-foreground">{c.count} <b className="ml-2 inline-block w-9 text-right text-foreground">{c.pct}%</b></span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-brand-100">
                  <motion.div className={"h-full rounded-full bg-chart-1"} initial={{ width: 0 }} animate={{ width: `${c.pct}%` }} transition={{ duration: 0.3, delay: i * 0.05 }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2 border-t border-border pt-5">
            {[
              ["Open", "38"],
              ["Pending", "21"],
              ["Resolved", "1,225"],
            ].map(([l, v]) => (
              <div key={l}>
                <div className="text-[22px] font-extrabold tracking-tight">{v}</div>
                <div className="text-[13px] text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel p-5 sm:p-6 lg:col-span-2">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <div className="text-[17px] font-extrabold tracking-tight">First response time trend</div>
              <div className="text-[13px] text-muted-foreground">Minutes, last 14 days</div>
            </div>
            <span className="num rounded-full bg-success-soft px-2.5 py-1 text-[12.5px] font-bold text-success">−31%</span>
          </div>
          <TrendChart />
        </div>
        <div className="panel">
          <div className="border-b border-border p-5 sm:px-6">
            <div className="text-[17px] font-extrabold tracking-tight">Agent performance</div>
            <div className="text-[13px] text-muted-foreground">Resolved · first response · CSAT</div>
          </div>
          <div className="flex flex-col">
            {agentPerformance.map((p) => {
              const a = agents.find((x) => x.id === p.id)!;
              return (
                <div key={p.id} className="flex items-center gap-3 border-b border-border px-5 py-2.5 last:border-0 sm:px-6">
                  <AgentAvatar id={p.id} size={30} />
                  <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{a.name}</span>
                  <span className="num w-10 text-right text-[13px]">{p.resolved}</span>
                  <span className="num hidden w-14 text-right text-[13px] text-muted-foreground sm:inline">{p.frt}</span>
                  <span className={cn("num w-10 text-right text-[13px] font-medium", p.csat >= 95 ? "text-success" : p.csat >= 90 ? "text-foreground" : "text-warning")}>{p.csat}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
