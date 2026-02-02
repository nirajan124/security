import React, { useEffect, useState } from "react";
import { apiFetch, getJsonSafe } from "../api.js";

export default function BookingsAdmin() {
  const [bookings, setBookings] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [bookRes, itinerariesRes] = await Promise.all([
        apiFetch("/api/admin/bookings"),
        apiFetch("/api/itineraries"),
      ]);
      const bookData = await getJsonSafe(bookRes);
      const itinerariesData = await getJsonSafe(itinerariesRes);
      if (!bookRes.ok) throw new Error(bookData.error || "Failed to load bookings");
      if (!itinerariesRes.ok) throw new Error(itinerariesData.error || "Failed to load itineraries");
      setBookings(Array.isArray(bookData) ? bookData : []);
      setItineraries(Array.isArray(itinerariesData) ? itinerariesData : []);
    } catch (err) {
      setError(err.message);
      setBookings([]);
      setItineraries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const itineraryMap = Object.fromEntries(itineraries.map((i) => [i.id, i]));
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  return (
    <div className="admin-content">
      <h2>Bookings</h2>
      {error && <div className="alert error">{error}</div>}
      <div className="admin-grid metrics" style={{ marginBottom: "1.5rem" }}>
        <div className="metric-card">
          <div className="metric-label">Total Bookings</div>
          <div className="metric-value">{bookings.length}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Total Revenue</div>
          <div className="metric-value">${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
        </div>
      </div>

      <div className="panel dark">
        <h3>All Bookings</h3>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : (
          <div className="list">
            {bookings.length === 0 ? (
              <div className="muted">No bookings yet.</div>
            ) : (
              [...bookings]
                .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
                .map((b) => (
                  <div key={b.id} className="list-row" style={{ gridTemplateColumns: "1fr 1fr 80px 120px 80px auto" }}>
                    <div>
                      <strong>{itineraryMap[b.itineraryId]?.title || b.itineraryId}</strong>
                    </div>
                    <div>
                      {b.userFullName || "—"} · {b.userEmail || b.userPhone || "—"}
                    </div>
                    <div>{b.people} people</div>
                    <div>${b.totalPrice ?? "—"}</div>
                    <div>
                      <span className="muted">{b.status || "confirmed"}</span>
                    </div>
                    <div className="muted">{b.createdAt ? new Date(b.createdAt).toLocaleString() : "—"}</div>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
