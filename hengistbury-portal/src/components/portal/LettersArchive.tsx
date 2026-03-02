import { useEffect, useState } from "react";
import { supabase, type Letter } from "../../lib/supabase";

export default function LettersArchive() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("letters")
        .select("*")
        .eq("status", "published")
        .order("date", { ascending: false });

      if (data) setLetters(data);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <p style={{ color: "#6b6560" }}>Loading letters…</p>;

  if (letters.length === 0) {
    return (
      <div className="card">
        <p style={{ color: "#6b6560" }}>No letters have been published yet.</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {letters.map((letter) => (
        <div key={letter.id} className="card" style={styles.item}>
          <div style={styles.info}>
            <h3 style={styles.title}>{letter.title}</h3>
            <p style={styles.date}>
              {new Date(letter.date).toLocaleDateString("en-GB", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
            <p style={styles.desc}>{letter.description}</p>
          </div>
          <a
            href={letter.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
            style={{ flexShrink: 0 }}
          >
            Download PDF
          </a>
        </div>
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  item: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1.5rem",
  },
  info: { flex: 1 },
  title: {
    fontFamily: "'EB Garamond', Georgia, serif",
    fontSize: "1.125rem",
    marginBottom: "0.25rem",
  },
  date: {
    fontSize: "0.8125rem",
    color: "#6b6560",
    marginBottom: "0.5rem",
  },
  desc: {
    fontSize: "0.9375rem",
    color: "#3a3530",
    lineHeight: 1.5,
  },
};
