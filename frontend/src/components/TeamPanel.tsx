import { useState, type FormEvent } from "react";
import { Check, Copy, LoaderCircle, Mail, Plus } from "lucide-react";
import { FormError, TextField } from "@/components/AuthShell";
import { Avatar, selectCls } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAccount } from "@/lib/account";
import { ApiError, messageOf } from "@/lib/api";
import type { Agent } from "@/lib/seedData";
import { cn } from "@/lib/utils";
import { useWorkspaceData, useWorkspaces, type Role } from "@/lib/workspace";

const ROLES: Role[] = ["Admin", "Supervisor", "Agent"];

function InviteForm({ onDone }: { onDone: () => void }) {
  const { invite } = useWorkspaces();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Agent");
  const [error, setError] = useState<string>();
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [link, setLink] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFailure(null);
    setSaving(true);
    try {
      setLink(await invite(email, role));
    } catch (err) {
      const field = err instanceof ApiError ? err.fields.email : undefined;
      setError(field);
      if (!field) setFailure(messageOf(err));
    }
    setSaving(false);
  }

  if (link) return <InviteLink email={email} link={link} onDone={onDone} />;
  return (
    <form onSubmit={submit} noValidate>
      <DialogTitle className="text-[22px] font-extrabold tracking-tight">Invite a teammate</DialogTitle>
      <DialogDescription className="mt-1.5 text-[14px]">You'll get a link to send them. They join with their own account.</DialogDescription>
      <div className="mt-6 flex flex-col gap-5">
        <TextField id="invite-email" label="Email" type="email" autoFocus autoComplete="off" maxLength={254} value={email} error={error} onChange={(e) => { setEmail(e.target.value); setError(undefined); }} />
        <div>
          <label htmlFor="invite-role" className="mb-2 block text-[14px] font-bold">Role</label>
          <select id="invite-role" value={role} onChange={(e) => setRole(e.target.value as Role)} className={cn(selectCls, "h-12 w-full rounded-xl px-4 text-[15px]")}>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
          <p className="mt-2 text-[13px] text-muted-foreground">{role === "Admin" ? "Can invite and remove people and change roles." : "Can work in the workspace, but can't manage the team."}</p>
        </div>
      </div>
      {failure && <FormError>{failure}</FormError>}
      <Button type="submit" className="mt-6 h-12 w-full rounded-xl text-[15px] font-bold" disabled={saving}>
        Create invite link {saving && <LoaderCircle className="animate-spin" />}
      </Button>
    </form>
  );
}

function InviteLink({ email, link, onDone }: { email: string; link: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="min-w-0">
      <DialogTitle className="text-[22px] font-extrabold tracking-tight">Send this link</DialogTitle>
      <DialogDescription className="mt-1.5 text-[14px]">Only <span className="wrap-anywhere font-semibold text-foreground">{email}</span> can use it. It works once, expires in 7 days and won't be shown again.</DialogDescription>
      <input readOnly aria-label="Invite link" value={link} onFocus={(e) => e.target.select()} className="mt-6 h-12 w-full rounded-xl border border-input bg-muted px-4 font-mono text-[13px] outline-none focus:border-ring focus:ring-3 focus:ring-ring/30" />
      <div className="mt-4 flex gap-2.5">
        <Button className="h-12 flex-1 rounded-xl text-[15px] font-bold" onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true), () => setCopied(false))}>
          {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy link"}
        </Button>
        <Button variant="outline" className="h-12 rounded-xl px-5" onClick={onDone}>Done</Button>
      </div>
    </div>
  );
}

