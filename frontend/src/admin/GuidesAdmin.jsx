import React, { useEffect, useState } from "react";
import { apiFetch } from "../api.js";

const emptyGuide = {
  id: "",
  name: "",
  experienceYears: 0,
  specialties: "",
  certifications: "",
  image: "",
};

export default function GuidesAdmin() {
  const [guides, setGuides] = useState([]);
  const [form, setForm] = useState(emptyGuide);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await apiFetch("/api/guides");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Load failed");
      setGuides(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleEdit = (guide) => {
    setForm({
      id: guide.id,
      name: guide.name || "",
      experienceYears: guide.experienceYears || 0,
      specialties: (guide.specialties || []).join(", "),
      certifications: (guide.certifications || []).join(", "),
      image: guide.image || "",
    });
  };

  const resetForm = () => setForm(emptyGuide);

  const submit = async (e) => {
    e.preventDefault();
    setStatus("Saving...");
    setError("");
    const payload = {
      id: form.id || undefined,
      name: form.name,
      experienceYears: Number(form.experienceYears),
      specialties: form.specialties.split(",").map((s) => s.trim()).filter(Boolean),
      certifications: form.certifications.split(",").map((s) => s.trim()).filter(Boolean),
      image: form.image || undefined,
    };
    const method = payload.id ? "PUT" : "POST";
    const url = payload.id ? `/api/admin/guides/${payload.id}` : "/api/admin/guides";
    const res = await apiFetch(url, {
      method,
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Save failed");
      setStatus("");
      return;
    }
    setStatus("Guide saved");
    resetForm();
    load();
  };

  return (
    <div className="admin-content">
      <h2>Guides</h2>
      {status && <div className="alert success">{status}</div>}
      {error && <div className="alert error">{error}</div>}
      <div className="card-grid">
        {guides.map((g) => (
          <div className="itinerary-card" key={g.id}>
            {g.image && <img src={g.image} alt={g.name} className="guide-img-full" />}
            <div className="itinerary-body">
              <h3>{g.name}</h3>
              <div className="itinerary-meta">
                <span role="img" aria-label="badge">🎖️</span> {g.experienceYears} yrs experience
              </div>
              <p className="muted">{g.specialties?.join(", ")}</p>
              <small>{g.certifications?.join(", ")}</small>
              <div style={{ marginTop: "0.5rem" }}>
                <button className="outline-btn" type="button" onClick={() => handleEdit(g)}>Edit</button>
                <button
                  className="outline-btn danger"
                  type="button"
                  onClick={async () => {
                    setStatus("Deleting...");
                    await apiFetch(`/api/admin/guides/${g.id}`, { method: "DELETE" });
                    setStatus("Guide removed");
                    load();
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="panel dark" style={{ marginTop: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center" }}>
          <h3>{form.id ? "Edit Guide" : "Create Guide"}</h3>
          {form.id && <button className="outline-btn" type="button" onClick={resetForm}>Clear</button>}
        </div>
        <form className="admin-form" onSubmit={submit}>
          <input name="name" placeholder="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input
            name="experienceYears"
            type="number"
            min="0"
            placeholder="Experience years"
            required
            value={form.experienceYears}
            onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
          />
          <input
            name="specialties"
            placeholder="Specialties (comma-separated)"
            value={form.specialties}
            onChange={(e) => setForm({ ...form, specialties: e.target.value })}
          />
          <input
            name="certifications"
            placeholder="Certifications (comma-separated)"
            value={form.certifications}
            onChange={(e) => setForm({ ...form, certifications: e.target.value })}
          />
          <input name="image" placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <button className="cta" type="submit">Save Guide</button>
        </form>
      </div>
    </div>
  );
}
