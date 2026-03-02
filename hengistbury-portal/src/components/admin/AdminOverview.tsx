import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function AdminOverview() {
  const [letterCount, setLetterCount] = useState(0);
  const [postCount, setPostCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [letters, posts] = await Promise.all([
        supabase.from("letters").select("id", { count: "exact", head: true }),
        supabase.from("posts").select("id", { count: "exact", head: true }),
      ]);
      setLetterCount(letters.count ?? 0);
      setPostCount(posts.count ?? 0);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p style={{ color: "#6b6560" }}>Loading…</p>;

  return (
    <div>
      <div style={styles.statGrid}>
        <div className="card" style={styles.statCard}>
          <span style={styles.statNumber}>{letterCount}</span>
          <span style={styles.statLabel}>Quarterly Letters</span>
        </div>
        <div className="card" style={styles.statCard}>
          <span style={styles.statNumber}>{postCount}</span>
          <span style={styles.statLabel}>News Posts</span>
        </div>
      </div>

      <h2 style={styles.sectionTitle}>Quick Actions</h2>
      <div style={styles.actionGrid}>
        <a href="/admin/letters" className="btn btn-primary">
          Manage Letters
        </a>
        <a href="/admin/posts" className="btn btn-primary">
          Create Post
        </a>
        <a href="/admin/users" className="btn btn-navy">
          Manage Users
        </a>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1.5rem",
    marginBottom: "2rem",
  },
  statCard: {
    textAlign: "center",
    padding: "2rem",
  },
  statNumber: {
    display: "block",
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "2.5rem",
    fontWeight: 600,
    color: "#0f1d2f",
    marginBottom: "0.25rem",
  },
  statLabel: {
    fontSize: "0.875rem",
    color: "#6b6560",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    fontWeight: 500,
  },
  sectionTitle: {
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "1.375rem",
    marginBottom: "1rem",
  },
  actionGrid: {
    display: "flex",
    gap: "1rem",
    flexWrap: "wrap",
  },
};
