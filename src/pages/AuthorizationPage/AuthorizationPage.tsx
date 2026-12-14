import "./AuthorizationPage.scss";
import { useId, useState, type FormEvent } from "react";
import { EMAIL_RE, FEATURES, type View } from "../../utils/auth.ts";

export interface Credentials {
  email: string;
  password: string;
  remember: boolean;
}

export interface AuthPageProps {
  /** Throw / reject with an Error to show its message above the button. */
  onSignIn: (credentials: Credentials) => void | Promise<void>;
  /** When provided, a "Forgot password?" link and reset view are shown. */
  onForgotPassword?: (email: string) => void | Promise<void>;
}

function AuthPage ({ onSignIn, onForgotPassword }: AuthPageProps) {
  const uid = useId();
  const [view, setView] = useState<View>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const go = (next: View) => {
    setView(next);
    setErrors({});
    setSubmitError(null);
  };

  const validate = (needPassword: boolean) => {
    const e: { email?: string; password?: string } = {};
    if (!email.trim()) e.email = "Enter your email";
    else if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email, like name@example.com";
    if (needPassword && !password) e.password = "Enter your password";
    setErrors(e);
    if (Object.keys(e).length) {
      // wait for the error state to render, then focus the first invalid field
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".auth .is-invalid")?.focus());
    }
    return Object.keys(e).length === 0;
  };

  const run = async (task: () => void | Promise<void>, onDone?: () => void) => {
    setLoading(true);
    setSubmitError(null);
    try {
      await task();
      onDone?.();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const submitSignIn = (ev: FormEvent) => {
    ev.preventDefault();
    if (loading || !validate(true)) return;
    void run(() => onSignIn({ email: email.trim(), password, remember }));
  };

  const submitForgot = (ev: FormEvent) => {
    ev.preventDefault();
    if (loading || !onForgotPassword || !validate(false)) return;
    void run(() => onForgotPassword(email.trim()), () => go("sent"));
  };

  const emailId = `${uid}-email`;
  const pwId = `${uid}-password`;

  return (
    <div className="auth">
      <aside className="auth__brand">
        <div className="auth__logo-row">
          <span className="auth__logo" aria-hidden="true">R</span>
          <span className="auth__name">Return Desk</span>
        </div>

        <div className="auth__pitch">
          <h2 className="auth__headline">Every return, one clear desk.</h2>
          <ul className="auth__list">
            {FEATURES.map((f) => (
              <li key={f}>
                <span className="auth__check" aria-hidden="true">✓</span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <p className="auth__foot">Customer workspace for tax services</p>
      </aside>

      <main className="auth__panel">
        <div className="auth__card">
          {view === "signin" && (
            <form onSubmit={submitSignIn} noValidate aria-busy={loading}>
              <h1 className="auth__title">Welcome back</h1>
              <p className="auth__sub">Sign in to manage your customers and returns.</p>

              <div className="auth__form">
                <div className="field">
                  <label className="field__label" htmlFor={emailId}>Email</label>
                  <input
                    id={emailId}
                    className={`input ${errors.email ? "is-invalid" : ""}`}
                    type="email"
                    autoComplete="username"
                    autoFocus
                    placeholder="name@example.com"
                    value={email}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? `${emailId}-err` : undefined}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {errors.email && <span className="field__error" id={`${emailId}-err`}>{errors.email}</span>}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor={pwId}>Password</label>
                  <div className="auth__pw">
                    <input
                      id={pwId}
                      className={`input ${errors.password ? "is-invalid" : ""}`}
                      type={showPw ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Your password"
                      value={password}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? `${pwId}-err` : undefined}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button type="button" className="auth__toggle" aria-pressed={showPw}
                            onClick={() => setShowPw((s) => !s)}>
                      {showPw ? "Hide" : "Show"}
                    </button>
                  </div>
                  {errors.password && <span className="field__error" id={`${pwId}-err`}>{errors.password}</span>}
                </div>

                <div className="auth__row">
                  <label className="auth__check-label">
                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)}/>
                    Keep me signed in
                  </label>
                  {onForgotPassword && (
                    <button type="button" className="auth__link" onClick={() => go("forgot")}>
                      Forgot password?
                    </button>
                  )}
                </div>

                {submitError && <div className="auth__alert" role="alert">{submitError}</div>}

                <button type="submit" className="btn btn--primary auth__submit" disabled={loading}>
                  {loading && <span className="auth__spinner" aria-hidden="true"/>}
                  {loading ? "Signing in…" : "Sign in"}
                </button>
              </div>
            </form>
          )}

          {view === "forgot" && (
            <form onSubmit={submitForgot} noValidate aria-busy={loading}>
              <h1 className="auth__title">Reset your password</h1>
              <p className="auth__sub">Enter your email and we'll send you a link to set a new password.</p>

              <div className="auth__form">
                <div className="field">
                  <label className="field__label" htmlFor={emailId}>Email</label>
                  <input
                    id={emailId}
                    className={`input ${errors.email ? "is-invalid" : ""}`}
                    type="email"
                    autoComplete="email"
                    autoFocus
                    placeholder="name@example.com"
                    value={email}
                    aria-invalid={Boolean(errors.email)}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {errors.email && <span className="field__error">{errors.email}</span>}
                </div>

                {submitError && <div className="auth__alert" role="alert">{submitError}</div>}

                <button type="submit" className="btn btn--primary auth__submit" disabled={loading}>
                  {loading && <span className="auth__spinner" aria-hidden="true"/>}
                  {loading ? "Sending…" : "Send reset link"}
                </button>
                <button type="button" className="auth__link auth__link--center" onClick={() => go("signin")}>
                  ← Back to sign in
                </button>
              </div>
            </form>
          )}

          {view === "sent" && (
            <div className="auth__done" role="status">
              <span className="auth__done-icon" aria-hidden="true">✉</span>
              <h1 className="auth__title">Check your email</h1>
              <p className="auth__sub">
                If <strong>{email.trim()}</strong> has an account, a reset link is on its way.
              </p>
              <button type="button" className="btn auth__submit" onClick={() => go("signin")}>
                Back to sign in
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default AuthPage;
