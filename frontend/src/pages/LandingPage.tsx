import { useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { ChannelIcon, CustomerAvatar, Logo } from "@/components/bits";
import { CustomerWidget, WidgetLauncher, defaultWidgetConfig } from "@/components/CustomerWidget";
import { ConversationFall } from "@/components/landing/ConversationFall";
import { Navbar } from "@/components/landing/Navbar";
import { AutomationGraphic, ContextGraphic, Fall, InboxGraphic, KnowledgeGraphic, ReportsGraphic, ResolvedGraphic, WidgetGraphic } from "@/components/landing/graphics";
import { customers, tickets, type Channel } from "@/lib/seedData";
import { cn } from "@/lib/utils";

const GUTTER = "px-5 sm:px-10 2xl:px-16";
const H2 = "text-balance text-[clamp(2.25rem,4.2vw,5rem)] font-extrabold leading-[1.02] tracking-[-0.04em]";

const CHANNELS: Array<{ channel: Channel; label: string }> = [
  { channel: "chat", label: "Live chat" },
  { channel: "email", label: "Email" },
  { channel: "whatsapp", label: "WhatsApp" },
  { channel: "instagram", label: "Instagram" },
];

function FeatureCard({ i, title, text, className, tone = "light", wide, children }: { i: number; title: string; text: string; className?: string; tone?: "light" | "blue"; wide?: boolean; children: ReactNode }) {
  return (
    <Fall i={i} distance={80} className={className}>
      <article
        className={cn(
          "flex h-full gap-8 overflow-hidden rounded-[28px] p-6 sm:p-8 2xl:p-10",
          wide ? "flex-col xl:grid xl:grid-cols-[5fr_7fr] xl:items-center xl:gap-14" : "flex-col justify-between",
          tone === "blue" ? "bg-hero text-white" : "border border-border bg-card",
        )}
      >
        <div>
          <h3 className="text-[clamp(1.5rem,1.9vw,2.25rem)] font-extrabold leading-tight tracking-[-0.03em]">{title}</h3>
          <p className={cn("mt-3 max-w-[52ch] text-[16px] leading-relaxed", tone === "blue" ? "text-white/85" : "text-muted-foreground")}>{text}</p>
        </div>
        {children}
      </article>
    </Fall>
  );
}

function HeroScene() {
  const [open, setOpen] = useState(true);
  const list = tickets.slice(0, 7);
  return (
    <motion.div initial={{ opacity: 0, y: -70 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }} className="relative sm:h-[680px]">
      {/* Agent side */}
      <div className="absolute left-0 right-[90px] top-0 hidden h-[600px] overflow-hidden rounded-3xl bg-card text-foreground shadow-[0_40px_80px_-30px_rgb(4_12_40/0.6)] sm:flex 2xl:right-[150px]" aria-hidden>
        <div className="hidden w-[270px] shrink-0 border-r border-border p-3 min-[1880px]:block">
          <div className="px-3 pb-3 pt-2 text-[17px] font-extrabold tracking-tight">Inbox</div>
          {list.map((t, i) => (
            <div key={t.id} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5", i === 0 && "bg-accent")}>
              <CustomerAvatar id={t.customerId} size={34} />
              <div className="min-w-0">
                <div className="truncate text-[13.5px] font-bold">{customers.find((c) => c.id === t.customerId)!.name}</div>
                <div className="truncate text-[12.5px] text-muted-foreground">{t.subject}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 border-b border-border px-6 py-4">
            <CustomerAvatar id="c1" size={38} />
            <div className="min-w-0">
              <div className="truncate text-[15px] font-extrabold tracking-tight">Where is my order #AC-10420?</div>
              <div className="text-[12.5px] text-muted-foreground">Olivia Fake Bennett, live chat</div>
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-3 bg-background p-6 pr-[290px] text-[14px] leading-relaxed 2xl:pr-[230px]">
            {tickets[0].messages.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: -18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 + i * 0.22 }}
                className={cn(
                  "w-fit max-w-[92%] rounded-2xl px-4 py-2.5",
                  m.kind === "customer" && "rounded-tl-md border border-border bg-card",
                  m.kind === "agent" && "ml-auto rounded-tr-md bg-primary text-white",
                  m.kind === "note" && "ml-auto rounded-tr-md border border-note-border bg-note text-note-foreground",
                )}
              >
                {m.body}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      {/* Customer side: the live widget */}
      <div className="relative flex flex-col items-center gap-3 text-foreground sm:absolute sm:bottom-0 sm:right-0 sm:items-end">
        <CustomerWidget config={defaultWidgetConfig} open={open} onClose={() => setOpen(false)} className="h-[540px] sm:w-[350px]" />
        <div className="rounded-full ring-4 ring-white">
          <WidgetLauncher config={defaultWidgetConfig} open={open} onClick={() => setOpen((o) => !o)} />
        </div>
      </div>
    </motion.div>
  );
}

export function LandingPage() {
  const scroller = useRef<HTMLDivElement>(null);

  return (
    <div ref={scroller} className="relative h-dvh w-full overflow-y-auto overflow-x-hidden scroll-smooth bg-background text-foreground motion-reduce:scroll-auto">
      <Navbar scroller={scroller} />

      {/* Hero */}
      <section id="top" className="p-2 sm:p-3">
        <div className={cn("grid grid-cols-1 items-center gap-14 overflow-hidden rounded-[28px] bg-hero pb-12 pt-32 text-white sm:rounded-[32px] xl:min-h-[calc(100dvh-24px)] xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-12 xl:pb-10 xl:pt-28", GUTTER)}>
          <div>
            <Fall distance={40}>
              <h1 className="text-balance text-[clamp(2.75rem,4.7vw,6.25rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Support your customers <span className="sm:whitespace-nowrap">where they shop.</span></h1>
            </Fall>
            <Fall i={1} distance={40}>
              <p className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-white/85 2xl:text-[20px]">
                Bluedesk adds a help widget to your website and gives your team one inbox for chat, email, WhatsApp and Instagram, with SLAs, a knowledge base and reports built in.
              </p>
            </Fall>
            <Fall i={2} distance={40} className="mt-9 flex flex-wrap gap-3">
              <Link to="/app/inbox" className="group flex h-14 items-center gap-2 rounded-full bg-white px-7 text-[16px] font-bold text-[#1b49d6] transition-colors hover:bg-blue-50">
                Open dashboard <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link to="/demo" className="flex h-14 items-center rounded-full bg-hero-raised px-7 text-[16px] font-bold text-white transition-colors hover:bg-white/25">Try the widget</Link>
            </Fall>
            <Fall i={3} distance={40} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-medium text-white/85">
              {["Install in 2 minutes", "Works on any website"].map((t) => (
                <span key={t} className="flex items-center gap-2"><Check className="size-4" strokeWidth={3} /> {t}</span>
              ))}
            </Fall>
          </div>
          <HeroScene />
        </div>
      </section>

      {/* Supported channels */}
      <section className={cn("grid grid-cols-2 items-center gap-x-6 gap-y-6 py-10 lg:flex lg:justify-between lg:gap-x-10", GUTTER)}>
        <p className="col-span-2 text-[15px] font-semibold text-muted-foreground">One inbox for every channel</p>
        {CHANNELS.map((c, i) => (
          <Fall key={c.channel} i={i} distance={28} className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card">
              <ChannelIcon channel={c.channel} className="[&>svg]:size-5" />
            </span>
            <span className="text-[clamp(1.05rem,1.4vw,1.5rem)] font-extrabold tracking-tight">{c.label}</span>
          </Fall>
        ))}
      </section>

      {/* Features */}
      <section id="features" className={cn("scroll-mt-24 py-16 lg:py-24", GUTTER)}>
        <Fall className="grid grid-cols-1 gap-5 lg:grid-cols-[7fr_5fr] lg:items-end">
          <h2 className={H2}>Everything your support team needs</h2>
          <p className="max-w-[48ch] text-[18px] leading-relaxed text-muted-foreground lg:justify-self-end">From the first message on your website to the resolution report at the end of the week.</p>
        </Fall>
        <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-12 2xl:gap-5">
          <FeatureCard i={0} className="lg:col-span-7" title="Unified team inbox" text="Chat, email, WhatsApp and Instagram conversations land in one shared inbox with assignment, SLAs and internal notes.">
            <InboxGraphic />
          </FeatureCard>
          <FeatureCard i={1} className="lg:col-span-5" tone="blue" title="Embeddable widget" text="Drop one script tag into your site. Customers search help articles, chat live, or leave a message.">
            <WidgetGraphic />
          </FeatureCard>
          <FeatureCard i={0} className="lg:col-span-4" title="Knowledge base" text="Publish help articles that answer repetitive questions right inside the widget.">
            <KnowledgeGraphic />
          </FeatureCard>
          <FeatureCard i={1} className="lg:col-span-4" title="Automations and SLAs" text="Route tickets by channel or priority and keep first-response targets visible to every agent.">
            <AutomationGraphic />
          </FeatureCard>
          <FeatureCard i={2} className="lg:col-span-4" title="Reports" text="Track first response time, resolution time, CSAT and volume by channel and agent.">
            <ReportsGraphic />
          </FeatureCard>
          <FeatureCard i={0} wide className="lg:col-span-12" title="Customer context" text="See order history, past tickets and tags beside every conversation, so nobody has to ask for an order number twice.">
            <ContextGraphic />
          </FeatureCard>
        </div>
      </section>

      {/* Channels: scroll-driven waterfall */}
      <section id="channels" className="scroll-mt-4 px-2 sm:px-3">
        <div className={cn("grid grid-cols-1 items-center gap-10 rounded-[28px] bg-sidebar-bg pt-16 text-white sm:rounded-[32px] lg:grid-cols-[5fr_7fr] lg:gap-16 lg:py-0", GUTTER)}>
          <Fall>
            <h2 className={H2}>Every conversation falls into one place</h2>
            <p className="mt-6 max-w-[46ch] text-[18px] leading-relaxed text-sidebar-text">Customers write wherever suits them. Your team answers from a single queue, with the channel, the customer and the history already attached.</p>
          </Fall>
          <ConversationFall scroller={scroller} />
        </div>
      </section>

      {/* CTA */}
      <section className="px-2 pt-2 sm:px-3 sm:pt-3">
        <div className={cn("grid grid-cols-1 items-center gap-12 overflow-hidden rounded-[28px] bg-hero py-16 text-white sm:rounded-[32px] lg:grid-cols-[7fr_5fr] lg:py-24", GUTTER)}>
          <Fall>
            <h2 className={H2}>Give every customer a fast, friendly answer</h2>
            <p className="mt-6 max-w-[50ch] text-[18px] leading-relaxed text-white/85">Open the Bluedesk dashboard to explore the inbox, widget builder and reports.</p>
            <Link to="/app/inbox" className="group mt-9 inline-flex h-14 items-center gap-2 rounded-full bg-white px-7 text-[16px] font-bold text-[#1b49d6] transition-colors hover:bg-blue-50">
              Open dashboard <ArrowRight className="size-[18px] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Fall>
          <div className="flex lg:justify-end"><ResolvedGraphic /></div>
        </div>
      </section>

      <footer className={cn("flex flex-col items-center justify-between gap-4 py-10 text-[14px] text-muted-foreground sm:flex-row", GUTTER)}>
        <Logo className="text-foreground" />
        <span>© 2026 Bluedesk</span>
        <div className="flex gap-6 font-semibold">
          <Link to="/demo" className="hover:text-foreground">Widget demo</Link>
          <Link to="/app/inbox" className="hover:text-foreground">Dashboard</Link>
        </div>
      </footer>
    </div>
  );
}
