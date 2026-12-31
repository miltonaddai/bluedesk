import { useRef, type RefObject } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ChannelIcon, CustomerAvatar } from "@/components/bits";
import { customers, tickets, type Ticket } from "@/lib/seedData";
import { cn } from "@/lib/utils";

const COLUMNS = [0, 1, 2].map((c) => tickets.filter((_, i) => i % 3 === c));
/** How far each column falls (px) while the section crosses the screen. */
const TRAVEL = [
  [-520, -40],
  [-300, -120],
  [-600, 0],
] as const;

function Column({ items, progress, travel, className }: { items: Ticket[]; progress: MotionValue<number>; travel: readonly [number, number]; className?: string }) {
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], reduce ? [travel[1], travel[1]] : [travel[0], travel[1]]);
  return (
    <motion.div style={{ y }} className={cn("flex-col gap-4", className)}>
      {items.map((t) => {
        const c = customers.find((x) => x.id === t.customerId)!;
        return (
          <div key={t.id} className="rounded-2xl border border-sidebar-line bg-sidebar-raised p-5 text-white">
            <div className="flex items-center gap-3">
              <CustomerAvatar id={c.id} size={36} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14.5px] font-bold">{c.name}</div>
                <div className="truncate text-[12.5px] text-sidebar-text">{c.location}</div>
              </div>
              <span className="flex size-8 items-center justify-center rounded-lg bg-white">
                <ChannelIcon channel={t.channel} className="dark:text-slate-700 [&>svg]:size-4" />
              </span>
            </div>
            <p className="mt-3 line-clamp-3 text-[14px] leading-relaxed text-blue-50/90">{t.messages[0].body}</p>
          </div>
        );
      })}
    </motion.div>
  );
}

/** Conversation cards that pour down the section at different speeds as the page scrolls. */
export function ConversationFall({ scroller }: { scroller: RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scroller, target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  return (
    <div
      ref={ref}
      aria-hidden
      className="relative h-[560px] overflow-hidden lg:h-[760px]"
      style={{ maskImage: "linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent)" }}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Column items={COLUMNS[0]} progress={progress} travel={TRAVEL[0]} className="flex" />
        <Column items={COLUMNS[1]} progress={progress} travel={TRAVEL[1]} className="hidden sm:flex" />
        <Column items={COLUMNS[2]} progress={progress} travel={TRAVEL[2]} className="hidden xl:flex" />
      </div>
    </div>
  );
}
