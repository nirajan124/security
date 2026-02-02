import React, { useEffect, useState } from "react";
import { apiFetch, getJsonSafe } from "../api.js";

export default function Overview() {
  const [audit, setAudit] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      try {
        const [auditRes, bookRes, contactsRes] = await Promise.all([
          apiFetch("/api/admin/audit"),
          apiFetch("/api/admin/bookings"),
          apiFetch("/api/admin/contacts"),
        ]);
        const auditData = await getJsonSafe(auditRes);
        const bookData = await getJsonSafe(bookRes);
        const contactsData = await getJsonSafe(contactsRes);
        setAudit(Array.isArray(auditData) ? auditData : []);
        setBookings(Array.isArray(bookData) ? bookData : []);
        setContacts(Array.isArray(contactsData) ? contactsData : []);
      } catch (e) {
        setError(e.message || "Failed to load dashboard");
        setAudit([]);
        setBookings([]);
        setContacts([]);
      }
    }
    load();
  }, []);

  return (
    <div className="admin-content">
      <h2>Operations Dashboard</h2>
      {error && <div className="alert error">{error}</div>}
      <div className="admin-grid metrics">
        <div className="metric-card">
          <div className="metric-label">Total Orders</div>
          <div className="metric-value">{bookings.length}</div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Revenue</div>
          <div className="metric-value">
            $
            {bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Audit Entries</div>
          <div className="metric-value">{audit.length}</div>
        </div>
      </div>

      <div className="panel dark">
        <h3>Recent Bookings</h3>
        <div className="list">
          {bookings.slice(-5).reverse().map((b) => (
            <div key={b.id} className="list-row">
              <span>#{b.id}</span>
              <span>Itinerary: {b.itineraryId}</span>
              <span>{b.people} people</span>
              <span>Contact: {b.userEmail || b.userPhone || "N/A"}</span>
              <span>${b.totalPrice}</span>
            </div>
          ))}
          {bookings.length === 0 && <div className="muted">No bookings yet.</div>}
        </div>
      </div>

      <div className="panel dark">
        <h3>Recent Contacts</h3>
        <div className="list">
          {contacts.slice(0, 5).map((c) => (
            <div key={c.id} className="list-row">
              <span>{c.name}</span>
              <span>{c.email}</span>
              <span>{(c.message || "").slice(0, 60)}{c.message?.length > 60 ? "..." : ""}</span>
            </div>
          ))}
          {contacts.length === 0 && <div className="muted">No contact messages yet.</div>}
        </div>
      </div>

      <div className="panel dark">
        <h3>Recent Audit</h3>
        <div className="list">
          {audit.slice(0, 8).map((a) => (
            <div key={a.id} className="list-row">
              <span>{a.action}</span>
              <span>{a.userId || "system"}</span>
              <span>{new Date(a.createdAt).toLocaleString()}</span>
            </div>
          ))}
          {audit.length === 0 && <div className="muted">No audit logs yet.</div>}
        </div>
      </div>
    </div>
  );
}
