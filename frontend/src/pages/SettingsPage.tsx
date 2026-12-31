import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Clock, Globe, Mail, MoreHorizontal, Plus, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Avatar, ChannelIcon, PageHeader, selectCls } from "@/components/bits";
import { agents, businessHours, channels, slaPolicies } from "@/lib/seedData";
import { cn } from "@/lib/utils";

type Tab = "team" | "channels" | "sla" | "hours";

const TABS: Array<{ id: Tab; label: string; icon: typeof Users }> = [
  { id: "team", label: "Team members", icon: Users },
  { id: "channels", label: "Channels", icon: Globe },
  { id: "sla", label: "SLA policies", icon: ShieldCheck },
  { id: "hours", label: "Business hours", icon: Clock },
];

export function SettingsPage() {
  const [tab, setTab] = useState<Tab>("team");
  const [sla, setSla] = useState(slaPolicies);
  const [hours, setHours] = useState(businessHours);
  const [invited, setInvited] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Settings" description="Manage your team, channels and support policies" />
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <div className="panel flex flex-wrap gap-1 p-2 lg:flex-col lg:self-start">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn("relative flex h-9 shrink-0 items-center gap-2 rounded-lg px-2.5 text-[13px] font-medium transition-colors", tab === t.id ? "text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}
            >
              {tab === t.id && <motion.span layoutId="settings-tab" className="absolute inset-0 rounded-lg bg-accent" transition={{ duration: 0.2 }} />}
              <t.icon className="relative size-4" />
              <span className="relative whitespace-nowrap">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }} className="overflow-hidden panel">
              {tab === "team" && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
                    <div>
                      <div className="text-sm font-semibold">Team members</div>
                      <div className="text-[12px] text-muted-foreground">{agents.length} members · 5 seats included</div>
                    </div>
                    <Button size="sm" onClick={() => { setInvited(true); setTimeout(() => setInvited(false), 1800); }}>
                      <Plus data-icon="inline-start" /> {invited ? "Invite sent" : "Invite member"}
                    </Button>
                  </div>
                  {agents.map((a) => (
                    <div key={a.id} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-0">
                      <Avatar name={a.name} color={a.color} size={34} online={a.online} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium">{a.name}</div>
                        <div className="truncate text-[12px] text-muted-foreground">{a.email}</div>
                      </div>
                      <span className="hidden text-[12px] text-muted-foreground sm:inline">{a.team}</span>
                      <select defaultValue={a.role} className={cn(selectCls, "h-8 text-[12.5px]")} aria-label={`Role for ${a.name}`}>
                        <option>Admin</option>
                        <option>Supervisor</option>
                        <option>Agent</option>
                      </select>
                      <Button size="icon-sm" variant="ghost" aria-label="More"><MoreHorizontal /></Button>
                    </div>
                  ))}
                </>
              )}

              {tab === "channels" && (
                <>
                  <div className="border-b border-border p-4">
                    <div className="text-sm font-semibold">Channels</div>
                    <div className="text-[12px] text-muted-foreground">Where customer conversations come from</div>
                  </div>
                  {channels.map((c) => (
                    <div key={c.id} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-0">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                        <ChannelIcon channel={c.kind} className="[&>svg]:size-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-medium">{c.name}</div>
                        <div className="truncate text-[12px] text-muted-foreground">{c.detail}</div>
                      </div>
                      <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", c.status === "Connected" ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>{c.status}</span>
                      <Button size="sm" variant="outline" className="hidden sm:inline-flex">Configure</Button>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2 p-4">
                    <Button size="sm" variant="outline"><Mail data-icon="inline-start" /> Add email inbox</Button>
                    <Button size="sm" variant="outline"><Plus data-icon="inline-start" /> Connect channel</Button>
                  </div>
                </>
              )}

              {tab === "sla" && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
                    <div>
                      <div className="text-sm font-semibold">SLA policies</div>
                      <div className="text-[12px] text-muted-foreground">Response and resolution targets, evaluated top to bottom</div>
                    </div>
                    <Button size="sm"><Plus data-icon="inline-start" /> New policy</Button>
                  </div>
                  <div className="hidden grid-cols-[1fr_1fr_110px_110px_120px_70px] gap-3 border-b border-border bg-muted/60 px-4 py-2 text-[12px] font-semibold text-muted-foreground md:grid">
                    <span>Policy</span><span>Applies when</span><span>First response</span><span>Resolution</span><span>Escalate to</span><span>Active</span>
                  </div>
                  {sla.map((p) => (
                    <div key={p.id} className="grid gap-1.5 border-b border-border px-4 py-3 text-[13px] last:border-0 md:grid-cols-[1fr_1fr_110px_110px_120px_70px] md:items-center md:gap-3">
                      <span className="font-medium">{p.name}</span>
                      <span className="text-muted-foreground">{p.applies}</span>
                      <span className="num"><span className="text-muted-foreground md:hidden">First response: </span>{p.first}</span>
                      <span className="num"><span className="text-muted-foreground md:hidden">Resolution: </span>{p.resolution}</span>
                      <span className="text-muted-foreground">{p.escalate}</span>
                      <Switch checked={p.active} onCheckedChange={(v) => setSla((s) => s.map((x) => (x.id === p.id ? { ...x, active: Boolean(v) } : x)))} />
                    </div>
                  ))}
                </>
              )}

              {tab === "hours" && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
                    <div>
                      <div className="text-sm font-semibold">Business hours</div>
                      <div className="text-[12px] text-muted-foreground">SLA timers only count time inside business hours</div>
                    </div>
                    <select defaultValue="America/New_York" className={selectCls} aria-label="Timezone">
                      <option>America/New_York</option>
                      <option>Europe/London</option>
                      <option>Africa/Accra</option>
                      <option>Asia/Dubai</option>
                    </select>
                  </div>
                  {hours.map((h) => (
                    <div key={h.day} className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-2.5 last:border-0">
                      <span className="w-24 text-[13px] font-medium">{h.day}</span>
                      <Switch checked={!h.closed} onCheckedChange={(v) => setHours((s) => s.map((x) => (x.day === h.day ? { ...x, closed: !v } : x)))} />
                      {h.closed ? (
                        <span className="text-[12.5px] text-muted-foreground">Closed</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <input type="time" defaultValue={h.open} className={cn(selectCls, "num")} aria-label={`${h.day} opens`} />
                          <span className="text-muted-foreground">–</span>
                          <input type="time" defaultValue={h.close} className={cn(selectCls, "num")} aria-label={`${h.day} closes`} />
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="p-4">
                    <div className="mb-2 text-[13px] font-semibold">Holidays</div>
                    <div className="flex flex-wrap gap-1.5">
                      {["Jan 1 · New Year's Day", "Jul 4 · Independence Day", "Dec 25 · Christmas Day"].map((d) => (
                        <span key={d} className="rounded-md border border-border bg-muted px-2 py-0.5 text-[12px] text-muted-foreground">{d}</span>
                      ))}
                      <button type="button" className="rounded-md border border-dashed border-input px-2 py-0.5 text-[12px] text-muted-foreground hover:text-foreground">+ Add holiday</button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
