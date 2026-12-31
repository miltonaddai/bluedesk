import type { ReactNode } from "react";
import { Camera, Mail, MessageCircle, MessagesSquare, Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { agents, customers, type Channel, type Priority, type Status } from "@/lib/seedData";

export function initialsOf(name: string) {
  // First and last name only, so middle names don't change the initials
  const parts = name.split(/\s+/).filter(Boolean);
  const ends = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return ends.map((p) => p[0]).join("").toUpperCase();
}

export function Avatar({ name, color, size = 32, className, online }: { name: string; color?: string; size?: number; className?: string; online?: boolean }) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      <span
        className="flex size-full items-center justify-center rounded-full font-semibold text-white"
        style={{ background: color ?? "#2563eb", fontSize: Math.max(9, Math.round(size * 0.36)) }}
        aria-hidden
      >
        {initialsOf(name)}
      </span>
      {online !== undefined && (
        <span className={cn("absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card", online ? "bg-green-500" : "bg-slate-400")} />
      )}
    </span>
  );
}

export function CustomerAvatar({ id, size = 32, className }: { id: string; size?: number; className?: string }) {
  const c = customers.find((x) => x.id === id);
  return <Avatar name={c?.name ?? "?"} color={c?.color} size={size} className={className} />;
}

export function AgentAvatar({ id, size = 24, className }: { id: string | null; size?: number; className?: string }) {
  const a = agents.find((x) => x.id === id);
  if (!a) {
    return (
      <span
        className={cn("inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-input text-[9px] text-muted-foreground", className)}
        style={{ width: size, height: size }}
        title="Unassigned"
      >
        —
      </span>
    );
  }
  return <Avatar name={a.name} color={a.color} size={size} className={className} />;
}

export const channelMeta: Record<Channel, { label: string; icon: typeof Mail; cls: string }> = {
  chat: { label: "Chat", icon: MessagesSquare, cls: "text-blue-600 dark:text-blue-400" },
  email: { label: "Email", icon: Mail, cls: "text-slate-600 dark:text-slate-300" },
  whatsapp: { label: "WhatsApp", icon: MessageCircle, cls: "text-green-600 dark:text-green-400" },
  instagram: { label: "Instagram", icon: Camera, cls: "text-rose-600 dark:text-rose-400" },
};

export function ChannelIcon({ channel, className, withLabel = false }: { channel: Channel; className?: string; withLabel?: boolean }) {
  const m = channelMeta[channel];
  return (
    <span className={cn("inline-flex items-center gap-1", m.cls, className)} title={m.label}>
      <m.icon className="size-3.5" />
      {withLabel && <span className="text-xs font-medium">{m.label}</span>}
    </span>
  );
}

const statusCls: Record<Status, string> = {
  open: "bg-info-soft text-info",
  pending: "bg-warning-soft text-warning",
  resolved: "bg-success-soft text-success",
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-[11px] font-bold capitalize", statusCls[status], className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

const priorityCls: Record<Priority, string> = {
  low: "text-slate-500 dark:text-slate-400",
  medium: "text-sky-600 dark:text-sky-400",
  high: "text-amber-600 dark:text-amber-400",
  urgent: "text-red-600 dark:text-red-400",
};
const priorityBars: Record<Priority, number> = { low: 1, medium: 2, high: 3, urgent: 4 };

export function PriorityTag({ priority, className }: { priority: Priority; className?: string }) {
  const n = priorityBars[priority];
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium capitalize", priorityCls[priority], className)} title={`${priority} priority`}>
      <span className="flex items-end gap-[1.5px]" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cn("w-[3px] rounded-[1px]", i <= n ? "bg-current" : "bg-border")} style={{ height: 3 + i * 2 }} />
        ))}
      </span>
      {priority}
    </span>
  );
}

export function formatSla(mins: number | null) {
  if (mins === null) return "—";
  const abs = Math.abs(mins);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const s = h > 0 ? `${h}h ${m}m` : `${m}m`;
  return mins < 0 ? `${s} overdue` : `${s} left`;
}

export function SlaTimer({ minutes, status, className }: { minutes: number | null; status: Status; className?: string }) {
  if (status === "resolved" || minutes === null) return <span className={cn("text-[11px] text-muted-foreground", className)}>—</span>;
  const breached = minutes < 0;
  const soon = !breached && minutes <= 30;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium",
        breached ? "text-danger" : soon ? "text-warning" : "text-muted-foreground",
        className,
      )}
    >
      {breached ? <AlertTriangle className="size-3" /> : <Clock className="size-3" />}
      {formatSla(minutes)}
    </span>
  );
}

export function PageHeader({ title, description, actions, className }: { title: string; description?: string; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div className="min-w-0">
        <h1 className="text-[26px] font-extrabold leading-tight tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex h-5 items-center rounded-md border border-border bg-muted px-1.5 text-[11px] font-medium text-muted-foreground", className)}>{children}</span>;
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <span className="flex size-8 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
        <MessagesSquare className="size-4" />
      </span>
      {!compact && (
        <span className="text-[17px] font-extrabold tracking-tight">
          Bluedesk
        </span>
      )}
    </span>
  );
}

export const selectCls =
  "select-chevron h-9 rounded-lg border border-border bg-card pl-3 pr-8 text-[13px] font-medium text-foreground outline-none transition-colors hover:border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";
