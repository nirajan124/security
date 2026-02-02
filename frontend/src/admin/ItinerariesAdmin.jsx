import React, { useEffect, useState } from "react";
import { apiFetch } from "../api.js";

const emptyForm = {
  id: "",
  title: "",
  summary: "",
  season: "",
  difficulty: "Moderate",
  durationDays: 7,
  basePrice: 0,
  image: "",
  gallery: "",
  daysText: "",
  tiersText: "",
};

export default function ItinerariesAdmin() {
  const [itineraries, setItineraries] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await apiFetch("/api/itineraries");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Load failed");
      setItineraries(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const parseDays = (text) => {
    return text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [dayStr, title, description] = line.split("|").map((part) => part?.trim() || "");
        const dayNum = Number(dayStr);
        if (!dayNum || !title || !description) return null;
        return { day: dayNum, title, description };
      })
      .filter(Boolean);
  };

  const handleEdit = (itinerary) => {
    const daysText = (itinerary.days || [])
      .map((d) => `${d.day}|${d.title}|${d.description}`)
      .join("\n");
    setForm({
      id: itinerary.id,
      title: itinerary.title || "",
      summary: itinerary.summary || "",
      season: itinerary.season || "",
      difficulty: itinerary.difficulty || "Moderate",
      durationDays: itinerary.durationDays || 0,
      basePrice: itinerary.priceRule?.basePrice || 0,
      image: itinerary.image || "",
      gallery: (itinerary.gallery || []).join(", "),
      daysText,
      tiersText: (itinerary.priceRule?.tiers || [])
        .map((t) => `${t.minPeople},${t.maxPeople},${t.pricePerPerson}`)
        .join("\n"),
    });
  };

  const resetForm = () => {
    setForm(emptyForm);
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus("Saving...");
    setError("");
    const days = parseDays(form.daysText);
    const tiers = form.tiersText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [min, max, price] = line.split(",").map((v) => Number(v.trim()));
        if (!min || !max || !price) return null;
        return { minPeople: min, maxPeople: max, pricePerPerson: price };
      })
      .filter(Boolean);
    const payload = {
      id: form.id || undefined,
      title: form.title,
      summary: form.summary,
      season: form.season,
      difficulty: form.difficulty,
      durationDays: Number(form.durationDays),
      basePrice: Number(form.basePrice),
      tiers,
      days: days.length ? days : undefined,
      image: form.image || undefined,
      gallery: form.gallery
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean),
    };
    const method = payload.id ? "PUT" : "POST";
    const url = payload.id ? `/api/admin/itineraries/${payload.id}` : "/api/admin/itineraries";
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
    setStatus("Itinerary saved");
    resetForm();
    load();
  };

  return (
    <div className="admin-content">
      <h2>Itineraries</h2>
      {status && <div className="alert success">{status}</div>}
      {error && <div className="alert error">{error}</div>}
      <div className="card-grid">
        {itineraries.map((i) => (
          <div className="itinerary-card" key={i.id}>
            {i.image && <img src={i.image} alt={i.title} className="itinerary-img" />}
            <div className="itinerary-body">
              <h3>{i.title}</h3>
              <div className="itinerary-meta">
                <span role="img" aria-label="calendar">📅</span> {i.season || "All season"}
              </div>
              <div className="itinerary-meta">
                <span role="img" aria-label="difficulty">🧭</span> {i.difficulty} · {i.durationDays} days
              </div>
              <p className="muted">{i.summary}</p>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                <button className="outline-btn" type="button" onClick={() => handleEdit(i)}>Edit</button>
                <button
                  className="outline-btn danger"
                  type="button"
                  onClick={async () => {
                    setStatus("Deleting...");
                    await apiFetch(`/api/admin/itineraries/${i.id}`, { method: "DELETE" });
                    setStatus("Deleted");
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
          <h3>{form.id ? "Edit Itinerary" : "Create Itinerary"}</h3>
          {form.id && <button type="button" className="outline-btn" onClick={resetForm}>Clear</button>}
        </div>
        <form className="admin-form" onSubmit={submit}>
          <input name="title" placeholder="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input name="summary" placeholder="Summary" required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          <input name="season" placeholder="Season" required value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} />
          <select name="difficulty" required value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
            <option>Easy</option>
            <option>Moderate</option>
            <option>Challenging</option>
          </select>
          <input
            name="durationDays"
            type="number"
            min="1"
            placeholder="Duration days"
            required
            value={form.durationDays}
            onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
          />
          <input
            name="basePrice"
            type="number"
            min="1"
            placeholder="Base price"
            required
            value={form.basePrice}
            onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
          />
          <input name="image" placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <input
            name="gallery"
            placeholder="Gallery URLs (comma separated)"
            value={form.gallery}
            onChange={(e) => setForm({ ...form, gallery: e.target.value })}
          />
          <textarea
            name="tiersText"
            rows="3"
            placeholder="Pricing tiers (one per line: min,max,pricePerPerson)"
            value={form.tiersText}
            onChange={(e) => setForm({ ...form, tiersText: e.target.value })}
          />
          <textarea
            name="daysText"
            rows="5"
            required
            placeholder="Days (one per line: dayNumber|title|description)"
            value={form.daysText}
            onChange={(e) => setForm({ ...form, daysText: e.target.value })}
          />
          <button className="cta" type="submit">Save Itinerary</button>
        </form>
      </div>
    </div>
  );
}
