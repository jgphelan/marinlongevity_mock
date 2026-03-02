import { useEffect, useState, type FormEvent } from "react";
import { supabase, type Profile } from "../../lib/supabase";

export default function UserManager() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [inviteEmail, setInviteEmail] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setUsers(data);
    setLoading(false);
  }

  async function handleInvite(e: FormEvent) {
    e.preventDefault();
    setInviting(true);
    setMessage(null);

    // In production, use Supabase Auth Admin API via an Edge Function to invite users.
    // For the MVP, we create a placeholder profile entry and show instructions.
    // The admin would then create the user in the Supabase dashboard.
    setMessage({
      type: "success",
      text: `Invitation noted for ${inviteEmail}. To complete the invite, create this user in the Supabase Authentication dashboard and ensure a matching profile row exists with role = 'investor'.`,
    });
    setInviteEmail("");
    setInviting(false);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Invite form */}
      <section className="card">
        <h2 style={styles.sectionTitle}>Invite Investor</h2>
        <p style={styles.helpText}>
          Enter the email address of the investor you wish to invite. For the
          MVP, user accounts are created directly in the Supabase Authentication
          dashboard.
        </p>

        {message && (
          <div className={`message message-${message.type}`}>{message.text}</div>
        )}

        <form onSubmit={handleInvite} style={styles.row}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
            <input
              type="email"
              required
              className="form-input"
              placeholder="investor@example.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={inviting}>
            {inviting ? "Sending…" : "Invite"}
          </button>
        </form>
      </section>

      {/* User list */}
      <section className="card">
        <h2 style={styles.sectionTitle}>Current Users</h2>
        {loading ? (
          <p style={{ color: "#6b6560" }}>Loading…</p>
        ) : users.length === 0 ? (
          <p style={{ color: "#6b6560" }}>No users found. Create users in the Supabase dashboard.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Role</th>
                  <th style={styles.th}>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td style={styles.td}>{user.full_name || "—"}</td>
                    <td style={styles.td}>{user.email}</td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.roleBadge,
                        background: user.role === "admin" ? "#c9a84c" : "#0f1d2f",
                        color: user.role === "admin" ? "#0f1d2f" : "#fff",
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {new Date(user.created_at).toLocaleDateString("en-GB")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sectionTitle: {
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "1.375rem",
    marginBottom: "1rem",
    paddingBottom: "0.75rem",
    borderBottom: "2px solid #c9a84c",
  },
  helpText: {
    fontSize: "0.9375rem",
    color: "#6b6560",
    marginBottom: "1rem",
    lineHeight: 1.5,
  },
  row: {
    display: "flex",
    gap: "0.75rem",
    alignItems: "flex-end",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    padding: "0.75rem",
    fontSize: "0.75rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#6b6560",
    borderBottom: "1px solid #e0ddd8",
  },
  td: {
    padding: "0.75rem",
    fontSize: "0.9375rem",
    borderBottom: "1px solid #f0eeeb",
  },
  roleBadge: {
    display: "inline-block",
    fontSize: "0.6875rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    padding: "0.125rem 0.5rem",
    borderRadius: "4px",
  },
};
