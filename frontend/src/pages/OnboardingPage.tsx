import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { AuthHeading, AuthShell, FormError, TextField } from "@/components/AuthShell";
import { Avatar, ChannelIcon } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { ApiError, messageOf } from "@/lib/api";
import type { Channel } from "@/lib/seedData";
import { cn, initialsOf } from "@/lib/utils";
import { useWorkspaces, type NewWorkspace } from "@/lib/workspace";

const CHANNELS: Array<{ id: Channel; label: string }> = [
  { id: "chat", label: "Live chat" },
  { id: "email", label: "Email" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "instagram", label: "Instagram" },
];

export function OnboardingPage() {
  const { user, signOut } = useAccount();
  const { workspaces, current, select, create } = useWorkspaces();
  const navigate = useNavigate();
  const [form, setForm] = useState<NewWorkspace>({ name: "", website: "", channels: ["chat", "email"] });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const sample = workspaces.find((w) => w.isSample);

  function set<K extends keyof NewWorkspace>(key: K, value: NewWorkspace[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFailure(null);
    setSaving(true);
    try {
      await create(form);
      navigate("/app/inbox", { replace: true });
    } catch (err) {
      setSaving(false);
      const fields = err instanceof ApiError ? err.fields : {};
      setErrors(fields);
      if (Object.keys(fields).length === 0) setFailure(messageOf(err));
    }
  }

  return (
    <AuthShell
      corner={
        current ? (
          <Link to="/app/inbox" className="truncate hover:text-foreground">Back to {current.name}</Link>
        ) : (
          <button type="button" className="hover:text-foreground" onClick={() => signOut().catch((e) => setFailure(messageOf(e)))}>Sign out</button>
        )
      }
      panel={
        // Fills in as the form does
        <div className="w-full max-w-[380px] rounded-3xl bg-card p-7 text-foreground shadow-[0_40px_80px_-30px_rgb(4_12_40/0.6)]">
          <div className="flex items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-[19px] font-extrabold text-white">{initialsOf(form.name) || "?"}</span>
            <div className="min-w-0">
              <div className={cn("truncate text-[20px] font-extrabold tracking-tight", !form.name.trim() && "text-muted-foreground")}>{form.name.trim() || "Your workspace"}</div>
              <div className="truncate text-[14px] text-muted-foreground">{form.website.trim() || "yourstore.com"}</div>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3 rounded-2xl bg-muted p-3.5">
            <Avatar name={user?.name ?? ""} size={38} />
            <div className="min-w-0">
              <div className="truncate text-[14.5px] font-bold">{user?.name}</div>
              <div className="text-[13px] text-muted-foreground">Admin</div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {CHANNELS.filter((c) => form.channels.includes(c.id)).map((c) => (
              <motion.span key={c.id} initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} className="flex h-10 items-center gap-2 rounded-xl border border-border px-3 text-[13.5px] font-semibold">
                <ChannelIcon channel={c.id} /> {c.label}
              </motion.span>
            ))}
          </div>
        </div>
      }
    >
      <form onSubmit={submit} noValidate>
        <AuthHeading title="Create your workspace">You'll be its admin, and you can invite your team once it's ready.</AuthHeading>
        <div className="mt-8 flex flex-col gap-5">
          <TextField id="name" label="Workspace name" value={form.name} error={errors.name} onChange={(e) => set("name", e.target.value)} autoFocus autoComplete="organization" placeholder="Your business name" maxLength={60} />
          <TextField id="website" label="Website" hint="Optional" value={form.website} error={errors.website} onChange={(e) => set("website", e.target.value)} inputMode="url" placeholder="yourstore.com" maxLength={200} />
          <fieldset aria-describedby={errors.channels ? "channels-error" : undefined}>
            <legend className="mb-2 text-[14px] font-bold">Where do customers contact you?</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {CHANNELS.map((c) => {
                const on = form.channels.includes(c.id);
                return (
                  <label key={c.id} className={cn("relative flex h-14 cursor-pointer items-center gap-2.5 rounded-xl border bg-card px-3.5 text-[14px] font-bold transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/40", on ? "border-primary bg-accent" : "border-input hover:bg-muted")}>
                    <input type="checkbox" className="sr-only" checked={on} onChange={() => set("channels", on ? form.channels.filter((x) => x !== c.id) : [...form.channels, c.id])} />
                    <ChannelIcon channel={c.id} className="[&>svg]:size-[18px]" />
                    <span className="min-w-0 flex-1 truncate">{c.label}</span>
                    {on && <Check className="size-4 shrink-0 text-primary" strokeWidth={3} />}
                  </label>
                );
              })}
            </div>
            {errors.channels && <p id="channels-error" className="mt-1.5 text-[13px] font-medium text-danger">{errors.channels}</p>}
          </fieldset>
        </div>
        {failure && <FormError>{failure}</FormError>}
        <Button type="submit" className="mt-8 h-12 w-full rounded-xl text-[15px] font-bold" disabled={saving}>
          Create workspace {saving ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
        </Button>
        {sample && !current?.isSample && (
          <p className="mt-6 text-center text-[14px] text-muted-foreground">
            Just looking around?{" "}
            <button type="button" className="font-bold text-primary hover:underline" onClick={() => { select(sample.id); navigate("/app/inbox"); }}>Open {sample.name}</button>
          </p>
        )}
      </form>
    </AuthShell>
  );
}
