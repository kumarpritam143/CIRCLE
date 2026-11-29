import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Compass,
  Eye,
  EyeOff,
  Globe2,
  Heart,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "../context/useAuth";

type AuthMode = "login" | "register";

const features = [
  {
    icon: Compass,
    title: "Meet beyond the scroll",
    description: "Find people through shared interests and the places you call home.",
  },
  {
    icon: CalendarDays,
    title: "Make plans happen",
    description: "Turn a good conversation into a cafe visit, a walk, or a new adventure.",
  },
  {
    icon: MessageCircle,
    title: "Keep the connection",
    description: "Share moments and stay in touch with the people you meet.",
  },
];

export default function AuthScreen() {
  const {
    status,
    error,
    signIn,
    signInWithEmail,
    registerWithEmail,
    sendPasswordReset,
    retry,
  } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const busy = status === "loading";

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setLocalError(null);
    setResetSent(false);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);
    setResetSent(false);

    if (mode === "register") {
      if (password !== confirmPassword) {
        setLocalError("Your passwords do not match.");
        return;
      }
      await registerWithEmail(displayName, email, password);
      return;
    }

    await signInWithEmail(email, password);
  };

  const requestPasswordReset = async () => {
    setLocalError(null);
    setResetSent(false);
    if (!email.trim()) {
      setLocalError("Enter your email address first, and we’ll send you a reset link.");
      return;
    }
    setSendingReset(true);
    const sent = await sendPasswordReset(email);
    setResetSent(sent);
    setSendingReset(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#090811] text-white">
      <div className="pointer-events-none absolute -left-44 -top-40 h-[32rem] w-[32rem] rounded-full bg-violet-700/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 right-0 h-[34rem] w-[34rem] rounded-full bg-cyan-700/10 blur-[130px]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_82%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-[1440px] flex-col px-5 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between py-6 sm:py-8">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 text-xl font-black shadow-lg shadow-purple-900/40">
              C
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-[0.12em]">CIRCLE<span className="text-purple-400">.</span></p>
              <p className="text-[10px] tracking-[0.18em] text-gray-500">YOUR PEOPLE. YOUR WORLD.</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-gray-400 sm:flex">
            <ShieldCheck size={15} className="text-emerald-300" />
            A safer space to connect
          </div>
        </header>

        <main className="grid flex-1 items-center gap-10 pb-10 pt-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(400px,0.92fr)] lg:gap-16 lg:pb-16 lg:pt-8">
          <section className="mx-auto w-full max-w-2xl lg:mx-0">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-400/[0.07] px-3.5 py-2 text-xs font-medium text-purple-200">
              <Sparkles size={14} />
              A more human kind of social network
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Find your people.
              <span className="mt-1 block bg-gradient-to-r from-violet-300 via-purple-300 to-cyan-300 bg-clip-text text-transparent">
                Make life feel bigger.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
              CIRCLE helps you turn shared interests into real conversations,
              local plans and the kind of connections that make a city feel like home.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => (
                <article key={title} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 backdrop-blur-sm">
                  <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-purple-500/10 text-purple-300">
                    <Icon size={19} />
                  </div>
                  <h2 className="text-sm font-semibold">{title}</h2>
                  <p className="mt-2 text-xs leading-5 text-gray-500">{description}</p>
                </article>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-gray-500">
              <span className="inline-flex items-center gap-2"><Users size={15} className="text-purple-300" />Start with what you love</span>
              <span className="inline-flex items-center gap-2"><Heart size={15} className="text-pink-300" />Build genuine connections</span>
            </div>
          </section>

          <section className="mx-auto w-full max-w-[480px]">
            <div className="rounded-[28px] border border-white/[0.1] bg-[#12111b]/90 p-5 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-8">
              <div className="mb-6">
                <p className="text-xs font-semibold tracking-[0.18em] text-purple-300">
                  {mode === "login" ? "WELCOME BACK" : "YOUR CIRCLE STARTS HERE"}
                </p>
                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                  {mode === "login" ? "Sign in to CIRCLE" : "Create your account"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-400">
                  {mode === "login"
                    ? "Pick up where your next connection begins."
                    : "A few details, then you’re ready to meet your people."}
                </p>
              </div>

              <div className="mb-5 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-black/20 p-1">
                {(["login", "register"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => changeMode(option)}
                    aria-pressed={mode === option}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      mode === option ? "bg-white/[0.09] text-white shadow-sm" : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    {option === "login" ? "Sign in" : "Create account"}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => void signIn()}
                disabled={busy}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3.5 text-sm font-semibold transition hover:border-white/25 hover:bg-white/[0.08] disabled:cursor-wait disabled:opacity-60"
              >
                <Globe2 size={18} className="text-cyan-300" />
                Continue with Google
              </button>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-white/[0.08]" />
                <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-gray-600">or use email</span>
                <span className="h-px flex-1 bg-white/[0.08]" />
              </div>

              <form onSubmit={(event) => void submit(event)} className="space-y-4">
                {mode === "register" && (
                  <label htmlFor="auth-name" className="block text-xs font-medium text-gray-300">
                    Your name
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      required
                      minLength={2}
                      maxLength={100}
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      placeholder="How should people know you?"
                      className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/70 focus:ring-4 focus:ring-purple-500/10"
                    />
                  </label>
                )}

                <label htmlFor="auth-email" className="block text-xs font-medium text-gray-300">
                  Email address
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setResetSent(false);
                    }}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/70 focus:ring-4 focus:ring-purple-500/10"
                  />
                </label>

                <label htmlFor="auth-password" className="block text-xs font-medium text-gray-300">
                  Password
                  <span className="relative mt-2 block">
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      required
                      minLength={6}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/70 focus:ring-4 focus:ring-purple-500/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-500 hover:text-gray-200"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </span>
                </label>

                {mode === "register" && (
                  <label htmlFor="auth-confirm-password" className="block text-xs font-medium text-gray-300">
                    Confirm password
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Enter your password again"
                      className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-purple-400/70 focus:ring-4 focus:ring-purple-500/10"
                    />
                  </label>
                )}

                {mode === "login" && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => void requestPasswordReset()}
                      disabled={sendingReset}
                      className="text-xs font-medium text-purple-300 hover:text-purple-200 disabled:opacity-50"
                    >
                      {sendingReset ? "Sending reset link…" : "Forgot password?"}
                    </button>
                  </div>
                )}

                {(localError || error) && (
                  <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-3.5 py-3 text-xs leading-5 text-rose-200">
                    {localError || error}
                  </p>
                )}
                {resetSent && (
                  <p role="status" className="flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-3.5 py-3 text-xs leading-5 text-emerald-200">
                    <Check size={15} className="mt-0.5 shrink-0" />
                    Password reset instructions have been sent to your email.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 px-4 py-3.5 text-sm font-bold shadow-lg shadow-purple-950/30 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
                >
                  {busy ? "Please wait…" : mode === "login" ? "Sign in with email" : "Create account"}
                  {!busy && <ArrowRight size={17} className="transition group-hover:translate-x-0.5" />}
                </button>
              </form>

              {status === "error" && (
                <button
                  type="button"
                  onClick={() => void retry()}
                  className="mt-4 w-full rounded-xl border border-amber-300/20 bg-amber-300/[0.05] px-4 py-3 text-xs font-medium text-amber-200 hover:bg-amber-300/10"
                >
                  Already signed in? Retry your secure connection
                </button>
              )}

              <p className="mt-5 text-center text-xs text-gray-500">
                {mode === "login" ? "New to CIRCLE?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => changeMode(mode === "login" ? "register" : "login")}
                  className="font-semibold text-purple-300 hover:text-purple-200"
                >
                  {mode === "login" ? "Create an account" : "Sign in"}
                </button>
              </p>
              <p className="mt-5 border-t border-white/[0.07] pt-4 text-center text-[10px] leading-5 text-gray-600">
                Your account is protected by Firebase Authentication. Your CIRCLE begins with you.
              </p>
            </div>
          </section>
        </main>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-white/[0.07] py-5 text-[11px] text-gray-600 sm:flex-row">
          <span>© 2026 CIRCLE · Made for meaningful connections</span>
          <span className="inline-flex items-center gap-1.5"><Sparkles size={13} className="text-purple-400" />Meet. Connect. Belong.</span>
        </footer>
      </div>
    </div>
  );
}
