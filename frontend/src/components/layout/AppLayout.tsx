import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BarChart3,
  Bell,
  BookOpen,
  ChevronDown,
  ExternalLink,
  Inbox,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquareCode,
  Moon,
  Search,
  Settings,
  Store,
  Sun,
  Ticket,
  Users,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Avatar, Logo } from "@/components/bits";
import { agents } from "@/lib/seedData";

const NAV = [
  { to: "/app/inbox", label: "Inbox", icon: Inbox },
  { to: "/app/tickets", label: "Tickets", icon: Ticket },
  { to: "/app/customers", label: "Customers", icon: Users },
  { to: "/app/knowledge", label: "Knowledge base", icon: BookOpen },
  { to: "/app/reports", label: "Reports", icon: BarChart3 },
  { to: "/app/widget", label: "Widget builder", icon: MessageSquareCode },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

function NavItems({ onNavigate, collapsed = false }: { onNavigate?: () => void; collapsed?: boolean }) {
  const { tickets, me } = useStore();
  const openMine = tickets.filter((t) => t.assigneeId === me && t.status !== "resolved").length;
  const itemCls = cn("relative flex h-11 shrink-0 items-center gap-3 rounded-xl text-[14px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60", collapsed ? "justify-center" : "px-3");
  return (
    <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3">
      {NAV.map((n) => (
        <NavLink key={n.to} to={n.to} onClick={onNavigate} title={collapsed ? n.label : undefined} className={({ isActive }) => cn(itemCls, isActive ? "text-white" : "text-sidebar-text hover:bg-sidebar-raised/60 hover:text-white")}>
          {({ isActive }) => (
            <>
              {isActive && <motion.span layoutId={onNavigate ? "nav-active-drawer" : "nav-active"} className="absolute inset-0 rounded-xl bg-primary" transition={{ type: "spring", stiffness: 480, damping: 40 }} />}
              <n.icon className="relative size-[18px] shrink-0" />
              <span className={cn("relative flex-1 whitespace-nowrap", collapsed && "sr-only")}>{n.label}</span>
              {n.label === "Inbox" && openMine > 0 && (
                <span className={cn("num flex items-center justify-center rounded-full text-[11px] font-bold", collapsed ? "absolute right-1 top-1 size-4 text-[10px]" : "relative h-5 min-w-5 px-1.5", isActive ? "bg-white text-[#1b49d6]" : "bg-sidebar-raised text-white")}>{openMine}</span>
              )}
            </>
          )}
        </NavLink>
      ))}
      <div className="mx-3 my-2 h-px shrink-0 bg-sidebar-line" />
      {[
        { to: "/demo", label: "Widget demo store", icon: Store },
        { to: "/", label: "Marketing site", icon: ExternalLink },
      ].map((n) => (
        <NavLink key={n.to} to={n.to} onClick={onNavigate} title={collapsed ? n.label : undefined} className={cn(itemCls, "text-sidebar-text hover:bg-sidebar-raised/60 hover:text-white")}>
          <n.icon className="size-[18px] shrink-0" />
          <span className={cn("whitespace-nowrap", collapsed && "sr-only")}>{n.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function WorkspaceSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <button type="button" aria-label="Switch workspace" className={cn("flex w-full items-center gap-3 rounded-xl bg-sidebar-raised text-left text-white transition-colors hover:brightness-110", collapsed ? "justify-center p-1.5" : "p-2.5")}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-[12px] font-extrabold text-[#0c1a3a]">AS</span>
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-bold">Acme Store</span>
            <span className="block truncate text-[12px] text-sidebar-text">Workspace</span>
          </span>
          <ChevronDown className="size-4 text-sidebar-text" />
        </>
      )}
    </button>
  );
}

function Profile({ collapsed = false }: { collapsed?: boolean }) {
  const me = agents[0];
  return (
    <div className={cn("flex items-center gap-3 border-t border-sidebar-line p-4", collapsed && "justify-center")}>
      <Avatar name={me.name} color={me.color} size={34} online={me.online} className="[&>span:last-child]:border-sidebar-bg" />
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13.5px] font-bold text-white">{me.name}</div>
          <div className="truncate text-[12px] text-sidebar-text">{me.role}</div>
        </div>
      )}
    </div>
  );
}

export function AppLayout() {
  const [drawer, setDrawer] = useState(false);
  const { theme, toggleTheme } = useStore();
  const location = useLocation();
  const reduce = useReducedMotion();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("bd-sidebar") === "collapsed";
    } catch {
      return false;
    }
  });
  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem("bd-sidebar", next ? "collapsed" : "open");
    } catch {
      /* ignore */
    }
  }
  const isInbox = location.pathname.startsWith("/app/inbox");

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className={cn("hidden shrink-0 flex-col bg-sidebar-bg transition-[width] duration-200 lg:flex", collapsed ? "w-[76px]" : "w-[248px]")}>
        <NavLink to="/" aria-label="Bluedesk home" className={cn("flex h-[68px] shrink-0 items-center", collapsed ? "justify-center" : "px-5")}>
          <Logo compact={collapsed} className="text-white" />
        </NavLink>
        <div className="px-3">
          <WorkspaceSwitcher collapsed={collapsed} />
        </div>
        <NavItems collapsed={collapsed} />
        <Profile collapsed={collapsed} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              key="overlay"
              className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              key="drawer"
              className="fixed inset-y-0 left-0 z-50 flex w-[272px] max-w-[85vw] flex-col bg-sidebar-bg shadow-xl lg:hidden"
              initial={{ x: reduce ? 0 : "-100%", opacity: reduce ? 0 : 1 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: reduce ? 0 : "-100%", opacity: reduce ? 0 : 1 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex h-[68px] shrink-0 items-center justify-between px-5">
                <Logo className="text-white" />
                <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="flex size-8 items-center justify-center rounded-lg text-sidebar-text hover:bg-sidebar-raised">
                  <X className="size-4" />
                </button>
              </div>
              <div className="px-3">
                <WorkspaceSwitcher />
              </div>
              <NavItems onNavigate={() => setDrawer(false)} />
              <Profile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[68px] shrink-0 items-center gap-2 px-3 sm:px-5">
          <button type="button" aria-label="Open menu" onClick={() => setDrawer(true)} className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden">
            <Menu className="size-5" />
          </button>
          <div className="lg:hidden">
            <Logo compact />
          </div>
          <button type="button" onClick={toggleSidebar} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} className="hidden size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-card hover:text-foreground lg:flex">
            {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
          </button>
          <label className="relative hidden w-full max-w-md md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder="Search tickets, customers…"
              className="h-10 w-full rounded-xl border border-border bg-card pl-10 pr-3 text-[14px] outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/30"
            />
          </label>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" aria-label="Notifications" className="relative flex size-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <Bell className="size-4" />
              <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-primary ring-2 ring-card" />
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={theme} initial={{ rotate: -60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 60, opacity: 0 }} transition={{ duration: 0.18 }} className="flex">
                  {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </header>

        <main className={cn("min-h-0 flex-1 overflow-x-hidden", isInbox ? "overflow-hidden" : "overflow-y-auto")}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              className={cn("w-full", isInbox ? "h-full" : "px-3 pb-8 pt-2 sm:px-5")}
              initial={{ opacity: 0, y: reduce ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -4 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
