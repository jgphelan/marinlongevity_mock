import { useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Fetch profile to determine role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profile?.role === "admin") {
      window.location.href = "/admin";
    } else {
      window.location.href = "/portal";
    }
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <div style={styles.logoRow}>
          <span style={styles.logoMark}>H</span>
          <span style={styles.logoText}>Hengistbury</span>
        </div>
        <h1 style={styles.title}>Investor Login</h1>
        <p style={styles.subtitle}>
          Access your quarterly letters, news, and fund documentation.
        </p>

        {error && <div className="message message-error">{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: "100%" }}>
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <p style={styles.footer}>
          <a href="/" style={styles.link}>Back to public site</a>
        </p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#0f1d2f",
    padding: "2rem",
  },
  card: {
    background: "#fff",
    borderRadius: "8px",
    padding: "2.5rem",
    width: "100%",
    maxWidth: "420px",
    boxShadow: "0 8px 24px rgba(15,29,47,0.2)",
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    marginBottom: "1.5rem",
  },
  logoMark: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "36px",
    height: "36px",
    background: "#c9a84c",
    color: "#0f1d2f",
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "1.25rem",
    fontWeight: 600,
    borderRadius: "4px",
  },
  logoText: {
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "1.25rem",
    fontWeight: 500,
    color: "#0f1d2f",
  },
  title: {
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "1.75rem",
    fontWeight: 500,
    marginBottom: "0.5rem",
    color: "#0f1d2f",
  },
  subtitle: {
    fontSize: "0.9375rem",
    color: "#6b6560",
    marginBottom: "1.5rem",
    lineHeight: 1.5,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
  },
  footer: {
    textAlign: "center",
    marginTop: "1.5rem",
    fontSize: "0.875rem",
  },
  link: {
    color: "#b89535",
  },
};
