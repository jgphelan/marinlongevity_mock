import { useEffect, useState, type FormEvent } from "react";
import { supabase, type Letter } from "../../lib/supabase";

export default function LetterManager() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"draft" | "published">("published");

  useEffect(() => {
    loadLetters();
  }, []);

  async function loadLetters() {
    const { data } = await supabase
      .from("letters")
      .select("*")
      .order("date", { ascending: false });
    if (data) setLetters(data);
    setLoading(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      setMessage({ type: "error", text: "Please select a PDF file." });
      return;
    }

    setSaving(true);
    setMessage(null);

    // Upload PDF to Supabase Storage
    const fileName = `${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(fileName, file, { contentType: "application/pdf" });

    if (uploadError) {
      setMessage({ type: "error", text: `Upload failed: ${uploadError.message}` });
      setSaving(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("documents")
      .getPublicUrl(fileName);

    const { error: insertError } = await supabase.from("letters").insert({
      title,
      date,
      description,
      file_url: urlData.publicUrl,
      status,
    });

    if (insertError) {
      setMessage({ type: "error", text: insertError.message });
    } else {
      setMessage({ type: "success", text: "Letter uploaded successfully." });
      setTitle("");
      setDate("");
      setDescription("");
      setFile(null);
      setStatus("published");
      loadLetters();
    }

    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this letter?")) return;

    const { error } = await supabase.from("letters").delete().eq("id", id);
    if (!error) {
      setLetters((prev) => prev.filter((l) => l.id !== id));
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Upload form */}
      <section className="card">
        <h2 style={styles.sectionTitle}>Upload New Letter</h2>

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
              placeholder="Q4 2024 Quarterly Letter"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div style={styles.row}>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="date">Letter Date</label>
              <input
                id="date"
                type="date"
                required
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="status">Status</label>
              <select
                id="status"
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              className="form-textarea"
              rows={3}
              placeholder="Brief description for investors…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="file">PDF File</label>
            <input
              id="file"
              type="file"
              accept="application/pdf"
              className="form-input"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Uploading…" : "Upload Letter"}
          </button>
        </form>
      </section>

      {/* Existing letters */}
      <section className="card">
        <h2 style={styles.sectionTitle}>Existing Letters</h2>
        {loading ? (
          <p style={{ color: "#6b6560" }}>Loading…</p>
        ) : letters.length === 0 ? (
          <p style={{ color: "#6b6560" }}>No letters yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {letters.map((letter) => (
              <div key={letter.id} style={styles.letterRow}>
                <div style={{ flex: 1 }}>
                  <strong>{letter.title}</strong>
                  <span style={styles.badge}>{letter.status}</span>
                  <span style={styles.meta}>
                    {new Date(letter.date).toLocaleDateString("en-GB")}
                  </span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <a
                    href={letter.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    View
                  </a>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(letter.id)}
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
  row: {
    display: "flex",
    gap: "1rem",
  },
  letterRow: {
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
