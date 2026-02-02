import React, { useEffect, useState } from "react";
import { apiFetch } from "../api.js";

const emptyBlog = {
  id: "",
  title: "",
  body: "",
  image: "",
};

export default function BlogsAdmin() {
  const [blogs, setBlogs] = useState([]);
  const [form, setForm] = useState(emptyBlog);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await apiFetch("/api/blogs");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Load failed");
      setBlogs(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleEdit = (blog) => {
    setForm({
      id: blog.id,
      title: blog.title || "",
      body: blog.body || "",
      image: blog.image || "",
    });
  };

  const resetForm = () => setForm(emptyBlog);

  const submit = async (e) => {
    e.preventDefault();
    setStatus("Saving...");
    setError("");
    const payload = {
      id: form.id || undefined,
      title: form.title,
      body: form.body,
      image: form.image || undefined,
    };
    const method = payload.id ? "PUT" : "POST";
    const url = payload.id ? `/api/admin/blogs/${payload.id}` : "/api/admin/blogs";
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
    setStatus("Blog saved");
    resetForm();
    load();
  };

  return (
    <div className="admin-content">
      <h2>Blogs</h2>
      {status && <div className="alert success">{status}</div>}
      {error && <div className="alert error">{error}</div>}
      <div className="card-grid">
        {blogs.map((b) => (
          <div className="itinerary-card" key={b.id}>
            {b.image && <img src={b.image} alt={b.title} className="itinerary-img" />}
            <div className="itinerary-body">
              <h3>{b.title}</h3>
              <p className="muted">{b.body?.slice(0, 120)}...</p>
              <small>{b.author}</small>
              <div style={{ marginTop: "0.5rem" }}>
                <button className="outline-btn" type="button" onClick={() => handleEdit(b)}>Edit</button>
                <button
                  className="outline-btn danger"
                  type="button"
                  onClick={async () => {
                    setStatus("Deleting...");
                    await apiFetch(`/api/admin/blogs/${b.id}`, { method: "DELETE" });
                    setStatus("Blog deleted");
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
          <h3>{form.id ? "Edit Blog" : "Create Blog"}</h3>
          {form.id && <button className="outline-btn" type="button" onClick={resetForm}>Clear</button>}
        </div>
        <form className="admin-form" onSubmit={submit}>
          <input name="title" placeholder="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea
            name="body"
            rows="5"
            placeholder="Content"
            required
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
          />
          <input name="image" placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <button className="cta" type="submit">Save Blog</button>
        </form>
      </div>
    </div>
  );
}
