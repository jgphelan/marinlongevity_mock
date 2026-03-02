import { useEffect, useState } from "react";
import { supabase, type Letter, type Post } from "../../lib/supabase";

export default function DashboardView() {
  const [latestLetter, setLatestLetter] = useState<Letter | null>(null);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [letterRes, postsRes] = await Promise.all([
        supabase
          .from("letters")
          .select("*")
          .eq("status", "published")
          .order("date", { ascending: false })
          .limit(1)
          .single(),
        supabase
          .from("posts")
          .select("*")
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      if (letterRes.data) setLatestLetter(letterRes.data);
      if (postsRes.data) setRecentPosts(postsRes.data);
      setLoading(false);
    }

    load();
  }, []);

  if (loading) {
    return <p style={{ color: "#6b6560" }}>Loading dashboard…</p>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Latest Letter */}
      <section className="card">
        <h2 style={styles.sectionTitle}>Latest Quarterly Letter</h2>
        {latestLetter ? (
          <div>
            <h3 style={styles.letterTitle}>{latestLetter.title}</h3>
            <p style={styles.letterDate}>
              {new Date(latestLetter.date).toLocaleDateString("en-GB", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
            <p style={styles.letterDesc}>{latestLetter.description}</p>
            <a
              href={latestLetter.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              Download PDF
            </a>
          </div>
        ) : (
          <p style={{ color: "#6b6560" }}>No letters published yet.</p>
        )}
      </section>

      {/* Recent News */}
      <section className="card">
        <h2 style={styles.sectionTitle}>Recent News</h2>
        {recentPosts.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {recentPosts.map((post) => (
              <article key={post.id} style={styles.postItem}>
                <h4 style={styles.postTitle}>{post.title}</h4>
                <p style={styles.postDate}>
                  {new Date(post.created_at).toLocaleDateString("en-GB", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <p style={styles.postExcerpt}>{post.excerpt}</p>
              </article>
            ))}
            <a href="/portal/news" className="btn btn-secondary btn-sm" style={{ alignSelf: "flex-start" }}>
              View All News
            </a>
          </div>
        ) : (
          <p style={{ color: "#6b6560" }}>No news posts yet.</p>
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
  letterTitle: {
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "1.125rem",
    marginBottom: "0.25rem",
  },
  letterDate: {
    fontSize: "0.8125rem",
    color: "#6b6560",
    marginBottom: "0.75rem",
  },
  letterDesc: {
    color: "#3a3530",
    lineHeight: 1.6,
    marginBottom: "1rem",
  },
  postItem: {
    paddingBottom: "1rem",
    borderBottom: "1px solid #e0ddd8",
  },
  postTitle: {
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "1.0625rem",
    marginBottom: "0.25rem",
  },
  postDate: {
    fontSize: "0.75rem",
    color: "#6b6560",
    marginBottom: "0.5rem",
  },
  postExcerpt: {
    fontSize: "0.9375rem",
    color: "#3a3530",
    lineHeight: 1.5,
  },
};