export function TeamPanel() {
  const { user } = useAccount();
  const { workspace, agents } = useWorkspaceData();
  const { invite, cancelInvite, setRole, removeMember } = useWorkspaces();
  const isAdmin = workspace.role === "Admin";
  const [dialog, setDialog] = useState<null | { kind: "invite" } | { kind: "link"; email: string; link: string } | { kind: "remove"; member: Agent }>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>) {
    setError(null);
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(messageOf(err));
    }
    setBusy(false);
  }

  const leaving = dialog?.kind === "remove" && dialog.member.id === user?.id;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
        <div>
          <div className="text-sm font-semibold">Team members</div>
          <div className="text-[12px] text-muted-foreground">
            {workspace.isSample ? "This is a sample team. Create your own workspace to invite people." : `${agents.length} ${agents.length === 1 ? "member" : "members"}`}
          </div>
        </div>
        {isAdmin && <Button size="sm" onClick={() => setDialog({ kind: "invite" })}><Plus data-icon="inline-start" /> Invite member</Button>}
      </div>
      {error && !dialog && <p role="alert" className="border-b border-border bg-danger-soft px-4 py-3 text-[13px] font-medium text-danger">{error}</p>}

      {agents.map((a) => {
        const self = a.id === user?.id;
        return (
          <div key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-4 py-3 last:border-0">
            <Avatar name={a.name} color={a.color} size={34} />
            <div className={cn("min-w-0 flex-1", isAdmin && "basis-[calc(100%-60px)] sm:basis-0")}>
              <div className="truncate text-[13px] font-medium">{a.name} {self && <span className="text-muted-foreground">(you)</span>}</div>
              <div className="truncate text-[12px] text-muted-foreground">{a.email}</div>
            </div>
            {isAdmin ? (
              <select value={a.role} disabled={busy} onChange={(e) => { const role = e.target.value as Role; void run(() => setRole(a.id, role)); }} className={cn(selectCls, "ml-[46px] h-8 w-[118px] text-[12.5px] sm:ml-0")} aria-label={`Role for ${a.name}`}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            ) : (
              <span className="text-[12.5px] text-muted-foreground">{a.role}</span>
            )}
            {!workspace.isSample && (isAdmin || self) && (
              <Button size="sm" variant="ghost" className="w-[72px] text-muted-foreground" disabled={busy} aria-label={self ? "Leave workspace" : `Remove ${a.name}`} onClick={() => { setError(null); setDialog({ kind: "remove", member: a }); }}>
                {self ? "Leave" : "Remove"}
              </Button>
            )}
          </div>
        );
      })}

      {workspace.invites.length > 0 && (
        <>
          <div className="border-y border-border bg-muted/60 px-4 py-2 text-[12px] font-semibold text-muted-foreground">Waiting to join</div>
          {workspace.invites.map((i) => {
            const expired = new Date(i.expiresAt) <= new Date();
            return (
              <div key={i.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border px-4 py-3 last:border-0">
                <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"><Mail className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium">{i.email}</div>
                  <div className="text-[12px] text-muted-foreground">{i.role} · {expired ? "Link expired" : `Link expires ${new Date(i.expiresAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`}</div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => run(async () => { const link = await invite(i.email, i.role); setDialog({ kind: "link", email: i.email, link }); })}>New link</Button>
                  <Button size="sm" variant="ghost" className="text-muted-foreground" disabled={busy} aria-label={`Cancel invite for ${i.email}`} onClick={() => run(() => cancelInvite(i.id))}>Cancel</Button>
                </div>
              </div>
            );
          })}
        </>
      )}

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="rounded-2xl p-6 sm:max-w-md">
          {dialog?.kind === "invite" && <InviteForm onDone={() => setDialog(null)} />}
          {dialog?.kind === "link" && <InviteLink email={dialog.email} link={dialog.link} onDone={() => setDialog(null)} />}
          {dialog?.kind === "remove" && (
            <div>
              <DialogTitle className="text-[22px] font-extrabold tracking-tight">{leaving ? `Leave ${workspace.name}?` : `Remove ${dialog.member.name}?`}</DialogTitle>
              <DialogDescription className="mt-1.5 text-[14px]">{leaving ? "You'll" : "They'll"} lose access straight away. An admin can send a new invite later.</DialogDescription>
              {error && <FormError>{error}</FormError>}
              <div className="mt-6 flex justify-end gap-2.5">
                <Button variant="outline" size="lg" onClick={() => { setError(null); setDialog(null); }}>Cancel</Button>
                <Button variant="destructive" size="lg" disabled={busy} onClick={() => run(async () => { await removeMember(dialog.member.id); setDialog(null); })}>{leaving ? "Leave workspace" : "Remove"}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
