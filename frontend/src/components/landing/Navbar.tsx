import { useState, type RefObject } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight, Menu, MessagesSquare, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Features", href: "#features" },
  { label: "Channels", href: "#channels" },
];

/** Sits transparently on the hero, then becomes a floating glass bar once the page scrolls. */
export function Navbar({ scroller }: { scroller: RefObject<HTMLDivElement | null> }) {
  const { theme, toggleTheme } = useTheme();
  const { scrollY } = useScroll({ container: scroller });
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  const solid = scrolled || menu;
  const linkCls = cn("relative rounded-full px-4 py-2 text-[14px] font-semibold transition-colors", solid ? "text-muted-foreground hover:text-foreground" : "text-white/85 hover:text-white");
  const pill = (id: string) =>
    hovered === id && <motion.span layoutId="nav-hover" className={cn("absolute inset-0 rounded-full", solid ? "bg-muted" : "bg-white/15")} transition={{ type: "spring", stiffness: 420, damping: 34 }} />;

  return (
    <header className="fixed inset-x-4 top-4 z-40 sm:inset-x-6 sm:top-6">
      <div
        className={cn(
          "rounded-[22px] border transition-[background-color,border-color,box-shadow,color] duration-300",
          solid ? "border-border bg-card/90 text-foreground shadow-[0_12px_40px_-16px_rgb(15_23_42/0.3)] backdrop-blur-xl" : "border-transparent text-white",
        )}
      >
        <div className="grid h-16 grid-cols-[1fr_auto] items-center px-3 sm:px-5 md:grid-cols-[1fr_auto_1fr]">
          <a href="#top" className="flex items-center gap-2.5 justify-self-start">
            <span className={cn("flex size-9 items-center justify-center rounded-xl transition-colors", solid ? "bg-primary text-white" : "bg-white text-[#1b49d6]")}>
              <MessagesSquare className="size-[18px]" />
            </span>
            <span className="text-[19px] font-extrabold tracking-tight">Bluedesk</span>
          </a>

          <nav className="hidden items-center md:flex" onMouseLeave={() => setHovered(null)}>
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} className={linkCls} onMouseEnter={() => setHovered(l.href)}>
                {pill(l.href)}
                <span className="relative">{l.label}</span>
              </a>
            ))}
            <Link to="/demo" className={linkCls} onMouseEnter={() => setHovered("demo")}>
              {pill("demo")}
              <span className="relative">Widget demo</span>
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 justify-self-end">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className={cn("flex size-10 items-center justify-center rounded-full transition-colors", solid ? "hover:bg-muted" : "hover:bg-white/15")}
            >
              {theme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
            </button>
            <Link to="/login" className={cn("hidden h-11 items-center rounded-full px-4 text-[14px] font-bold transition-colors sm:flex", solid ? "hover:bg-muted" : "hover:bg-white/15")}>Sign in</Link>
            <Link
              to="/signup"
              className={cn(
                "group hidden h-11 items-center gap-2 rounded-full px-5 text-[14px] font-bold transition-colors sm:flex",
                solid ? "bg-primary text-white hover:bg-brand-700 dark:hover:bg-primary/85" : "bg-white text-[#1b49d6] hover:bg-blue-50",
              )}
            >
              Get started <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <button type="button" onClick={() => setMenu((m) => !m)} aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} className="flex size-10 items-center justify-center rounded-full md:hidden">
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {menu && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden md:hidden">
              <div className="flex flex-col gap-1 border-t border-border p-3 text-[17px] font-bold">
                {LINKS.map((l) => (
                  <a key={l.href} href={l.href} onClick={() => setMenu(false)} className="rounded-xl px-3 py-3 hover:bg-muted">
                    {l.label}
                  </a>
                ))}
                <Link to="/demo" className="rounded-xl px-3 py-3 hover:bg-muted">Widget demo</Link>
                <Link to="/login" className="rounded-xl px-3 py-3 hover:bg-muted">Sign in</Link>
                <Link to="/signup" className="mt-1 flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-[15px] text-white">
                  Get started <ArrowRight className="size-4" />
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
