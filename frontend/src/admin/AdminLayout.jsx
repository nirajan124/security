import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { apiFetch } from "../api.js";

const LOGO_URL = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=200&h=200&fit=crop&q=80";

const links = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/bookings", label: "Bookings" },
  { to: "/admin/contacts", label: "Contacts" },
  { to: "/admin/itineraries", label: "Itineraries" },
  { to: "/admin/guides", label: "Guides" },
  { to: "/admin/blogs", label: "Blogs" },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } finally {
      navigate("/login");
      window.location.reload();
    }
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" style={{ display: "flex", flexDirection: "column" }}>
        <div className="admin-brand">
          <img src={LOGO_URL} alt="Tour Explor" className="admin-brand-logo" />
          <div>
            <div className="admin-brand-title">Tour Explor</div>
            <div className="admin-brand-sub">Admin Panel</div>
          </div>
        </div>
        <nav className="admin-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div style={{ marginTop: "auto", paddingTop: "1.5rem", borderTop: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
          <NavLink to="/home" className="admin-nav-link" style={{ display: "block", marginBottom: "0.5rem" }}>
            ← Back to site
          </NavLink>
          <button type="button" className="admin-nav-link" onClick={handleLogout} style={{ width: "100%", textAlign: "left", border: "none", background: "none", cursor: "pointer", font: "inherit" }}>
            Logout
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
