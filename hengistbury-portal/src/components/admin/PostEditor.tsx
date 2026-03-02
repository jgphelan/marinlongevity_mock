import { useEffect, useState, type FormEvent } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { supabase, type Post } from "../../lib/supabase";

function TipTapEditor({
  content,
  onChange,
}: {
  content: string;
  onChange: (html: string) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Write your post content…" }),
    ],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  if (!editor) return null;

  return (
    <div style={editorStyles.wrapper}>
      <div style={editorStyles.toolbar}>
        <button
          type="button"
          style={editorStyles.toolBtn}
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "active" : ""}
        >
          B
        </button>
        <button
          type="button"
          style={editorStyles.toolBtn}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          I
        </button>
        <button
          type="button"
          style={editorStyles.toolBtn}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </button>
        <button
          type="button"
          style={editorStyles.toolBtn}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </button>
        <button
          type="button"
          style={editorStyles.toolBtn}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          List
        </button>
        <button
          type="button"
          style={editorStyles.toolBtn}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          Quote
        </button>
      </div>
      <EditorContent editor={editor} style={editorStyles.content} />
    </div>
  );
}

export default function PostEditor() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");

  useEffect(() => {
    loadPosts();
  }, []);

  async function loadPosts() {
    const { data } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setPosts(data);
    setLoading(false);
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setExcerpt("");
    setStatus("draft");
  }

  function handleEdit(post: Post) {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
    setExcerpt(post.excerpt);
    setStatus(post.status);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const payload = { title, content, excerpt, status };

    if (editingId) {
      const { error } = await supabase.from("posts").update(payload).eq("id", editingId);
      if (error) {
        setMessage({ type: "error", text: error.message });
      } else {
        setMessage({ type: "success", text: "Post updated." });
        resetForm();
        loadPosts();
      }
    } else {
      const { error } = await supabase.from("posts").insert(payload);
      if (error) {
        setMessage({ type: "error", text: error.message });
      } else {
        setMessage({ type: "success", text: "Post created." });
        resetForm();
        loadPosts();
      }
    }

    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this post?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (!error) setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Editor */}
      <section className="card">
        <h2 style={styles.sectionTitle}>
          {editingId ? "Edit Post" : "Create New Post"}
        </h2>

        {message && (
          <div className={`message message-${message.type}`}>{message.text}</div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              type="text"
              required
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="excerpt">Excerpt</label>
            <input
              id="excerpt"
              type="text"
              className="form-input"
              placeholder="Brief summary for the news feed…"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Content</label>
            <TipTapEditor content={content} onChange={setContent} />
          </div>

          <div className="form-group" style={{ maxWidth: "200px" }}>
            <label htmlFor="post-status">Status</label>
            <select
              id="post-status"
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as "draft" | "published")}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : editingId ? "Update Post" : "Create Post"}
            </button>
            {editingId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Post list */}
      <section className="card">
        <h2 style={styles.sectionTitle}>All Posts</h2>
        {loading ? (
          <p style={{ color: "#6b6560" }}>Loading…</p>
        ) : posts.length === 0 ? (
          <p style={{ color: "#6b6560" }}>No posts yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {posts.map((post) => (
              <div key={post.id} style={styles.postRow}>
                <div style={{ flex: 1 }}>
                  <strong>{post.title}</strong>
                  <span style={styles.badge}>{post.status}</span>
                  <span style={styles.meta}>
                    {new Date(post.created_at).toLocaleDateString("en-GB")}
                  </span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleEdit(post)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(post.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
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
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
  },
  postRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.75rem",
    background: "#f8f7f4",
    borderRadius: "4px",
    gap: "1rem",
  },
  badge: {
    display: "inline-block",
    fontSize: "0.6875rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    background: "#0f1d2f",
    color: "#fff",
    padding: "0.125rem 0.5rem",
    borderRadius: "4px",
    marginLeft: "0.5rem",
    verticalAlign: "middle",
  },
  meta: {
    display: "inline-block",
    fontSize: "0.8125rem",
    color: "#6b6560",
    marginLeft: "0.75rem",
  },
};

const editorStyles: Record<string, React.CSSProperties> = {
  wrapper: {
    border: "1px solid #e0ddd8",
    borderRadius: "4px",
    overflow: "hidden",
  },
  toolbar: {
    display: "flex",
    gap: "0.25rem",
    padding: "0.5rem",
    background: "#f8f7f4",
    borderBottom: "1px solid #e0ddd8",
  },
  toolBtn: {
    padding: "0.25rem 0.625rem",
    fontSize: "0.8125rem",
    fontWeight: 600,
    background: "#fff",
    border: "1px solid #e0ddd8",
    borderRadius: "3px",
    cursor: "pointer",
  },
  content: {
    padding: "1rem",
    minHeight: "200px",
  },
};
