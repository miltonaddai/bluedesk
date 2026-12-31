import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/bits";
import { cn } from "@/lib/utils";

/** Form on the left, blue panel on the right (desktop only). Shared by sign-in, sign-up, invites and onboarding. */
export function AuthShell({ corner, panel, children }: { corner?: ReactNode; panel: ReactNode; children: ReactNode }) {
  return (
    <div className="grid h-dvh grid-cols-1 overflow-y-auto bg-background text-foreground lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <div className="flex min-h-full flex-col px-5 py-6 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between gap-4 text-[14px] font-semibold text-muted-foreground">
          <Link to="/" aria-label="Bluedesk home" className="text-foreground"><Logo /></Link>
          {corner}
        </div>
        <div className="m-auto w-full max-w-[460px] py-10">{children}</div>
      </div>
      <div className="hidden p-3 lg:block" aria-hidden>
        <div className="sticky top-3 flex h-[calc(100dvh-24px)] flex-col items-center justify-center overflow-hidden rounded-[32px] bg-hero p-10">{panel}</div>
      </div>
    </div>
  );
}

export function AuthHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h1 className="text-balance text-[clamp(2rem,3.4vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.035em]">{title}</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">{children}</p>
    </>
  );
}

export function TextField({ id, label, hint, error, className, ...props }: ComponentProps<"input"> & { id: string; label: string; hint?: string; error?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex justify-between text-[14px] font-bold">
        {label} {hint && <span className="font-medium text-muted-foreground">{hint}</span>}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn("h-12 w-full rounded-xl border bg-card px-4 text-[15px] outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-ring focus:ring-3 focus:ring-ring/30", error ? "border-destructive" : "border-input", className)}
        {...props}
      />
      {error && <p id={`${id}-error`} className="mt-1.5 text-[13px] font-medium text-danger">{error}</p>}
    </div>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return <p role="alert" className="mt-5 rounded-xl bg-danger-soft px-4 py-3 text-[14px] font-medium text-danger">{children}</p>;
}
