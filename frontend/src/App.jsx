import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { BrowserRouter, Routes, Route, Link, useParams, useLocation, useNavigate, Navigate } from "react-router-dom";
import { apiFetch, ensureCsrf, getJsonSafe } from "./api.js";
import { QRCodeSVG } from "qrcode.react";

/** Turn backend error (string or Zod flatten) into a short message for the user. */
function authErrorMessage(bodyError) {
  if (typeof bodyError === "string") return bodyError;
  if (!bodyError || typeof bodyError !== "object") return "Something went wrong. Try again.";
  const fieldErrors = bodyError.fieldErrors;
  if (fieldErrors && typeof fieldErrors === "object") {
    const first = Object.entries(fieldErrors).find(([, msgs]) => Array.isArray(msgs) && msgs.length > 0);
    if (first) {
      const [field, msgs] = first;
      const label = { email: "Email", password: "Password", fullName: "Full name" }[field] || field;
      return `${label}: ${msgs[0]}`;
    }
  }
  if (Array.isArray(bodyError.formErrors) && bodyError.formErrors.length > 0) {
    return bodyError.formErrors[0];
  }
  return "Please check your details and try again.";
}

/* Curated Unsplash images – Tour Explor design */
const IMG = {
  logo: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=200&h=200&fit=crop&q=80",
  hero: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&q=80",
  login: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=1200&q=80",
  mountain: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
  lake: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80",
  trail: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800&q=80",
  city: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80",
  beach: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
  guide1: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
  guide2: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&q=80",
  guide3: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80",
};
import AdminLayout from "./admin/AdminLayout.jsx";
import Overview from "./admin/Overview.jsx";
import BookingsAdmin from "./admin/BookingsAdmin.jsx";
import ContactsAdmin from "./admin/ContactsAdmin.jsx";
import ItinerariesAdmin from "./admin/ItinerariesAdmin.jsx";
import GuidesAdmin from "./admin/GuidesAdmin.jsx";
import BlogsAdmin from "./admin/BlogsAdmin.jsx";

const gosaikundaItinerary = {
  id: "gosaikunda-lakes",
  title: "Alpine Lakes Expedition",
  summary: "High-altitude lakes, ridge sunrises, and expert-led acclimatization. Stunning views and unforgettable trails.",
  season: "Spring/Autumn",
  difficulty: "Challenging",
  durationDays: 7,
  priceRule: { basePrice: 320 },
  image: IMG.mountain,
  gallery: [IMG.mountain, IMG.lake, IMG.trail],
  days: [
    { day: 1, title: "Kathmandu -> Dhunche", description: "Drive to trailhead, safety briefing, gear/med check, overnight in Dhunche." },
    { day: 2, title: "Dhunche -> Deurali", description: "Ridge forests and riverside climbs with steady pacing to Deurali." },
    { day: 3, title: "Deurali -> Lauribina", description: "View Ganesh Himal, practice microspike use if icy, sleep low for better recovery." },
    { day: 4, title: "Lauribina -> Gosaikunda", description: "Lauribina sunrise walk into the sacred lake basin at 4,380m; controlled ascent." },
    { day: 5, title: "Gosaikunda -> Ghopte (Laurebina Pass)", description: "Cross Laurebina Pass with fixed rope sections if needed, descend carefully to Ghopte." },
    { day: 6, title: "Ghopte -> Kutumsang", description: "Rhododendron forests and ridge traverses; hydration and pulse-ox checks at camp." },
    { day: 7, title: "Kutumsang -> Sundarijal -> Kathmandu", description: "Finish via Sundarijal, vehicle back to Kathmandu, hot meal and debrief." },
  ],
};

const fallbackItineraries = [
  gosaikundaItinerary,
  {
    id: "placeholder-1",
    title: "Annapurna Dawn Loop",
    summary: "Alpine sunrise ridges, community teahouses, and mindful pacing with safety drills.",
    difficulty: "Moderate",
    season: "Spring/Fall",
    durationDays: 10,
    priceRule: { basePrice: 500 },
    image: IMG.trail,
  },
  {
    id: "placeholder-2",
    title: "Sky Lakes Trail",
    summary: "Glacial lakes and staged altitude progression. Stunning high-altitude scenery.",
    difficulty: "Challenging",
    season: "Autumn",
    durationDays: 8,
    priceRule: { basePrice: 420 },
    image: IMG.lake,
  },
];

const fallbackOffers = [
  { id: "spring-offer", title: "Spring Alpine Duo", summary: "Save 15% on pairs for Gosaikunda or Langtang routes.", badge: "Save 15%" },
  { id: "family-pack", title: "Family Ridge Walks", summary: "Flat $150/person for groups of 4+ on Annapurna loop.", badge: "Family rate" },
];

const fallbackPackages = [
  {
    id: "annapurna-loop",
    name: "Dawn Loop Adventure",
    durationDays: 10,
    difficulty: "Moderate",
    startingPrice: 250,
    shortDescription: "Alpine sunrise ridges, scenic trails, and comfortable stays along the route.",
    heroImageUrl: IMG.trail,
  },
  {
    id: "langtang-sky",
    name: "Sky Lakes Trail",
    durationDays: 8,
    difficulty: "Challenging",
    startingPrice: 180,
    shortDescription: "Glacial lakes, mountain trails, and a paced itinerary for all levels.",
    heroImageUrl: IMG.lake,
  },
  {
    id: "gosaikunda-lakes",
    name: "Alpine Lakes Expedition",
    durationDays: 7,
    difficulty: "Challenging",
    startingPrice: 320,
    shortDescription: "High-altitude lakes, ridge sunrises, and expert-led acclimatization.",
    heroImageUrl: IMG.mountain,
  },
];

