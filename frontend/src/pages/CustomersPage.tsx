import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, Building2, Mail, MapPin, MessageSquare, Phone, Plus, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentAvatar, ChannelIcon, CustomerAvatar, PageHeader, PriorityTag, StatusBadge, Tag, selectCls } from "@/components/bits";
import { type Customer } from "@/lib/seedData";
import { useWorkspaceData } from "@/lib/workspace";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const planCls: Record<Customer["plan"], string> = {
  Free: "bg-muted text-muted-foreground",
  Starter: "bg-info-soft text-info",
  Growth: "bg-brand-50 text-accent-foreground",
  Pro: "bg-success-soft text-success",
};

export function CustomersPage() {
  const { customers } = useWorkspaceData();
  const { tickets } = useStore();
  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState<"all" | Customer["plan"]>("all");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => (plan === "all" || c.plan === plan) && (!q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.company.toLowerCase().includes(q)));
  }, [customers, query, plan]);

  const ticketCount = (id: string) => tickets.filter((t) => t.customerId === id).length;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Customers"
        description={customers.length ? `${customers.length} contacts · synced from your store and support channels` : "People who contact you will be listed here"}
        actions={
          <Button size="sm">
            <UserPlus data-icon="inline-start" /> Add customer
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Total customers", value: customers.length },
          { label: "VIP", value: customers.filter((c) => c.tags.includes("VIP")).length },
          { label: "Wholesale", value: customers.filter((c) => c.tags.includes("Wholesale")).length },
          { label: "Lifetime value", value: "$" + customers.reduce((s, c) => s + c.lifetimeValue, 0).toLocaleString() },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, delay: i * 0.04 }} className="panel p-5">
            <div className="text-[13px] font-medium text-muted-foreground">{s.label}</div>
            <div className="mt-2 text-[28px] font-extrabold leading-none tracking-tight">{s.value}</div>
          </motion.div>
        ))}
      </div>
      <div className="overflow-hidden panel">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <label className="relative min-w-[180px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers…" className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-2 text-[13px] outline-none focus:border-ring focus:ring-3 focus:ring-ring/30" />
          </label>
          <select value={plan} onChange={(e) => setPlan(e.target.value as typeof plan)} className={selectCls} aria-label="Filter plan">
            <option value="all">All plans</option>
            <option value="Free">Free</option>
            <option value="Starter">Starter</option>
            <option value="Growth">Growth</option>
            <option value="Pro">Pro</option>
          </select>
          <span className="num ml-auto text-xs text-muted-foreground">{rows.length} results</span>
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[820px] text-[13px]">
            <thead className="bg-background/70">
              <tr className="border-b border-border text-left text-[12px] font-semibold text-muted-foreground">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Tickets</th>
                <th className="px-4 py-3">LTV</th>
                <th className="px-4 py-3">Last seen</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c, i) => (
                <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.18, delay: Math.min(i * 0.015, 0.2) }} className="border-b border-border transition-colors hover:bg-background/70">
                  <td className="px-4 py-3">
                    <Link to={`/app/customers/${c.id}`} className="flex items-center gap-2.5">
                      <CustomerAvatar id={c.id} size={30} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium hover:text-primary">{c.name}</span>
                        <span className="block truncate text-[11.5px] text-muted-foreground">{c.email}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{c.company}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.location}</td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", planCls[c.plan])}>{c.plan}</span>
                  </td>
                  <td className="num px-4 py-3">{ticketCount(c.id)}</td>
                  <td className="num px-4 py-3">${c.lifetimeValue.toLocaleString()}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.lastSeen}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col md:hidden">
          {rows.map((c) => (
            <Link key={c.id} to={`/app/customers/${c.id}`} className="flex items-center gap-3 border-b border-border px-3 py-2.5 hover:bg-background/70">
              <CustomerAvatar id={c.id} size={36} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium">{c.name}</div>
                <div className="truncate text-[12px] text-muted-foreground">{c.email}</div>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className={cn("rounded-md px-1.5 text-[10.5px] font-medium", planCls[c.plan])}>{c.plan}</span>
                  <span className="text-[11px] text-muted-foreground">{c.location}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="num text-[12.5px] font-medium">${c.lifetimeValue.toLocaleString()}</div>
                <div className="text-[11px] text-muted-foreground">{ticketCount(c.id)} tickets</div>
              </div>
            </Link>
          ))}
        </div>
        {rows.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">{customers.length ? "No customers match these filters." : "No customers yet."}</div>}
      </div>
    </div>
  );
}

