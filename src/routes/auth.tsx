import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";
import {
  collectErrors,
  signInSchema,
  signUpSchema,
  type FieldErrors,
} from "@/lib/pawol/validation";


const title = "Sign up for PaWòl — Keep your progress";
const description =
  "Create a free account to keep your scores, finished texts and level on PaWòl.";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { session, loading } = useAuth();
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});


  useEffect(() => {
    if (!loading && session) void navigate({ to: "/" });
  }, [loading, session, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const parsed =
      mode === "signup"
        ? signUpSchema.safeParse({ firstName, lastName, email, password })
        : signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(collectErrors(parsed.error));
      return;
    }
    setFieldErrors({});
    const clean = parsed.data;

    setBusy(true);
    try {
      if (mode === "signup" && "firstName" in clean && "lastName" in clean) {
        const { data, error: err } = await supabase.auth.signUp({
          email: clean.email,
          password: clean.password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: {
              first_name: clean.firstName,
              last_name: clean.lastName,
              display_name: `${clean.firstName} ${clean.lastName}`,
            },
          },
        });
        if (err) throw err;
        if (!data.session) {
          setSentTo(clean.email);
        }
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: clean.email,
          password: clean.password,
        });
        if (err) throw err;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setError(
        msg.includes("Invalid login")
          ? "Wrong email or password."
          : msg.toLowerCase().includes("invalid") && msg.toLowerCase().includes("email")
            ? "That email address is not valid."
            : msg.includes("already registered")
              ? "This email already has an account. Please sign in instead."
              : msg.toLowerCase().includes("weak")
                ? "That password is too easy to guess. Please choose a stronger one."
                : msg,
      );
    } finally {
      setBusy(false);
    }
  };


  const google = async () => {
    setError(null);
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setError("We could not sign you in with Google. Please try again.");
      setBusy(false);
      return;
    }
    if (result.redirected) return;
    void navigate({ to: "/" });
  };

  if (sentTo) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-ink p-0 sm:p-3">
        <div className="flex h-dvh w-full max-w-[420px] flex-col items-center justify-center gap-4 bg-paper px-6 text-center shadow-[0_30px_60px_rgba(0,0,0,0.35)] sm:h-[min(94dvh,780px)] sm:rounded-[28px]">
          <div className="flex size-16 items-center justify-center rounded-full bg-teal/10 text-[30px]">
            ✉️
          </div>
          <h1 className="font-display text-[24px] font-semibold text-ink">Check your email</h1>
          <p className="text-[14.5px] leading-relaxed text-ink-2">
            We sent a confirmation link to <span className="font-semibold">{sentTo}</span>. Open it
            to activate your account, then come back and sign in.
          </p>
          <p className="text-[12.5px] text-muted-foreground">
            Nothing in your inbox? Wait a minute and look in your spam folder.
          </p>
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              setMode("login");
              setPassword("");
            }}
            className="mt-2 w-full rounded-xl bg-teal px-3 py-3.5 text-[15px] font-semibold text-primary-foreground"
          >
            Back to sign in
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink p-0 sm:p-3">
      <div className="flex h-dvh w-full max-w-[420px] flex-col overflow-hidden bg-paper shadow-[0_30px_60px_rgba(0,0,0,0.35)] sm:h-[min(94dvh,780px)] sm:rounded-[28px]">
        <header className="bg-ink px-5 py-6 text-paper-2">
          <p className="font-display text-[26px] font-semibold">PaWòl</p>
          <p className="mt-1 text-[13px] text-ink-soft">
            Create your account so your progress is never lost.
          </p>
        </header>

        <div className="scroll-soft flex-1 overflow-y-auto px-5 py-5">
          <div className="mb-4 grid grid-cols-2 gap-1 rounded-full border border-line bg-paper-2 p-1">
            {(["signup", "login"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError(null);
                  setNotice(null);
                  setFieldErrors({});
                }}
                className={`rounded-full px-3 py-2 text-[13.5px] font-semibold transition-colors ${
                  mode === m ? "bg-ink text-paper-2" : "text-ink-2"
                }`}
              >
                {m === "signup" ? "Sign up" : "Sign in"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} noValidate className="grid gap-3">
            {mode === "signup" && (
              <div className="grid grid-cols-2 gap-3">
                <label className="grid min-w-0 gap-1.5">

                  <span className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                    First name
                  </span>
                  <input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="given-name"
                    maxLength={60}
                    aria-invalid={!!fieldErrors.firstName}
                    placeholder="e.g. Mirlande"
                    className={`w-full min-w-0 rounded-xl border-2 bg-paper-2 px-3.5 py-3 text-[15px] text-ink outline-none transition-colors focus:border-teal ${
                      fieldErrors.firstName ? "border-signal" : "border-line"
                    }`}

                  />
                  {fieldErrors.firstName && (
                    <span className="text-[12.5px] text-signal">{fieldErrors.firstName}</span>
                  )}
                </label>
                <label className="grid min-w-0 gap-1.5">
                  <span className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Last name
                  </span>
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    autoComplete="family-name"
                    maxLength={60}
                    aria-invalid={!!fieldErrors.lastName}
                    placeholder="e.g. Pierre"
                    className={`w-full min-w-0 rounded-xl border-2 bg-paper-2 px-3.5 py-3 text-[15px] text-ink outline-none transition-colors focus:border-teal ${
                      fieldErrors.lastName ? "border-signal" : "border-line"
                    }`}

                  />
                  {fieldErrors.lastName && (
                    <span className="text-[12.5px] text-signal">{fieldErrors.lastName}</span>
                  )}
                </label>
              </div>
            )}

            <label className="grid gap-1.5">
              <span className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                Email
              </span>
              <input
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                maxLength={254}
                aria-invalid={!!fieldErrors.email}
                placeholder="name@email.com"
                className={`rounded-xl border-2 bg-paper-2 px-3.5 py-3 text-[15px] text-ink outline-none focus:border-teal ${
                  fieldErrors.email ? "border-signal" : "border-line"
                }`}
              />
              {fieldErrors.email && (
                <span className="text-[12.5px] text-signal">{fieldErrors.email}</span>
              )}
            </label>

            <label className="grid gap-1.5">
              <span className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                Password
              </span>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  maxLength={72}
                  aria-invalid={!!fieldErrors.password}
                  placeholder="8+ characters, letters and numbers"
                  className={`w-full rounded-xl border-2 bg-paper-2 px-3.5 py-3 pr-16 text-[15px] text-ink outline-none focus:border-teal ${
                    fieldErrors.password ? "border-signal" : "border-line"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-2 my-auto h-8 rounded-lg px-2 text-[12px] font-semibold uppercase tracking-wide text-teal-dark"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="text-[12.5px] text-signal">{fieldErrors.password}</span>
              )}
            </label>


            {error && (
              <p className="rounded-xl border-l-[3px] border-signal bg-paper-2 px-3 py-2 text-[13px] text-signal">
                {error}
              </p>
            )}
            {notice && (
              <p className="rounded-xl border-l-[3px] border-teal bg-paper-2 px-3 py-2 text-[13px] text-teal-dark">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-1 rounded-xl bg-teal px-3 py-3.5 text-[15px] font-semibold text-primary-foreground disabled:opacity-60"
            >
              {busy ? "One moment..." : mode === "signup" ? "Create my account" : "Sign in"}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-[12px] text-muted-foreground">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={google}
            disabled={busy}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border-2 border-line bg-paper-2 px-3 py-3.5 text-[15px] font-semibold text-ink disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z"
              />
              <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1z" />
              <path
                fill="#EA4335"
                d="M12 4.8c1.8 0 3.3.6 4.5 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
              />
            </svg>
            Continue with Google
          </button>

          <p className="mt-5 text-center text-[12px] text-muted-foreground">
            Your data stays private. Only you can see your progress.
          </p>
        </div>
      </div>
    </div>
  );
}
