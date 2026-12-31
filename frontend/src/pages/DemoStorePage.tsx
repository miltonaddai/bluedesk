import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, Heart, Search, ShoppingBag, Star, Truck } from "lucide-react";
import { CustomerWidget, WidgetLauncher, defaultWidgetConfig } from "@/components/CustomerWidget";
import { cn } from "@/lib/utils";

const products = [
  { name: "Ceramic Table Lamp", price: 89, tone: "bg-amber-100 dark:bg-amber-900/40", tag: "Bestseller" },
  { name: "Linen Throw Blanket", price: 64, tone: "bg-stone-200 dark:bg-stone-800" },
  { name: "Oak Side Table", price: 189, tone: "bg-orange-100 dark:bg-orange-900/30" },
  { name: "Wool Rug 160×230", price: 240, tone: "bg-slate-200 dark:bg-slate-800", tag: "New" },
  { name: "Stoneware Vase Set", price: 48, tone: "bg-sky-100 dark:bg-sky-900/40" },
  { name: "Rattan Lounge Chair", price: 320, tone: "bg-yellow-100 dark:bg-yellow-900/30" },
  { name: "Brass Wall Mirror", price: 135, tone: "bg-amber-50 dark:bg-amber-950/40" },
  { name: "Cotton Cushion Cover", price: 28, tone: "bg-teal-100 dark:bg-teal-900/30" },
];

export function DemoStorePage() {
  const [open, setOpen] = useState(true);
  return (
    <div className="h-dvh w-full overflow-y-auto overflow-x-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex items-center justify-center gap-2 bg-slate-900 px-3 py-1.5 text-center text-[12px] text-white dark:bg-slate-800">
        <Truck className="size-3.5" /> Free shipping on orders over $75 · See the Bluedesk widget live in the corner
      </div>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" className="hidden items-center gap-1 text-[12.5px] text-slate-500 hover:text-slate-900 sm:flex dark:hover:text-white">
            <ArrowLeft className="size-3.5" /> Bluedesk
          </Link>
          <span className="text-lg font-bold tracking-[0.08em] sm:mx-auto">SAMPLE STORE</span>
          <nav className="hidden items-center gap-5 text-[13.5px] text-slate-600 md:flex dark:text-slate-300">
            <span>Shop</span><span>Collections</span><span>Sale</span><span>About</span>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-slate-600 sm:ml-0 dark:text-slate-300">
            <Search className="size-4.5" />
            <Heart className="hidden size-4.5 sm:block" />
            <span className="relative"><ShoppingBag className="size-4.5" /><span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-slate-900 text-[9px] text-white dark:bg-white dark:text-slate-900">2</span></span>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 lg:py-16">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-slate-500">Winter collection</div>
          <h1 className="mt-2 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Warm textures for slower days.</h1>
          <p className="mt-3 max-w-md text-slate-600 dark:text-slate-300">Handcrafted ceramics, natural linen and solid oak pieces made to last. Need help with an order? Chat with us using the button in the corner.</p>
          <div className="mt-5 flex gap-2">
            <button type="button" className="h-10 rounded-lg bg-slate-900 px-5 text-[13.5px] font-medium text-white dark:bg-white dark:text-slate-900">Shop the collection</button>
            <button type="button" onClick={() => setOpen(true)} className="h-10 rounded-lg border border-slate-300 px-5 text-[13.5px] font-medium dark:border-slate-700">Ask a question</button>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }} className="aspect-[5/3] rounded-2xl bg-gradient-to-br from-stone-200 via-amber-100 to-orange-100 dark:from-stone-800 dark:via-amber-950 dark:to-orange-950" />
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-28 sm:px-6">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Popular right now</h2>
          <span className="text-[13px] text-slate-500">View all</span>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p, i) => (
            <motion.div key={p.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: i * 0.03 }} whileHover={{ y: -3 }} className="group">
              <div className={cn("relative aspect-square rounded-xl", p.tone)}>
                {p.tag && <span className="absolute left-2 top-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-800">{p.tag}</span>}
              </div>
              <div className="mt-2 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-medium">{p.name}</div>
                  <div className="flex items-center gap-0.5 text-[11px] text-amber-500">{Array.from({ length: 5 }).map((_, j) => <Star key={j} className="size-3 fill-current" />)}</div>
                </div>
                <div className="text-[13.5px] font-semibold">${p.price}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-[12.5px] text-slate-500 dark:border-slate-800">Example store, support powered by Bluedesk</footer>

      {/* Floating widget */}
      <div className={cn("fixed bottom-4 z-40 flex flex-col gap-3 sm:bottom-5", defaultWidgetConfig.position === "right" ? "right-4 items-end sm:right-5" : "left-4 items-start")}>
        <CustomerWidget config={defaultWidgetConfig} open={open} onClose={() => setOpen(false)} />
        <WidgetLauncher config={defaultWidgetConfig} open={open} onClick={() => setOpen((o) => !o)} />
      </div>
    </div>
  );
}
