import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";

const title = "Enskri sou PaWòl — Kenbe pwogrè w";
const description =
  "Kreye yon kont gratis pou konsève nòt ou, tèks ou fini yo ak lang w ap pratike sou PaWòl.";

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
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && session) void navigate({ to: "/" });
  }, [loading, session, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: { display_name: name },
          },
        });
        if (err) throw err;
        if (data.user) {
          await supabase
            .from("profiles")
            .upsert({ id: data.user.id, display_name: name || null });
        }
        if (!data.session) {
          setNotice("Nou voye yon imel konfimasyon ba ou. Tcheke bwat imel ou.");
        }
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Yon erè rive.";
      setError(
        msg.includes("Invalid login")
          ? "Imel oswa modpas la pa bon."
          : msg.includes("already registered")
            ? "Imel sa a gen yon kont deja. Konekte pito."
            : msg.toLowerCase().includes("weak")
              ? "Modpas sa a twò fasil pou devine. Chwazi yon lòt ki pi solid."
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
      setError("Nou pa rive konekte ak Google. Eseye ankò.");
      setBusy(false);
      return;
    }
    if (result.redirected) return;
    void navigate({ to: "/" });
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink p-0 sm:p-3">
      <div className="flex h-dvh w-full max-w-[420px] flex-col overflow-hidden bg-paper shadow-[0_30px_60px_rgba(0,0,0,0.35)] sm:h-[min(94dvh,780px)] sm:rounded-[28px]">
        <header className="bg-ink px-5 py-6 text-paper-2">
          <p className="font-display text-[26px] font-semibold">PaWòl</p>
          <p className="mt-1 text-[13px] text-ink-soft">
            Kreye kont ou pou pwogrè w pa janm pèdi.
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
                }}
                className={`rounded-full px-3 py-2 text-[13.5px] font-semibold transition-colors ${
                  mode === m ? "bg-ink text-paper-2" : "text-ink-2"
                }`}
              >
                {m === "signup" ? "Enskri" : "Konekte"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="grid gap-3">
            {mode === "signup" && (
              <label className="grid gap-1.5">
                <span className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Non w
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  placeholder="Ex: Mirlande"
                  className="rounded-xl border-2 border-line bg-paper-2 px-3.5 py-3 text-[15px] text-ink outline-none focus:border-teal"
                />
              </label>
            )}

            <label className="grid gap-1.5">
              <span className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                Imel
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="non@imel.com"
                className="rounded-xl border-2 border-line bg-paper-2 px-3.5 py-3 text-[15px] text-ink outline-none focus:border-teal"
              />
            </label>

            <label className="grid gap-1.5">
              <span className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                Modpas
              </span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder="Omwen 6 karaktè"
                className="rounded-xl border-2 border-line bg-paper-2 px-3.5 py-3 text-[15px] text-ink outline-none focus:border-teal"
              />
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
              {busy ? "Tann yon ti moman..." : mode === "signup" ? "Kreye kont mwen" : "Konekte"}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-[12px] text-muted-foreground">
            <span className="h-px flex-1 bg-line" />
            oswa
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
            Kontinye ak Google
          </button>

          <p className="mt-5 text-center text-[12px] text-muted-foreground">
            Done ou yo rete prive. Se sèlman ou menm ki wè pwogrè w.
          </p>
        </div>
      </div>
    </div>
  );
}
