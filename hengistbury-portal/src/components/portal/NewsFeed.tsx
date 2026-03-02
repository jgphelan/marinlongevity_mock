import { useEffect, useState } from "react";
import { supabase, type Post } from "../../lib/supabase";

export default function NewsFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("posts")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (data) setPosts(data);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p style={{ color: "#6b6560" }}>Loading news…</p>;

  if (posts.length === 0) {
    return (
      <div className="card">
        <p style={{ color: "#6b6560" }}>No news posts yet.</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {posts.map((post) => (
        <article key={post.id} className="card">
          <h3 style={styles.title}>{post.title}</h3>
          <p style={styles.date}>
            {new Date(post.created_at).toLocaleDateString("en-GB", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
          <div
            style={styles.content}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </article>
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  title: {
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "1.25rem",
    marginBottom: "0.25rem",
  },
  date: {
    fontSize: "0.8125rem",
    color: "#6b6560",
    marginBottom: "1rem",
  },
  content: {
    fontSize: "0.9375rem",
    color: "#3a3530",
    lineHeight: 1.7,
  },
};
