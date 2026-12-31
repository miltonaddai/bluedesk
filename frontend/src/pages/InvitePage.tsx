import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { AuthHeading, AuthShell, FormError } from "@/components/AuthShell";
import { ResolvedGraphic } from "@/components/landing/graphics";
import { LoadState } from "@/components/LoadState";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { ApiError, api, messageOf } from "@/lib/api";
import { rememberWorkspace } from "@/lib/lastWorkspace";
import type { Role } from "@/lib/workspace";

const buttonCls = "h-12 w-full rounded-xl text-[15px] font-bold";

export function InvitePage() {
  const { token = "" } = useParams();
  const { user, signOut } = useAccount();
  const navigate = useNavigate();
  const [invite, setInvite] = useState<{ workspaceName: string; email: string; role: Role } | null>(null);
  const [error, setError] = useState<{ message: string; gone: boolean } | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setError(null);
    api<NonNullable<typeof invite>>(`/invites/${encodeURIComponent(token)}`).then(setInvite, (e) => setError({ message: messageOf(e), gone: e instanceof ApiError && e.status === 404 }));
  }, [token]);
  useEffect(load, [load]);

  async function run(action: () => Promise<void>) {
    setFailure(null);
    setSaving(true);
    try {
      await action();
    } catch (err) {
      setFailure(messageOf(err));
    }
    setSaving(false);
  }

  const accept = () =>
    run(async () => {
      const { workspaceId } = await api<{ workspaceId: string }>(`/invites/${encodeURIComponent(token)}/accept`, "POST");
      rememberWorkspace(workspaceId);
      navigate("/app/inbox", { replace: true });
    });

  if (error?.gone) {
    return (
      <AuthShell panel={<ResolvedGraphic />}>
        <AuthHeading title="This invite isn't active">{error.message}</AuthHeading>
        <Button className={`mt-8 ${buttonCls}`} asChild>
          <Link to="/app/inbox">Go to Bluedesk <ArrowRight /></Link>
        </Button>
      </AuthShell>
    );
  }
  if (!invite) return <LoadState error={error?.message ?? null} onRetry={load} />;

  const next = { from: `/invite/${token}`, email: invite.email };
  return (
    <AuthShell panel={<ResolvedGraphic />}>
      <AuthHeading title={`Join ${invite.workspaceName}`}>
        You've been invited as {invite.role === "Supervisor" ? "a" : "an"} {invite.role}, using <span className="wrap-anywhere font-semibold text-foreground">{invite.email}</span>.
      </AuthHeading>
      <div className="mt-8 flex flex-col gap-3">
        {!user ? (
          <>
            <Button className={buttonCls} asChild><Link to="/signup" state={next}>Create an account <ArrowRight /></Link></Button>
            <Button variant="outline" className={buttonCls} asChild><Link to="/login" state={next}>I already have an account</Link></Button>
          </>
        ) : user.email === invite.email ? (
          <Button className={buttonCls} disabled={saving} onClick={accept}>
            Join workspace {saving ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
          </Button>
        ) : (
          <>
            <p className="text-[15px] leading-relaxed">You're signed in as <span className="wrap-anywhere font-semibold">{user.email}</span>. Sign out, then use the invited email to join.</p>
            <Button className={buttonCls} disabled={saving} onClick={() => run(signOut)}>Sign out</Button>
          </>
        )}
      </div>
      {failure && <FormError>{failure}</FormError>}
    </AuthShell>
  );
}