const AuthContext = createContext({ user: null, role: "", loading: true, verified: false, userId: null, refresh: () => {}, markVerified: () => {} });

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [userId, setUserId] = useState(null);

  const loadProfile = async () => {
    try {
      const res = await apiFetch("/api/me");
      const data = await getJsonSafe(res);
      if (!res.ok) throw new Error("unauthorized");
      setUser(data.profile || null);
      setRole(data.role || "");
      setVerified(!!data.verified);
      setUserId(data.userId || null);
    } catch {
      setUser(null);
      setRole("");
      setVerified(false);
      setUserId(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    ensureCsrf().catch(() => {});
    loadProfile();
  }, []);

  const markVerified = useCallback(() => setVerified(true), []);
  const value = useMemo(() => ({ user, role, loading, verified, userId, refresh: loadProfile, markVerified }), [user, role, loading, verified, userId, markVerified]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuth() {
  return useContext(AuthContext);
}

/** Admin gate: always shows the admin "page". When not admin, shows login prompt on same URL. When admin, shows full panel. */
function AdminGate({ children }) {
  const { user, role, loading, refresh } = useAuth();
  const location = useLocation();
  const [rechecking, setRechecking] = useState(false);
  const hasRechecked = useRef(false);

  useEffect(() => {
    if (loading || hasRechecked.current) return;
    if (user && role === "ADMIN") return;
    hasRechecked.current = true;
    setRechecking(true);
    refresh().finally(() => setRechecking(false));
  }, [loading, user, role, refresh]);

  if (loading || rechecking) {
    return (
      <div className="admin-shell" style={{ alignItems: "center", justifyContent: "center", display: "flex", minHeight: "100vh" }}>
        <div style={{ color: "#94a3b8", fontSize: "1.1rem" }}>Loading…</div>
      </div>
    );
  }

  if (!user || role !== "ADMIN") {
    sessionStorage.setItem("te_redirect", location.pathname + location.search || "/admin");
    return (
      <div className="admin-shell" style={{ alignItems: "center", justifyContent: "center", display: "flex", minHeight: "100vh", padding: "2rem" }}>
        <div className="panel dark" style={{ maxWidth: "420px", textAlign: "center", padding: "2rem" }}>
          <h2 style={{ marginTop: 0, color: "#f1f5f9" }}>Admin panel</h2>
          <p style={{ color: "#94a3b8", marginBottom: "1.5rem" }}>Log in as admin to access the panel.</p>
          <Link
            to="/login?redirect=/admin"
            state={{ from: "admin", redirect: "/admin" }}
            className="cta"
            style={{ display: "inline-block", padding: "0.75rem 1.5rem", textDecoration: "none" }}
            onClick={() => sessionStorage.setItem("te_redirect", "/admin")}
          >
            Log in
          </Link>
          <div style={{ marginTop: "1.5rem" }}>
            <Link to="/home" className="admin-nav-link" style={{ display: "inline-block", color: "var(--primary-light)" }}>← Back to site</Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

function HeaderBar() {
  const { user, role, refresh } = useAuth();
  const navigate = useNavigate();
  const goToBook = () => {
    const target = "/book";
    sessionStorage.setItem("te_redirect", target);
    navigate(user ? target : "/login");
  };
  const handleLogout = async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } finally {
      sessionStorage.removeItem("te_redirect");
      await refresh();
      navigate("/login");
    }
  };

  return (
    <header className="topbar">
      <nav className="nav">
        <div className="brand">
          <img className="logo-mark-img" src={IMG.logo} alt="Tour Explor logo" />
          <div>
            <div className="brand-title">Tour Explor</div>
            <div className="brand-sub">Tours & experiences worldwide</div>
          </div>
        </div>
        <div className="nav-links">
          <Link to="/admin" className="nav-link nav-admin" title="Admin panel">ADMIN</Link>
          <Link to="/home" className="nav-link">HOME</Link>
          <Link to="/itineraries" className="nav-link">ITINERARIES</Link>
          <Link to="/guides" className="nav-link">GUIDES</Link>
          <Link to="/blogs" className="nav-link">BLOGS</Link>
          <Link to="/profile" className="nav-link">PROFILE</Link>
          <Link to="/bookings" className="nav-link">BOOKINGS</Link>
          {!user && <Link to="/auth" className="nav-link">LOGIN</Link>}
          {user && (
            <button type="button" className="nav-link nav-logout" onClick={handleLogout}>
              LOGOUT
            </button>
          )}
          <button className="cta nav-cta" type="button" onClick={goToBook}>BOOK NOW</button>
        </div>
      </nav>
    </header>
  );
}

function FooterBar() {
  return (
    <footer className="global-footer">
      <div>Tour Explor · Discover Your Next Adventure</div>
      <div>Secure bookings · Verified guides · Curated experiences worldwide</div>
    </footer>
  );
}

function Layout({ children }) {
  return (
    <>
      <HeaderBar />
      {children}
      <FooterBar />
    </>
  );
}

function useFetch(path, fallback = []) {
  const [data, setData] = useState(fallback);
  useEffect(() => {
    let active = true;
    apiFetch(path)
      .then((r) => (r.ok ? r.json() : fallback))
      .then((payload) => {
        if (active) setData(payload);
      })
      .catch(() => {
        if (active) setData(fallback);
      });
    return () => {
      active = false;
    };
  }, [path]);
  return data;
}

function hydrateItineraries(list = []) {
  const enriched = list.map((itinerary) => {
    if (itinerary.id === gosaikundaItinerary.id) {
      return { ...itinerary, ...gosaikundaItinerary, image: gosaikundaItinerary.image, gallery: gosaikundaItinerary.gallery };
    }
    return itinerary;
  });
  if (!enriched.some((it) => it.id === gosaikundaItinerary.id)) {
    enriched.push(gosaikundaItinerary);
  }
  return enriched;
}

function useItineraries() {
  const fetched = useFetch("/api/itineraries");
  if (!fetched.length) {
    return fallbackItineraries;
  }
  return hydrateItineraries(fetched);
}

function HomePage() {
  const itineraries = useItineraries();
  const guides = useFetch("/api/guides");
  const blogs = useFetch("/api/blogs");
  const offers = useFetch("/api/offers", fallbackOffers);
  const packages = useFetch("/api/public/packages", fallbackPackages);
  const { user } = useAuth();
  const navigate = useNavigate();
  const highlightRef = useRef(null);
  const packageRef = useRef(null);
  const [formStatus, setFormStatus] = useState("");
  const [formError, setFormError] = useState("");
  const [isPackageHovered, setIsPackageHovered] = useState(false);
  const [isPackageInView, setIsPackageInView] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const itineraryCards = itineraries.length ? itineraries : fallbackItineraries;
  const guideCards = guides.length
    ? guides
    : [
        {
          id: "alex",
          name: "Alex Chen",
          experienceYears: 14,
          specialties: ["High altitude pacing", "Glacier travel"],
          image: IMG.guide1,
        },
        {
          id: "sarah",
          name: "Sarah Mitchell",
          experienceYears: 9,
          specialties: ["Trail nutrition", "Mindfulness coaching"],
          image: IMG.guide2,
        },
        {
          id: "james",
          name: "James Okonkwo",
          experienceYears: 12,
          specialties: ["Rescue ops", "High passes"],
          image: IMG.guide3,
        },
      ];
  const offerCards = offers.length ? offers : fallbackOffers;

  useEffect(() => {
    const el = highlightRef.current;
    if (!el) return () => {};
    const id = setInterval(() => {
      const next = el.scrollLeft + el.clientWidth;
      if (next >= el.scrollWidth) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollTo({ left: next, behavior: "smooth" });
      }
    }, 3400);
    return () => clearInterval(id);
  }, [itineraryCards.length, guideCards.length, offerCards.length]);

  const scrollHighlights = (dir) => {
    const el = highlightRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  const startBooking = (itineraryId) => {
    const target = itineraryId ? `/book?itinerary=${itineraryId}` : "/book";
    sessionStorage.setItem("te_redirect", target);
    navigate(user ? target : "/login");
  };

  const highlightItems = [
    ...itineraryCards.slice(0, 4).map((it) => ({
      id: `it-${it.id}`,
      title: it.title,
      subtitle: `${it.difficulty} · ${it.durationDays} days`,
      badge: "Itinerary",
      accent: it.season,
      action: () => navigate(`/itineraries/${it.id}`),
    })),
    ...guideCards.slice(0, 3).map((g) => ({
      id: `guide-${g.id}`,
      title: g.name,
      subtitle: `${g.experienceYears} yrs · ${(g.specialties || []).join(", ")}`,
      badge: "Guide",
      accent: g.certifications?.[0] || "Certified",
      action: () => navigate(`/guides/${g.id}`),
    })),
    ...offerCards.map((o) => ({
      id: `offer-${o.id}`,
      title: o.title,
      subtitle: o.summary,
      badge: o.badge || "Offer",
      accent: o.code ? `Code: ${o.code}` : "Limited",
      action: () => startBooking(),
    })),
  ];
  const packageCards = packages.length ? packages : fallbackPackages;
  const loopPackages = packageCards.length ? [...packageCards, ...packageCards] : [];

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(media.matches);
    updatePreference();
    if (media.addEventListener) {
      media.addEventListener("change", updatePreference);
      return () => media.removeEventListener("change", updatePreference);
    }
    media.addListener(updatePreference);
    return () => media.removeListener(updatePreference);
  }, []);

  useEffect(() => {
    const target = packageRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsPackageInView(entry?.isIntersecting ?? true);
      },
      { threshold: 0.25 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const track = packageRef.current;
    if (!track || prefersReducedMotion || isPackageHovered || !isPackageInView || loopPackages.length === 0) return;
    let rafId;
    const step = () => {
      if (!track) return;
      track.scrollLeft += 0.35;
      const resetPoint = track.scrollWidth / 2;
      if (track.scrollLeft >= resetPoint) {
        track.scrollLeft = 0;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, isPackageHovered, isPackageInView, loopPackages.length]);

  const packageDrag = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const onPackagePointerDown = (event) => {
    const track = packageRef.current;
    if (!track) return;
    packageDrag.current = {
      active: true,
      startX: event.clientX,
      scrollLeft: track.scrollLeft,
    };
    if (event.currentTarget.setPointerCapture) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const onPackagePointerMove = (event) => {
    if (!packageDrag.current.active || !packageRef.current) return;
    const delta = event.clientX - packageDrag.current.startX;
    packageRef.current.scrollLeft = packageDrag.current.scrollLeft - delta;
  };

  const endPackageDrag = (event) => {
    if (event?.currentTarget?.releasePointerCapture) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    packageDrag.current.active = false;
  };

  const scrollPackagesBy = (direction) => {
    const track = packageRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
  };

  const sanitizeText = (value) => String(value ?? "").replace(/[<>]/g, "");

  const submitContact = async (event) => {
    event.preventDefault();
    setFormStatus("Submitting...");
    setFormError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name")?.trim(),
      email: form.get("email")?.trim(),
      message: form.get("message")?.trim(),
      honeypot: form.get("honeypot") ?? "",
    };
    if (!payload.name || !payload.email || (payload.message?.length || 0) < 20) {
      setFormError("Please complete all fields (20+ characters message).");
      setFormStatus("");
      return;
    }
    try {
      const res = await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (res.ok) {
        setFormStatus("Received. We will respond after security review.");
        event.currentTarget.reset();
      } else {
        setFormError(body.error || "Submission blocked.");
        setFormStatus("");
      }
    } catch (err) {
      setFormError("Network issue, please retry.");
      setFormStatus("");
    }
  };

  return (
    <div className="page">
      <section id="hero" className="hero" style={{ backgroundImage: `url(${IMG.hero})` }}>
        <div className="hero-content">
          <p className="eyebrow">Discover your next adventure</p>
          <h1>EXPLORE THE WORLD</h1>
          <p className="lead">Curated tours and experiences. Book securely and travel with confidence.</p>
          <a className="cta" href="#itineraries">Explore now</a>
        </div>
      </section>

      <section className="section auto-section">
        <div className="section-header">
          <div>
            <p className="eyebrow">Guides • Itineraries • Offers</p>
            <h2>Featured Tours & Highlights</h2>
          </div>
          <div className="scroll-controls">
            <button type="button" className="circle-btn" onClick={() => scrollHighlights(-1)}>‹</button>
            <button type="button" className="circle-btn" onClick={() => scrollHighlights(1)}>›</button>
          </div>
        </div>
        <div className="highlight-strip" ref={highlightRef}>
          {highlightItems.map((item) => (
            <div className="highlight-card" key={item.id}>
              <div className="pill">{item.badge}</div>
              <h3>{item.title}</h3>
              <p className="muted">{item.subtitle}</p>
              <div className="tag subtle">{item.accent}</div>
              <button className="outline-btn" type="button" onClick={item.action}>View</button>
            </div>
          ))}
        </div>
      </section>

      <section className="section package-section">
        <div className="section-header">
          <div>
            <p className="eyebrow">Tours & Packages</p>
            <h2>Tours Ready to Book</h2>
          </div>
          <div className="scroll-controls">
            <button type="button" className="circle-btn" onClick={() => scrollPackagesBy(-1)} aria-label="Scroll packages left">‹</button>
            <button type="button" className="circle-btn" onClick={() => scrollPackagesBy(1)} aria-label="Scroll packages right">›</button>
          </div>
        </div>
        <div
          className="package-carousel"
          ref={packageRef}
          onMouseEnter={() => setIsPackageHovered(true)}
          onMouseLeave={() => setIsPackageHovered(false)}
          onPointerDown={onPackagePointerDown}
          onPointerMove={onPackagePointerMove}
          onPointerUp={endPackageDrag}
          onPointerLeave={endPackageDrag}
          role="region"
          aria-label="Tour Explor packages"
        >
          {loopPackages.map((pkg, index) => (
            <div key={`${pkg.id}-${index}`} className="package-card">
              <div className="package-image" style={{ backgroundImage: `url(${pkg.heroImageUrl})` }} role="img" aria-label={sanitizeText(pkg.name)} />
              <div className="package-body">
                <div className="tag">{sanitizeText(pkg.difficulty)}</div>
                <h3>{sanitizeText(pkg.name)}</h3>
                <div className="package-meta">
                  <span>{pkg.durationDays} days</span>
                  <span>From ${Number(pkg.startingPrice).toLocaleString()}</span>
                </div>
                <p className="muted">{sanitizeText(pkg.shortDescription)}</p>
                <div className="package-actions">
                  <button className="outline-btn" type="button" onClick={() => navigate(`/itineraries/${pkg.id}`)}>View Itinerary</button>
                  <button className="cta" type="button" onClick={() => startBooking(pkg.id)}>Book Now</button>
                </div>
              </div>
            </div>
          ))}
          {loopPackages.length === 0 && <div className="muted">Packages are loading.</div>}
        </div>
        {prefersReducedMotion && <div className="muted" style={{ marginTop: "0.6rem" }}>Auto-scroll disabled due to reduced-motion preference.</div>}
      </section>

      <section id="itineraries" className="section">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <h2>Itinerary Highlights</h2>
          <span className="tag">Dynamic pricing by group size</span>
        </div>
        <div className="card-grid">
          {itineraryCards.map((itinerary) => (
            <Link className="itinerary-card link-card" key={itinerary.id} to={`/itineraries/${itinerary.id}`}>
              {itinerary.image && <img src={itinerary.image} alt={itinerary.title} className="itinerary-img" />}
              <div className="itinerary-body">
                <h3>{itinerary.title}</h3>
                <div className="itinerary-meta">
                  <span role="img" aria-label="calendar">📅</span> {itinerary.season}
                </div>
              <div className="itinerary-meta">
                <span role="img" aria-label="difficulty">🧭</span> {itinerary.difficulty} · {itinerary.durationDays} days
              </div>
              <p className="muted">{itinerary.summary}</p>
              <button
                className="outline-btn"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  startBooking(itinerary.id);
                }}
              >
                Book this tour
              </button>
            </div>
          </Link>
        ))}
      </div>
    </section>

      <section id="guides" className="guides-section">
        <div className="section-header">
          <div>
            <p className="eyebrow">Expert team</p>
            <h2>Guide Spotlight</h2>
          </div>
        </div>
        <div className="card-grid">
          {(guides.length ? guides : [
            { id: "alex", name: "Alex Chen", experienceYears: 14, specialties: ["High altitude pacing", "Glacier travel"], image: IMG.guide1 },
            { id: "sarah", name: "Sarah Mitchell", experienceYears: 9, specialties: ["Trail nutrition", "Mindfulness coaching"], image: IMG.guide2 },
          ]).map((guide) => (
            <Link className="guide-card link-card" key={guide.id} to={`/guides/${guide.id}`}>
              {guide.image && (
                <div className="guide-img-wrap">
                  <img src={guide.image} alt={guide.name} className="guide-img-full" />
                </div>
              )}
              <div className="itinerary-body">
                <span className="badge-guide">Lead Guide</span>
                <h3>{guide.name}</h3>
                <div className="itinerary-meta">
                  <span role="img" aria-label="badge">🎖️</span> {guide.experienceYears} yrs experience
                </div>
                <p className="muted">{guide.specialties?.join(", ")}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="blogs" className="section">
        <h2>Latest Blogs</h2>
        <div className="card-grid">
          {(blogs.length ? blogs : [
            { id: "mfa", title: "MFA by Default", body: "Why we require multi-factor authentication before accepting booking payments.", image: IMG.trail },
            { id: "altitude", title: "Altitude Ethics", body: "Pace-control policy prevents summit fever and protects porter wellbeing.", image: IMG.mountain },
            { id: "eco", title: "Eco-positive Trekking", body: "Low-waste camps and local co-ops form our operating baseline.", image: IMG.lake },
          ]).map((blog) => (
            <div className="itinerary-card" key={blog.id}>
              {blog.image && <img src={blog.image} alt={blog.title} className="itinerary-img" />}
              <div className="itinerary-body">
                <h3>{blog.title}</h3>
                <p className="muted">{blog.body?.slice(0, 120)}...</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="section" style={{ background: "#f2fbfd" }}>
        <h2>About Tour Explor</h2>
        <p>We are a global tour operator offering curated experiences—from mountain treks to cultural tours. Secure bookings, verified guides, and memorable adventures worldwide.</p>
      </section>

      <section id="contact" className="section">
        <div className="panel">
          <h2>Contact</h2>
          <p>Tell us your goals. Every submission is rate-limited and server-validated.</p>
          <form onSubmit={submitContact} noValidate>
            <div>
              <label htmlFor="name">Name</label>
              <input id="name" name="name" required minLength={2} aria-required="true" />
            </div>
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required aria-required="true" />
            </div>
            <div>
              <label htmlFor="message">Message</label>
              <textarea id="message" name="message" rows="4" required minLength={20} aria-required="true"></textarea>
            </div>
            <input type="text" name="honeypot" id="honeypot" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
            <button className="cta" type="submit">Send securely</button>
            {formStatus && <small style={{ color: "#2C5F2D" }}>{formStatus}</small>}
            {formError && <small style={{ color: "red" }}>{formError}</small>}
          </form>
        </div>
      </section>
    </div>
  );
}

function AuthLayout({ children, title }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand" style={{ marginBottom: "1.5rem" }}>
          <img className="logo-mark-img" src={IMG.logo} alt="Tour Explor logo" />
          <div>
            <div className="brand-title">Tour Explor</div>
            <div className="brand-sub">Tours & experiences worldwide</div>
          </div>
        </div>
        <h2 style={{ margin: "0 0 0.25rem" }}>{title}</h2>
        <div className="federated">
          {["Google", "Facebook", "Apple"].map((provider) => (
            <button key={provider} className="fed-btn" type="button">
              Continue with {provider}
            </button>
          ))}
        </div>
        <div className="or-row">
          <span />
          <span>OR</span>
          <span />
        </div>
        {children}
      </div>
      <div className="auth-visual" style={{ backgroundImage: `url(${IMG.login})` }}>
        <div className="auth-visual-text">
          <h1>Hiking the Ancient Pine Forest</h1>
          <p>Secure bookings, verified guides. Identity verified, MFA enforced.</p>
        </div>
      </div>
    </div>
  );
}

function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const initialMode = location.pathname.includes("signup") ? "signup" : "login";
  const [mode, setMode] = useState(initialMode);
  const [formError, setFormError] = useState("");
  const [status, setStatus] = useState("");
  const [userId, setUserId] = useState("");
  const [mfaToken, setMfaToken] = useState("");
  const [password, setPassword] = useState("");
  const [verifyUserId, setVerifyUserId] = useState("");
  const [verifyToken, setVerifyToken] = useState("");
  const [verifyStatus, setVerifyStatus] = useState("");
  const [signupInfo, setSignupInfo] = useState(null);

  useEffect(() => {
    const redirect = location.state?.redirect || new URLSearchParams(location.search).get("redirect");
    if (redirect && typeof sessionStorage !== "undefined") sessionStorage.setItem("te_redirect", redirect);
  }, [location.state?.redirect, location.search]);

  const toggleMode = (nextMode) => {
    setMode(nextMode);
    setFormError("");
    setStatus("");
    setUserId("");
    setMfaToken("");
    setPassword("");
    setSignupInfo(null);
    navigate(nextMode === "signup" ? "/signup" : "/login");
  };

  const strength = useMemo(() => {
    const checks = [
      password.length >= 12,
      /[A-Z]/.test(password),
      /[a-z]/.test(password),
      /[0-9]/.test(password),
      /[^A-Za-z0-9]/.test(password),
    ];
    const score = checks.filter(Boolean).length;
    const labels = ["Very weak", "Weak", "Fair", "Strong", "Excellent"];
    return { score, label: labels[Math.max(0, score - 1)] };
  }, [password]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setStatus("Submitting...");
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email")?.toString().trim();
    const pwd = password;

    try {
      if (mode === "signup") {
        const name = formData.get("name")?.toString().trim();
        const res = await apiFetch("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ email, password: pwd, fullName: name }),
        });
        const body = await getJsonSafe(res);
        if (!res.ok) throw new Error(authErrorMessage(body.error) || "Signup failed. Check that the backend is running.");
        setSignupInfo({
          userId: body.userId,
          verificationToken: body.verificationToken,
          mfaSecret: body.mfaSecret,
          email: email || "",
        });
        setVerifyUserId(body.userId || "");
        setVerifyToken(body.verificationToken || "");
        setStatus("Account created. Save the details below, then sign in.");
        setMode("login");
        navigate("/login");
        return;
      }

      // login flow
      if (!userId) {
        const res = await apiFetch("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password: pwd }),
        });
        const body = await getJsonSafe(res);
        if (!res.ok) throw new Error(authErrorMessage(body.error) || "Login failed. Check that the backend is running.");
        setUserId(body.userId);
        setStatus("MFA required. Enter your TOTP token to continue.");
        return;
      } else {
        const res = await apiFetch("/api/auth/mfa", {
          method: "POST",
          body: JSON.stringify({ userId, token: mfaToken }),
        });
        const body = await getJsonSafe(res);
        if (!res.ok) throw new Error(authErrorMessage(body.error) || "MFA failed. Check that the backend is running.");
        setStatus("Authenticated. Redirecting...");
        const target = sessionStorage.getItem("te_redirect") || location.state?.redirect || "/";
        sessionStorage.removeItem("te_redirect");
        await refresh();
        setTimeout(() => navigate(target), 200);
      }
    } catch (err) {
      setFormError(err.message);
      setStatus("");
    }
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    setVerifyStatus("Verifying...");
    setFormError("");
    try {
      const res = await apiFetch("/api/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ userId: verifyUserId || userId, token: verifyToken }),
      });
      const body = await getJsonSafe(res);
      if (!res.ok) throw new Error(body.error || "Verification failed. Check that the backend is running.");
      setVerifyStatus("Email verified. You can book now.");
      await refresh();
    } catch (err) {
      setVerifyStatus("");
      setFormError(err.message);
    }
  };

  const isAdminRedirect = location.state?.from === "admin" || (typeof sessionStorage !== "undefined" && sessionStorage.getItem("te_redirect")?.startsWith("/admin"));

  return (
    <AuthLayout title={mode === "login" ? "Sign in" : "Create account"}>
      {mode === "login" && isAdminRedirect && (
        <div className="alert" style={{ background: "rgba(13, 148, 136, 0.12)", border: "1px solid rgba(13, 148, 136, 0.4)", color: "#f1f5f9", marginBottom: "1rem" }}>
          <strong>Admin access required.</strong> Log in with your admin account to access the panel.
        </div>
      )}
      <form className="auth-form" onSubmit={handleAuthSubmit}>
        {mode === "signup" && (
          <>
            <p className="muted" style={{ fontSize: "0.85rem", marginBottom: "0.75rem" }}>
              Full name (3+ chars), valid email, password: 12+ chars with uppercase, lowercase, number, and symbol (e.g. !@#$).
            </p>
            <label htmlFor="signup-name">Full name</label>
            <div className="input-wrap">
              <input id="signup-name" name="name" type="text" placeholder="e.g. John Doe" autoComplete="name" required minLength={3} />
            </div>
          </>
        )}
        <label htmlFor="auth-email">Email address</label>
        <div className="input-wrap">
          <input id="auth-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
        </div>
        <label htmlFor="auth-password">Password</label>
        <div className="input-wrap">
          <input
            id="auth-password"
            name="password"
            type="password"
            placeholder={mode === "signup" ? "e.g. MyPass123!" : "Your password"}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            required
            minLength={mode === "signup" ? 12 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="strength-meter">
          <div className="strength-meter-bar" style={{ width: `${(strength.score / 5) * 100}%` }} />
          <small className="muted">Strength: {strength.label}{mode === "signup" ? " · Need: 12+ chars, A-Z, a-z, 0-9, symbol" : ""}</small>
        </div>
        {mode === "login" && userId && (
          <>
            <label htmlFor="mfa-token">MFA Token</label>
            <div className="input-wrap">
              <input
                id="mfa-token"
                name="mfaToken"
                type="text"
                placeholder="123456"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={mfaToken}
                onChange={(e) => setMfaToken(e.target.value)}
                required
              />
            </div>
            {isAdminRedirect && (
              <p className="muted" style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>
                Admin: use your MFA code from your authenticator app, or the bypass code if configured on the server.
              </p>
            )}
          </>
        )}
        {mode === "login" && <Link to="/reset" className="muted-link">Forgot password?</Link>}
        <button type="submit" className="cta full">
          {mode === "login" ? (userId ? "Verify MFA" : "Login") : "Create account"}
        </button>
        {status && <small style={{ color: "#2C5F2D" }}>{status}</small>}
        {formError && <small style={{ color: "red" }}>{formError}</small>}
        <div style={{ marginTop: "0.6rem" }}>
          {mode === "login" ? (
            <>Don’t have an account? <button type="button" className="link-btn" onClick={() => toggleMode("signup")}>Create an account</button></>
          ) : (
            <>Already have an account? <button type="button" className="link-btn" onClick={() => toggleMode("login")}>Sign in</button></>
          )}
        </div>
      </form>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <h4>Verify Email Token</h4>
        <form className="auth-form" onSubmit={handleVerifyEmail}>
          <input
            name="verifyUser"
            placeholder="User ID (from signup email)"
            value={verifyUserId}
            onChange={(e) => setVerifyUserId(e.target.value)}
          />
          <input
            name="verifyToken"
            placeholder="Verification token"
            value={verifyToken}
            onChange={(e) => setVerifyToken(e.target.value)}
            required
          />
          <button type="submit" className="outline-btn">Verify Email</button>
        </form>
        {verifyStatus && <small style={{ color: "#2C5F2D" }}>{verifyStatus}</small>}
      </div>

      {signupInfo && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-card modal-card-mfa">
            <h3>Set up Google Authenticator</h3>
            <p className="muted">Scan the QR code with Google Authenticator (or another TOTP app) to add Tour Explor.</p>
            <div className="mfa-qr-wrap">
              <QRCodeSVG
                value={(() => {
                  const issuer = "Tour Explor";
                  const label = signupInfo.email ? `${issuer}:${signupInfo.email}` : issuer;
                  return `otpauth://totp/${encodeURIComponent(label)}?secret=${encodeURIComponent(signupInfo.mfaSecret)}&issuer=${encodeURIComponent(issuer)}`;
                })()}
                size={200}
                level="M"
                includeMargin={true}
                aria-label="QR code for Google Authenticator"
              />
            </div>
            <p className="muted" style={{ fontSize: "0.85rem", marginTop: "0.5rem" }}>
              Or enter this secret manually: <code className="mfa-secret-inline">{signupInfo.mfaSecret}</code>
            </p>
            <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "1rem 0" }} />
            <p className="muted" style={{ marginBottom: "0.5rem" }}>Also save these for email verification:</p>
            <div className="modal-grid">
              <label>User ID</label>
              <code>{signupInfo.userId}</code>
              <label>Verify Email Token</label>
              <code>{signupInfo.verificationToken}</code>
            </div>
            <div className="modal-actions">
              <button type="button" className="cta" onClick={() => setSignupInfo(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}

function GuidesPage() {
  const guides = useFetch("/api/guides");
  const list = guides.length
    ? guides
    : [
        {
          id: "alex",
          name: "Alex Chen",
          experienceYears: 14,
          specialties: ["High altitude pacing", "Glacier travel"],
          image: IMG.guide1,
        },
        {
          id: "sarah",
          name: "Sarah Mitchell",
          experienceYears: 9,
          specialties: ["Trail nutrition", "Mindfulness coaching"],
          image: IMG.guide2,
        },
        {
          id: "james",
          name: "James Okonkwo",
          experienceYears: 12,
          specialties: ["Rescue ops", "High passes"],
          image: IMG.guide3,
        },
      ];
  return (
    <div className="page guides-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Expert team</p>
          <h2>Our Guides</h2>
        </div>
      </div>
      <p className="muted" style={{ maxWidth: "42ch", marginBottom: "1.5rem" }}>Meet the certified team that leads and protects every expedition.</p>
      <div className="card-grid">
        {list.map((guide) => (
          <Link className="guide-card link-card" key={guide.id} to={`/guides/${guide.id}`}>
            {guide.image && (
              <div className="guide-img-wrap">
                <img src={guide.image} alt={guide.name} className="guide-img-full" />
              </div>
            )}
            <div className="itinerary-body">
              <span className="badge-guide">Lead Guide</span>
              <h3>{guide.name}</h3>
              <div className="itinerary-meta">
                <span role="img" aria-label="badge">🎖️</span> {guide.experienceYears} yrs experience
              </div>
              <p className="muted">{guide.specialties?.join(", ")}</p>
              <small className="muted">{guide.certifications?.join(", ") || "Wilderness certified"}</small>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function GuideDetailPage() {
  const { id } = useParams();
  const guides = useFetch("/api/guides");
  const { user } = useAuth();
  const navigate = useNavigate();
  const guide = guides.find((g) => g.id === id);
  if (!guide) {
    return (
      <div className="page section">
        <h2>Guide not found</h2>
        <Link to="/guides" className="nav-link">Back to guides</Link>
      </div>
    );
  }
  return (
    <div className="page section">
      <Link to="/guides" className="muted-link" style={{ display: "inline-block", marginBottom: "1.5rem", fontWeight: 600 }}>← Back to guides</Link>
      <div className="detail-layout">
        <div>
          <div className="guide-detail-hero">
            <img src={guide.image} alt={guide.name} />
          </div>
        </div>
        <div className="detail-info">
          <div className="badge">Lead Guide</div>
          <h2 style={{ margin: "0 0 0.5rem", fontSize: "clamp(1.75rem, 3vw, 2.25rem)" }}>{guide.name}</h2>
          <div className="rating-row" style={{ marginBottom: "0.75rem" }}>
            <span role="img" aria-label="star">⭐</span> 4.9 · {guide.experienceYears} yrs experience
          </div>
          <p className="muted" style={{ marginBottom: "1.25rem" }}>{guide.specialties?.join(", ")}</p>

          <h4 style={{ margin: "0 0 0.5rem", fontSize: "1rem", color: "var(--ink-soft)" }}>Certifications</h4>
          <ul className="checklist">
            {(guide.certifications && guide.certifications.length
              ? guide.certifications
              : ["Wilderness First Responder", "Avalanche Safety"]).map((c) => (
                <li key={c}>{c}</li>
            ))}
          </ul>

          <div className="facts-row">
            <div className="fact-box">
              <div className="fact-value">{guide.experienceYears}</div>
              <div className="fact-label">Years guiding</div>
            </div>
            <div className="fact-box">
              <div className="fact-value">100%</div>
              <div className="fact-label">Expert-led</div>
            </div>
            <div className="fact-box">
              <div className="fact-value">24/7</div>
              <div className="fact-label">Support</div>
            </div>
          </div>

          <div className="cta-row">
            <button
              className="cta"
              type="button"
              onClick={() => {
                const target = "/book";
                sessionStorage.setItem("te_redirect", target);
                navigate(user ? target : "/login");
              }}
            >
              Book with {guide.name}
            </button>
            <button className="outline-btn" type="button" onClick={() => window.location.href = "/home#contact"}>Ask about availability</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ItineraryDetailPage() {
  const { id } = useParams();
  const itineraries = useItineraries();
  const [selected, setSelected] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const match = itineraries.find((i) => i.id === id);
  if (!match) {
    return (
      <div className="page section">
        <h2>Itinerary not found</h2>
        <Link to="/itineraries" className="nav-link">Back to itineraries</Link>
      </div>
    );
  }
  return (
    <div className="page section">
      <Link to="/itineraries" className="muted-link">← Back to itineraries</Link>
      <div className="detail-layout">
        <div>
          <div className="detail-hero">
            <img src={selected || match.image} alt={match.title} />
          </div>
          <div className="detail-thumbs">
            {[match.image, ...(match.gallery || [])]
              .filter(Boolean)
              .slice(0, 4)
              .map((img, idx) => (
                <button
                  key={idx}
                  className={`thumb ${selected === img ? "active" : ""}`}
                  type="button"
                  onClick={() => setSelected(img)}
                >
                  <img src={img} alt={`${match.title} ${idx}`} />
                </button>
              ))}
          </div>
        </div>
        <div className="detail-info">
          <div className="badge">Featured Tour</div>
          <h2>{match.title}</h2>
          <div className="rating-row">
            <span role="img" aria-label="star">⭐</span> 4.8 (124 reviews) · In season: {match.season}
          </div>
          <div className="price-row">
            <div className="price">${match.priceRule?.basePrice ?? 500}</div>
            <div className="old-price">${Math.round((match.priceRule?.basePrice ?? 500) * 1.2)}</div>
            <div className="discount">Save 20%</div>
          </div>
          <p className="muted">{match.summary}</p>

          <h4>Includes</h4>
          <ul className="checklist">
            <li>Certified expert guide</li>
            <li>Safety briefing + gear check</li>
            <li>Acclimatization schedule</li>
            <li>Rescue radio + first aid kit</li>
          </ul>

          <h4>Facts</h4>
          <div className="facts-row">
            <div className="fact-box">
              <div className="fact-value">{match.durationDays}</div>
              <div className="fact-label">Days</div>
            </div>
            <div className="fact-box">
              <div className="fact-value">{match.difficulty}</div>
              <div className="fact-label">Difficulty</div>
            </div>
            <div className="fact-box">
              <div className="fact-value">2-10</div>
              <div className="fact-label">Group size</div>
            </div>
            <div className="fact-box">
              <div className="fact-value">100%</div>
              <div className="fact-label">Guided</div>
            </div>
          </div>

          <div className="cta-row">
            <button
              className="cta"
              type="button"
              onClick={() => {
                const target = `/book?itinerary=${id}`;
                sessionStorage.setItem("te_redirect", target);
                navigate(user ? target : "/login");
              }}
            >
              Reserve this tour
            </button>
            <button
              className="outline-btn"
              type="button"
              onClick={() => {
                window.location.href = "/home#contact";
              }}
            >
              Ask an expert
            </button>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: "1.5rem" }}>
        <h3>Route plan</h3>
        <ul className="day-list">
          {(match.days || []).map((d) => (
            <li key={d.day}><strong>Day {d.day}:</strong> {d.title} — {d.description}</li>
          ))}
        </ul>
      </div>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <h3>You Might Also Like</h3>
        <div className="card-grid">
          {(itineraries.filter((i) => i.id !== id).slice(0, 4)).map((it) => (
            <Link key={it.id} to={`/itineraries/${it.id}`} className="itinerary-card link-card">
              {it.image && <img src={it.image} alt={it.title} className="itinerary-img" />}
              <div className="itinerary-body">
                <h4>{it.title}</h4>
                <div className="price" style={{ fontSize: "1.2rem" }}>${it.priceRule?.basePrice ?? 500}</div>
                <button className="outline-btn" type="button">Add</button>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function ItineraryIndexPage() {
  const itineraries = useItineraries();
  const fallbackImage = IMG.trail;
  const list = itineraries.length ? itineraries : fallbackItineraries;
  return (
    <div className="page section">
      <h2>Itineraries</h2>
      <div className="card-grid">
        {list.map((itinerary) => (
          <Link className="itinerary-card link-card" key={itinerary.id} to={`/itineraries/${itinerary.id}`}>
            {(itinerary.image || fallbackImage) && (
              <img src={itinerary.image || fallbackImage} alt={itinerary.title} className="itinerary-img" />
            )}
            <div className="itinerary-body">
              <h3>{itinerary.title}</h3>
              <div className="itinerary-meta">
                <span role="img" aria-label="calendar">📅</span> {itinerary.season}
              </div>
              <div className="itinerary-meta">
                <span role="img" aria-label="difficulty">🧭</span> {itinerary.difficulty} · {itinerary.durationDays} days
              </div>
              <p className="muted">{itinerary.summary}</p>
              <button className="outline-btn" type="button">Learn more</button>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function AdminDashboard() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [audit, setAudit] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [contacts, setContacts] = useState([]);

  const submitJson = async (url, body) => {
    setStatus("Submitting...");
    setError("");
    try {
      const res = await apiFetch(url, {
        method: "POST",
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setStatus("Saved.");
      return data;
    } catch (err) {
      setError(err.message);
      setStatus("");
      return null;
    }
  };

  const loadAudit = async () => {
    setStatus("Loading audit...");
    try {
      const res = await apiFetch("/api/admin/audit");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Audit load failed");
      setAudit(data);
      setStatus("Audit loaded");
    } catch (err) {
      setError(err.message);
      setStatus("");
    }
  };

  const loadBookings = async () => {
    setStatus("Loading bookings...");
    try {
      const res = await apiFetch("/api/admin/bookings");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bookings load failed");
      setBookings(data);
      setStatus("Bookings loaded");
    } catch (err) {
      setError(err.message);
      setStatus("");
    }
  };

  const loadContacts = async () => {
    setStatus("Loading contacts...");
    try {
      const res = await apiFetch("/api/admin/contacts");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Contacts load failed");
      setContacts(data);
      setStatus("Contacts loaded");
    } catch (err) {
      setError(err.message);
      setStatus("");
    }
  };

  const handleItinerary = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await submitJson("/api/admin/itineraries", {
      title: form.get("title"),
      summary: form.get("summary"),
      season: form.get("season"),
      difficulty: form.get("difficulty"),
      durationDays: Number(form.get("durationDays")),
      basePrice: Number(form.get("basePrice")),
      tiers: [],
      days: [{ day: 1, title: form.get("day1Title"), description: form.get("day1Desc") }],
    });
  };

  const handleBlog = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await submitJson("/api/admin/blogs", { title: form.get("title"), body: form.get("body") });
  };

  const handleGuide = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await submitJson("/api/admin/guides", {
      name: form.get("name"),
      experienceYears: Number(form.get("experienceYears")),
      specialties: form.get("specialties").split(",").map((s) => s.trim()).filter(Boolean),
      certifications: form.get("certifications").split(",").map((s) => s.trim()).filter(Boolean),
    });
  };

  useEffect(() => {
    loadBookings().catch(() => {});
    loadAudit().catch(() => {});
    loadContacts().catch(() => {});
  }, []);

  return (
    <div className="page section">
      <h2>Admin Dashboard</h2>
      <p>You are authenticated; create and audit content below.</p>
      {status && <div className="alert success">{status}</div>}
      {error && <div className="alert error">{error}</div>}

      <div className="grid">
        <div className="card">
          <h3>Create Itinerary</h3>
          <form onSubmit={handleItinerary} className="admin-form">
            <input name="title" placeholder="Title" required />
            <input name="summary" placeholder="Summary" required />
            <input name="season" placeholder="Season" required />
            <select name="difficulty" required defaultValue="Moderate">
              <option>Easy</option>
              <option>Moderate</option>
              <option>Challenging</option>
            </select>
            <input name="durationDays" type="number" min="1" placeholder="Duration days" required />
            <input name="basePrice" type="number" min="1" placeholder="Base price" required />
            <input name="day1Title" placeholder="Day 1 title" required />
            <input name="day1Desc" placeholder="Day 1 description" required />
            <button className="cta" type="submit">Save Itinerary</button>
          </form>
        </div>

        <div className="card">
          <h3>Create Blog</h3>
          <form onSubmit={handleBlog} className="admin-form">
            <input name="title" placeholder="Title" required />
            <textarea name="body" rows="4" placeholder="Content" required />
            <button className="cta" type="submit">Save Blog</button>
          </form>
        </div>

        <div className="card">
          <h3>Create Guide</h3>
          <form onSubmit={handleGuide} className="admin-form">
            <input name="name" placeholder="Name" required />
            <input name="experienceYears" type="number" min="0" placeholder="Experience years" required />
            <input name="specialties" placeholder="Specialties (comma-separated)" />
            <input name="certifications" placeholder="Certifications (comma-separated)" />
            <button className="cta" type="submit">Save Guide</button>
          </form>
        </div>
      </div>

      <div className="panel" style={{ marginTop: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Audit Logs</h3>
          <button className="cta secondary" type="button" onClick={loadAudit}>Refresh</button>
        </div>
        <div className="audit-list">
          {audit.slice(0, 20).map((a) => (
            <div key={a.id} className="audit-row">
              <strong>{a.action}</strong> · {a.userId || "system"} · {new Date(a.createdAt).toLocaleString()}
            </div>
          ))}
        </div>
      </div>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Recent Bookings</h3>
          <button className="cta secondary" type="button" onClick={loadBookings}>Refresh</button>
        </div>
        <div className="audit-list">
          {bookings.map((b) => (
            <div key={b.id} className="audit-row">
              #{b.id} · Itinerary: {b.itineraryId} · People: {b.people} · Contact: {b.userEmail || b.userPhone || "N/A"} · Price: {b.totalPrice}
            </div>
          ))}
        </div>
      </div>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Contact Messages</h3>
          <button className="cta secondary" type="button" onClick={loadContacts}>Refresh</button>
        </div>
        <div className="audit-list">
          {contacts.map((c) => (
            <div key={c.id} className="audit-row">
              {c.name} · {c.email} · {(c.message || "").slice(0, 120)}{c.message?.length > 120 ? "..." : ""}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BlogsPage() {
  const blogs = useFetch("/api/blogs");
  const list = blogs.length
    ? blogs
    : [
        { id: "b1", title: "MFA by Default", body: "Why we require multi-factor authentication before accepting booking payments.", image: IMG.trail },
        { id: "b2", title: "Altitude Ethics", body: "Pace-control policy prevents summit fever and protects porter wellbeing.", image: IMG.mountain },
        { id: "b3", title: "Eco-positive Trekking", body: "Low-waste camps and porter welfare commitments across every itinerary.", image: IMG.lake },
        { id: "b4", title: "Gear Audit Playbook", body: "Exactly how we check traction devices, radios, and first-aid before departure.", image: IMG.city },
        { id: "b5", title: "Family-friendly Routes", body: "Expert-led pacing and cultural nights designed for families.", image: IMG.beach },
      ];
  return (
    <div className="page section">
      <h2>Blogs</h2>
      <div className="card-grid">
        {list.map((blog) => (
          <div className="itinerary-card" key={blog.id}>
            {blog.image && <img src={blog.image} alt={blog.title} className="itinerary-img" />}
            <div className="itinerary-body">
              <h3>{blog.title}</h3>
              <p className="muted">{blog.body?.slice(0, 140)}...</p>
              <button className="outline-btn" type="button">Read</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfilePage() {
  const { user, loading, refresh } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    fullName: "",
    phone: "",
    emergencyContact: "",
    preferences: "",
    photoUrl: "",
  });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setProfile((prev) => ({ ...prev, ...(user || {}) }));
    }
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      sessionStorage.setItem("te_redirect", "/profile");
      navigate("/login");
    }
  }, [loading, user, navigate]);

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfile((prev) => ({ ...prev, photoUrl: reader.result?.toString() || "" }));
    };
    reader.readAsDataURL(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus("Saving...");
    setError("");
    const payload = {
      fullName: profile.fullName,
      phone: profile.phone || undefined,
      emergencyContact: profile.emergencyContact || undefined,
      preferences: profile.preferences || undefined,
      photoUrl: profile.photoUrl || undefined,
    };
    try {
      const res = await apiFetch("/api/me", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error || "Update failed");
        setStatus("");
        return;
      }
      setStatus("Profile updated");
      await refresh();
    } catch (err) {
      setError(err.message);
      setStatus("");
    }
  };

  return (
    <div className="page section">
      <h2>Your Profile</h2>
      <div className="profile-grid">
        <div className="profile-card">
          {profile?.photoUrl ? (
            <img src={profile.photoUrl} alt={profile.fullName} className="profile-photo" />
          ) : (
            <div className="profile-placeholder">Add Photo</div>
          )}
          <div className="profile-info">
            <h3>{profile?.fullName || "Name"}</h3>
            <p className="muted">{profile?.phone || "Phone not set"}</p>
            <p className="muted">{profile?.emergencyContact || "Emergency contact not set"}</p>
          </div>
        </div>
        <div className="panel">
          <h3>Edit Profile</h3>
          {status && <div className="alert success">{status}</div>}
          {error && <div className="alert error">{error}</div>}
          <form className="admin-form" onSubmit={submit}>
            <input
              name="fullName"
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
              placeholder="Full name"
              required
            />
            <input
              name="phone"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="Phone"
            />
            <input
              name="emergencyContact"
              value={profile.emergencyContact}
              onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
              placeholder="Emergency contact"
            />
            <input
              name="photoUrl"
              value={profile.photoUrl}
              onChange={(e) => setProfile({ ...profile, photoUrl: e.target.value })}
              placeholder="Photo URL (or use upload)"
            />
            <input type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0])} />
            <textarea
              name="preferences"
              value={profile.preferences}
              onChange={(e) => setProfile({ ...profile, preferences: e.target.value })}
              placeholder="Preferences"
              rows="3"
            />
            <button className="cta" type="submit">Save Profile</button>
          </form>
        </div>
      </div>
    </div>
  );
}

function BookingPage() {
  const itineraries = useItineraries();
  const { user, loading, verified, userId, refresh, markVerified } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const initial = params.get("itinerary") || "";
  const [selection, setSelection] = useState(initial);
  const [people, setPeople] = useState(2);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [bookings, setBookings] = useState([]);
  const [verifyToken, setVerifyToken] = useState("");
  const [verifyStatus, setVerifyStatus] = useState("");
  const [verifyError, setVerifyError] = useState("");
  const [resendLoading, setResendLoading] = useState(false);

  const itineraryMap = useMemo(() => Object.fromEntries(itineraries.map((i) => [i.id, i])), [itineraries]);
  const selected = itineraryMap[selection] || itineraries[0];

  useEffect(() => {
    if (!loading && !user) {
      sessionStorage.setItem("te_redirect", location.pathname + location.search);
      navigate("/login");
    }
  }, [loading, user, location, navigate]);

  const priceFor = (itinerary, count) => {
    if (!itinerary) return 0;
    const tiers = itinerary.priceRule?.tiers || [];
    const tier = tiers.find((t) => count >= t.minPeople && count <= t.maxPeople);
    const base = itinerary.priceRule?.basePrice || 0;
    const perPerson = tier ? tier.pricePerPerson : base;
    return Math.round(perPerson * count);
  };

  const loadBookings = async () => {
    try {
      const res = await apiFetch("/api/bookings");
      const data = await getJsonSafe(res);
      if (!res.ok) throw new Error(data.error || "Load failed");
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (user) {
      loadBookings().catch(() => {});
    }
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    setStatus("Booking...");
    setError("");
    try {
      const res = await apiFetch("/api/bookings", {
        method: "POST",
        body: JSON.stringify({ itineraryId: selected?.id, people: Number(people) }),
      });
      const body = await getJsonSafe(res);
      if (!res.ok) throw new Error(body.error || "Booking failed");
      setStatus("Booking confirmed");
      setPeople(2);
      await loadBookings();
    } catch (err) {
      setStatus("");
      setError(err.message);
    }
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    setVerifyStatus("Verifying...");
    setVerifyError("");
    if (!verifyToken.trim()) {
      setVerifyError("Enter the verification token, or click 'Get new token' below.");
      setVerifyStatus("");
      return;
    }
    try {
      const res = await apiFetch("/api/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token: verifyToken.trim() }),
      });
      const body = await getJsonSafe(res);
      if (!res.ok) {
        const msg = body.error || (res.status === 401 ? "Session expired. Please log in again." : "Verification failed.");
        throw new Error(msg);
      }
      setVerifyStatus("Email verified. You can book now.");
      setVerifyToken("");
      markVerified();
      await refresh();
    } catch (err) {
      setVerifyError(
        err.message === "Invalid verification token"
          ? "Invalid or already-used token. Click 'Get new token' to receive a fresh one."
          : err.message
      );
      setVerifyStatus("");
    }
  };

  const handleResendVerification = async () => {
    setResendLoading(true);
    setVerifyError("");
    setVerifyStatus("");
    try {
      const res = await apiFetch("/api/auth/resend-verification", { method: "POST" });
      const body = await getJsonSafe(res);
      if (!res.ok) {
        const msg = body.error || (res.status === 401 ? "Session expired. Please log in again." : "Failed to get new token.");
        throw new Error(msg);
      }
      setVerifyToken(body.verificationToken || "");
      setVerifyStatus("New token generated. Click 'Verify email' below.");
    } catch (err) {
      setVerifyError(err.message);
    } finally {
      setResendLoading(false);
    }
  };

  const total = priceFor(selected, Number(people) || 1);

  return (
    <div className="page section">
      <h2>Secure Booking</h2>
      {user && verified && (
        <div className="verified-badge" style={{ marginBottom: "1rem", display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.35rem 0.75rem", borderRadius: "var(--radius)", background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0", fontSize: "0.9rem" }}>
          <span aria-hidden>✓</span>
          <span>Email verified — you can book</span>
        </div>
      )}
      {status && <div className="alert success">{status}</div>}
      {error && <div className="alert error">{error}</div>}

      {user && !verified && (
        <div className="panel" style={{ borderColor: "var(--accent)", background: "rgba(234, 88, 12, 0.06)", marginBottom: "1.5rem" }}>
          <h3 style={{ marginTop: 0 }}>Verify your email to book</h3>
          <p className="muted">Verification tokens are one-time use. If your token doesn’t work (e.g. already used or server restarted), click <strong>Get new token</strong> and then <strong>Verify email</strong>.</p>
          <form onSubmit={handleVerifyEmail} style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "flex-end", marginTop: "0.75rem" }}>
            <div style={{ flex: "1 1 200px" }}>
              <label htmlFor="booking-verify-token">Verification token</label>
              <input
                id="booking-verify-token"
                type="text"
                placeholder="Paste token or get a new one below"
                value={verifyToken}
                onChange={(e) => setVerifyToken(e.target.value)}
                style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "var(--radius)", border: "2px solid var(--border)" }}
              />
            </div>
            <button type="submit" className="cta" disabled={!!verifyStatus}>
              {verifyStatus || "Verify email"}
            </button>
          </form>
          <div style={{ marginTop: "0.75rem" }}>
            <button type="button" className="outline-btn" onClick={handleResendVerification} disabled={resendLoading}>
              {resendLoading ? "Getting token…" : "Get new token"}
            </button>
          </div>
          {verifyStatus && <small style={{ color: "var(--primary)", display: "block", marginTop: "0.5rem" }}>{verifyStatus}</small>}
          {verifyError && <small style={{ color: "red", display: "block", marginTop: "0.5rem" }}>{verifyError}</small>}
        </div>
      )}

      <div className="panel">
        <form className="admin-form" onSubmit={submit}>
          <label htmlFor="itinerary-select">Itinerary</label>
          <select
            id="itinerary-select"
            value={selected?.id}
            onChange={(e) => setSelection(e.target.value)}
          >
            {itineraries.map((it) => (
              <option key={it.id} value={it.id}>{it.title}</option>
            ))}
          </select>
          <label htmlFor="people">Number of people</label>
          <input
            id="people"
            type="number"
            min="1"
            max="12"
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
            required
          />
          <div className="price-row" style={{ marginTop: 0 }}>
            <div className="price">${total}</div>
            <div className="discount">Includes tiered pricing + taxes</div>
          </div>
          {selected?.priceRule?.tiers?.length > 0 && (
            <div className="tier-grid">
              {selected.priceRule.tiers.map((t, idx) => (
                <div key={idx} className="tier-chip">
                  {t.minPeople}-{t.maxPeople} people · ${t.pricePerPerson}/person
                </div>
              ))}
            </div>
          )}
          <button className="cta" type="submit" disabled={!verified}>
            {verified ? "Confirm Booking" : "Verify email above to book"}
          </button>
        </form>
      </div>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <h3>Booking History</h3>
        <div className="audit-list">
          {bookings.map((b) => (
            <div key={b.id} className="audit-row">
              <div><strong>{itineraryMap[b.itineraryId]?.title || b.itineraryId}</strong></div>
              <div>{b.people} people</div>
              <div>${b.totalPrice || b.calculatedTotal}</div>
              <div className="muted">{new Date(b.createdAt || Date.now()).toLocaleString()}</div>
            </div>
          ))}
          {bookings.length === 0 && <div className="muted">No bookings yet.</div>}
        </div>
      </div>
    </div>
  );
}

function ResetPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const strength = useMemo(() => {
    const checks = [
      newPassword.length >= 12,
      /[A-Z]/.test(newPassword),
      /[a-z]/.test(newPassword),
      /[0-9]/.test(newPassword),
      /[^A-Za-z0-9]/.test(newPassword),
    ];
    const score = checks.filter(Boolean).length;
    const labels = ["Very weak", "Weak", "Fair", "Strong", "Excellent"];
    return { score, label: labels[Math.max(0, score - 1)] };
  }, [newPassword]);

  const requestReset = async (e) => {
    e.preventDefault();
    setStatus("Sending reset token...");
    setError("");
    try {
      const res = await apiFetch("/api/auth/request-reset", { method: "POST", body: JSON.stringify({ email }) });
      const body = await getJsonSafe(res);
      if (!res.ok) throw new Error(body.error || "Request failed. Check that the backend is running.");
      setStatus("Token sent. Check your email inbox.");
    } catch (err) {
      setStatus("");
      setError(err.message);
    }
  };

  const submitReset = async (e) => {
    e.preventDefault();
    setStatus("Resetting password...");
    setError("");
    try {
      const res = await apiFetch("/api/auth/reset", {
        method: "POST",
        body: JSON.stringify({ email, token, newPassword }),
      });
      const body = await getJsonSafe(res);
      if (!res.ok) throw new Error(body.error || "Reset failed. Check that the backend is running.");
      setStatus("Password reset. Login with your new password.");
    } catch (err) {
      setStatus("");
      setError(err.message);
    }
  };

  return (
    <AuthLayout title="Reset Password">
      <form className="auth-form" onSubmit={requestReset}>
        <label>Email</label>
        <div className="input-wrap">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <button className="cta full" type="submit">Send Reset Token</button>
      </form>

      <div className="or-row">
        <span />
        <span>THEN</span>
        <span />
      </div>

      <form className="auth-form" onSubmit={submitReset}>
        <label>Reset Token</label>
        <div className="input-wrap">
          <input value={token} onChange={(e) => setToken(e.target.value)} required />
        </div>
        <label>New Password</label>
        <div className="input-wrap">
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        </div>
        <div className="strength-meter">
          <div className="strength-meter-bar" style={{ width: `${(strength.score / 5) * 100}%` }} />
          <small className="muted">Strength: {strength.label}</small>
        </div>
        <button className="cta full" type="submit">Reset Password</button>
      </form>
      {status && <div className="alert success" style={{ marginTop: "0.5rem" }}>{status}</div>}
      {error && <div className="alert error" style={{ marginTop: "0.5rem" }}>{error}</div>}
    </AuthLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/home" element={<Layout><HomePage /></Layout>} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/signup" element={<AuthPage />} />
          <Route path="/guides" element={<Layout><GuidesPage /></Layout>} />
          <Route path="/guides/:id" element={<Layout><GuideDetailPage /></Layout>} />
          <Route path="/itineraries" element={<Layout><ItineraryIndexPage /></Layout>} />
          <Route path="/itineraries/:id" element={<Layout><ItineraryDetailPage /></Layout>} />
          <Route path="/blogs" element={<Layout><BlogsPage /></Layout>} />
          <Route path="/profile" element={<Layout><ProfilePage /></Layout>} />
          <Route path="/book" element={<Layout><BookingPage /></Layout>} />
          <Route path="/bookings" element={<Layout><BookingPage /></Layout>} />
          <Route path="/reset" element={<ResetPage />} />
          <Route path="/admin" element={<AdminGate><AdminLayout /></AdminGate>}>
            <Route index element={<Overview />} />
            <Route path="bookings" element={<BookingsAdmin />} />
            <Route path="contacts" element={<ContactsAdmin />} />
            <Route path="itineraries" element={<ItinerariesAdmin />} />
            <Route path="guides" element={<GuidesAdmin />} />
            <Route path="blogs" element={<BlogsAdmin />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