export function CustomerProfilePage() {
  const { customers, orders } = useWorkspaceData();
  const { id } = useParams();
  const { tickets } = useStore();
  const c = customers.find((x) => x.id === id);
  const [tab, setTab] = useState<"tickets" | "orders" | "notes">("tickets");
  if (!c) {
    return (
      <div className="p-10 text-center text-sm text-muted-foreground">
        Customer not found. <Link to="/app/customers" className="text-primary hover:underline">Back to customers</Link>
      </div>
    );
  }
  const mine = tickets.filter((t) => t.customerId === c.id);
  const ords = orders[c.id] ?? [];
  const tabs = [
    { id: "tickets" as const, label: `Tickets (${mine.length})` },
    { id: "orders" as const, label: `Orders (${ords.length})` },
    { id: "notes" as const, label: "Notes" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <Link to="/app/customers" className="inline-flex w-fit items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Customers
      </Link>
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }} className="flex flex-col panel">
          <div className="flex flex-col items-center gap-2 border-b border-border p-5 text-center">
            <CustomerAvatar id={c.id} size={64} />
            <div>
              <h1 className="text-lg font-semibold">{c.name}</h1>
              <div className="text-[12.5px] text-muted-foreground">Customer since {c.since}</div>
            </div>
            <div className="flex flex-wrap justify-center gap-1">
              <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", planCls[c.plan])}>{c.plan}</span>
              {c.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
            <div className="mt-1 flex gap-2">
              <Button size="sm" asChild>
                <Link to="/app/inbox">
                  <MessageSquare data-icon="inline-start" /> New ticket
                </Link>
              </Button>
              <Button size="sm" variant="outline">
                <Mail data-icon="inline-start" /> Email
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-2.5 p-4 text-[13px]">
            <div className="flex items-center gap-2"><Mail className="size-3.5 text-muted-foreground" /><span className="truncate">{c.email}</span></div>
            <div className="flex items-center gap-2"><Phone className="size-3.5 text-muted-foreground" /><span>{c.phone}</span></div>
            <div className="flex items-center gap-2"><Building2 className="size-3.5 text-muted-foreground" /><span>{c.company}</span></div>
            <div className="flex items-center gap-2"><MapPin className="size-3.5 text-muted-foreground" /><span>{c.location}</span></div>
          </div>
          <div className="grid grid-cols-3 border-t border-border text-center">
            <div className="p-3"><div className="num text-base font-semibold">{mine.length}</div><div className="text-[11px] text-muted-foreground">Tickets</div></div>
            <div className="border-x border-border p-3"><div className="num text-base font-semibold">${c.lifetimeValue.toLocaleString()}</div><div className="text-[11px] text-muted-foreground">LTV</div></div>
            <div className="p-3"><div className="num text-base font-semibold">{mine.filter((t) => t.status !== "resolved").length}</div><div className="text-[11px] text-muted-foreground">Open</div></div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className="min-w-0 panel">
          <div className="flex gap-1 border-b border-border px-3 pt-2">
            {tabs.map((t) => (
              <button key={t.id} type="button" onClick={() => setTab(t.id)} className={cn("relative px-3 pb-2 text-[13px] font-medium transition-colors", tab === t.id ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>
                {t.label}
                {tab === t.id && <motion.span layoutId="customer-tab" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" transition={{ duration: 0.2 }} />}
              </button>
            ))}
          </div>
          {tab === "tickets" && (
            <div className="flex flex-col">
              {mine.map((t) => (
                <Link key={t.id} to="/app/inbox" className="flex items-center gap-3 border-b border-border px-4 py-3 transition-colors hover:bg-background/70">
                  <ChannelIcon channel={t.channel} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium">{t.subject}</div>
                    <div className="num text-[11.5px] text-muted-foreground">#{t.number} · {t.updated} ago</div>
                  </div>
                  <PriorityTag priority={t.priority} className="hidden sm:inline-flex" />
                  <StatusBadge status={t.status} />
                  <AgentAvatar id={t.assigneeId} size={22} />
                </Link>
              ))}
              {mine.length === 0 && <div className="p-8 text-center text-sm text-muted-foreground">No tickets yet.</div>}
            </div>
          )}
          {tab === "orders" && (
            <div className="flex flex-col">
              {ords.map((o) => (
                <div key={o.id} className="flex items-center gap-3 border-b border-border px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="num text-[13px] font-medium">{o.id}</div>
                    <div className="truncate text-[12px] text-muted-foreground">{o.item} · {o.date}</div>
                  </div>
                  <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", o.status === "Delivered" ? "bg-success-soft text-success" : o.status === "In transit" ? "bg-info-soft text-info" : "bg-muted text-muted-foreground")}>{o.status}</span>
                  <span className="num w-16 text-right text-[13px]">${o.amount}</span>
                </div>
              ))}
            </div>
          )}
          {tab === "notes" && (
            <div className="flex flex-col gap-3 p-4">
              <div className="rounded-lg border border-note-border bg-note p-3 text-[13px] text-note-foreground">Prefers WhatsApp for updates. Usually orders in bulk before holidays.</div>
              <div className="flex gap-2">
                <input placeholder="Add a note about this customer…" className="h-9 flex-1 rounded-lg border border-border bg-background px-3 text-[13px] outline-none focus:border-ring" />
                <Button size="lg" variant="outline"><Plus data-icon="inline-start" /> Add</Button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
