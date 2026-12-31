import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { AuthHeading, AuthShell, FormError, TextField } from "@/components/AuthShell";
import { ResolvedGraphic } from "@/components/landing/graphics";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { ApiError, messageOf } from "@/lib/api";

export function AuthPage({ mode }: { mode: "signup" | "login" }) {
  const { user, signUp, signIn } = useAccount();
  // Set when someone was sent here on the way to another page, such as an invite
  const state = useLocation().state as { from?: string; email?: string } | null;
  const [form, setForm] = useState({ name: "", email: state?.email ?? "", password: "" });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const signup = mode === "signup";

  if (user) return <Navigate to={state?.from ?? "/app/inbox"} replace />;

  const field = (key: keyof typeof form) => ({
    id: key,
    value: form[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
      setErrors((x) => ({ ...x, [key]: undefined }));
    },
  });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFailure(null);
    setSaving(true);
    try {
      await (signup ? signUp(form) : signIn(form));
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
        <Link to={signup ? "/login" : "/signup"} state={state} className="text-right hover:text-foreground">
          {signup ? "Have an account? " : "New here? "}
          <span className="font-bold text-primary">{signup ? "Sign in" : "Create an account"}</span>
        </Link>
      }
      panel={<ResolvedGraphic />}
    >
      <form onSubmit={submit} noValidate>
        <AuthHeading title={signup ? "Create your account" : "Welcome back"}>{signup ? "One account works across every workspace you join." : "Sign in to pick up where you left off."}</AuthHeading>
        <div className="mt-8 flex flex-col gap-5">
          {signup && <TextField {...field("name")} label="Your name" autoFocus autoComplete="name" maxLength={80} />}
          <TextField {...field("email")} label="Work email" type="email" autoFocus={!signup} autoComplete="email" maxLength={254} />
          <TextField {...field("password")} label="Password" hint={signup ? "At least 8 characters" : undefined} type="password" autoComplete={signup ? "new-password" : "current-password"} maxLength={200} />
        </div>
        {failure && <FormError>{failure}</FormError>}
        <Button type="submit" className="mt-8 h-12 w-full rounded-xl text-[15px] font-bold" disabled={saving}>
          {signup ? "Create account" : "Sign in"}
          {saving ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
        </Button>
      </form>
    </AuthShell>
  );
}
