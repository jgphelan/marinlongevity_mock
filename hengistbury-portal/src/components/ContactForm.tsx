import { useState, type FormEvent } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");

    // In production, wire this to a Supabase Edge Function or an email API.
    // For the MVP, we simulate a successful send.
    await new Promise((r) => setTimeout(r, 1000));
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div className="message message-success">
        Thank you for your enquiry. We will respond within two business days.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {status === "error" && (
        <div className="message message-error">
          Something went wrong. Please try again or email us directly.
        </div>
      )}

      <div className="form-group">
        <label htmlFor="name">Full Name</label>
        <input id="name" name="name" type="text" required className="form-input" />
      </div>

      <div className="form-group">
        <label htmlFor="email">Email Address</label>
        <input id="email" name="email" type="email" required className="form-input" />
      </div>

      <div className="form-group">
        <label htmlFor="company">Organisation</label>
        <input id="company" name="company" type="text" className="form-input" />
      </div>

      <div className="form-group">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" required className="form-textarea" rows={5} />
      </div>

      <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send Enquiry"}
      </button>
    </form>
  );
}
