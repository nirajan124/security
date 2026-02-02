import React, { useEffect, useState } from "react";
import { apiFetch, getJsonSafe } from "../api.js";

export default function ContactsAdmin() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/admin/contacts");
      const data = await getJsonSafe(res);
      if (!res.ok) throw new Error(data.error || "Failed to load contacts");
      setContacts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="admin-content">
      <h2>Contact Messages</h2>
      {error && <div className="alert error">{error}</div>}
      <div className="admin-grid metrics" style={{ marginBottom: "1.5rem" }}>
        <div className="metric-card">
          <div className="metric-label">Total Messages</div>
          <div className="metric-value">{contacts.length}</div>
        </div>
      </div>

      <div className="panel dark">
        <h3>All Messages</h3>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : (
          <div className="list">
            {contacts.length === 0 ? (
              <div className="muted">No contact messages yet.</div>
            ) : (
              contacts.map((c) => (
                <div key={c.id} className="list-row" style={{ flexDirection: "column", alignItems: "stretch", gap: "0.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                    <strong>{c.name || "—"}</strong>
                    <span className="muted">{c.createdAt ? new Date(c.createdAt).toLocaleString() : "—"}</span>
                  </div>
                  <div>
                    <a href={`mailto:${c.email}`} className="muted-link" style={{ color: "var(--primary-light)" }}>{c.email}</a>
                  </div>
                  <div className="muted" style={{ whiteSpace: "pre-wrap" }}>
                    {expandedId === c.id ? (c.message || "—") : (c.message || "—").slice(0, 120)}
                    {(c.message || "").length > 120 && (
                      <button
                        type="button"
                        className="outline-btn"
                        style={{ marginLeft: "0.5rem", padding: "0.2rem 0.5rem", fontSize: "0.85rem" }}
                        onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                      >
                        {expandedId === c.id ? "Show less" : "Show more"}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
