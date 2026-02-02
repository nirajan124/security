import express from "express";
import helmet from "helmet";
import csrf from "csurf";
import cookieParser from "cookie-parser";
import { nanoid } from "nanoid";
import { z } from "zod";
import { passwordPolicy, profileEncryptionKey, secureCookie, sessionConfig } from "./config/security.js";
import { connectMongo } from "./config/mongo.js";
import { InMemoryUserRepository } from "./infrastructure/persistence/InMemoryUserRepository.js";
import { InMemoryItineraryRepository } from "./infrastructure/persistence/InMemoryItineraryRepository.js";
import { InMemoryBookingRepository } from "./infrastructure/persistence/InMemoryBookingRepository.js";
import { InMemoryContactRepository } from "./infrastructure/persistence/InMemoryContactRepository.js";
import { InMemoryPackageRepository } from "./infrastructure/persistence/InMemoryPackageRepository.js";
import { InMemoryGuideRepository } from "./infrastructure/persistence/InMemoryGuideRepository.js";
import { InMemoryBlogRepository } from "./infrastructure/persistence/InMemoryBlogRepository.js";
import { InMemoryAuditLogger } from "./infrastructure/logging/InMemoryAuditLogger.js";
import { Argon2PasswordHasher } from "./infrastructure/security/Argon2PasswordHasher.js";
import { SpeakeasyMfaService } from "./infrastructure/security/SpeakeasyMfaService.js";
import { ConsoleMailService } from "./infrastructure/communication/ConsoleMailService.js";
import { InMemoryVerificationStore } from "./infrastructure/security/InMemoryVerificationStore.js";
import { InMemoryRateLimiter } from "./infrastructure/security/InMemoryRateLimiter.js";
import { InMemorySessionStore } from "./infrastructure/security/InMemorySessionStore.js";
import { AesGcmEncryption } from "./infrastructure/security/AesGcmEncryption.js";
import { MongoUserRepository } from "./infrastructure/persistence/MongoUserRepository.js";
import { MongoItineraryRepository } from "./infrastructure/persistence/MongoItineraryRepository.js";
import { MongoBookingRepository } from "./infrastructure/persistence/MongoBookingRepository.js";
import { MongoContactRepository } from "./infrastructure/persistence/MongoContactRepository.js";
import { MongoPackageRepository } from "./infrastructure/persistence/MongoPackageRepository.js";
import { MongoGuideRepository } from "./infrastructure/persistence/MongoGuideRepository.js";
import { MongoBlogRepository } from "./infrastructure/persistence/MongoBlogRepository.js";
import { MongoAuditLogger } from "./infrastructure/logging/MongoAuditLogger.js";
import { MongoSessionStore } from "./infrastructure/security/MongoSessionStore.js";
import { MongoVerificationStore } from "./infrastructure/security/MongoVerificationStore.js";
import { RegisterUserUseCase } from "./application/use-cases/RegisterUser.js";
import { LoginUserUseCase } from "./application/use-cases/LoginUser.js";
import { VerifyMfaUseCase } from "./application/use-cases/VerifyMfa.js";
import { VerifyEmailUseCase } from "./application/use-cases/VerifyEmail.js";
import { UpdateProfileUseCase } from "./application/use-cases/UpdateProfile.js";
import { RequestPasswordResetUseCase } from "./application/use-cases/RequestPasswordReset.js";
import { ResetPasswordUseCase } from "./application/use-cases/ResetPassword.js";
import { BookTripUseCase } from "./application/use-cases/BookTrip.js";
import { GetPublicPackagesUseCase } from "./application/use-cases/GetPublicPackages.js";
import { AdminCreateItineraryUseCase } from "./application/use-cases/AdminCreateItinerary.js";
import { AdminCreateBlogUseCase } from "./application/use-cases/AdminCreateBlog.js";
import { AdminCreateGuideUseCase } from "./application/use-cases/AdminCreateGuide.js";
import { AdminDeleteItineraryUseCase } from "./application/use-cases/AdminDeleteItinerary.js";
import { AdminDeleteBlogUseCase } from "./application/use-cases/AdminDeleteBlog.js";
import { AdminDeleteGuideUseCase } from "./application/use-cases/AdminDeleteGuide.js";
import { PriceRule } from "./domain/value-objects/PriceRule.js";
import { Itinerary } from "./domain/entities/Itinerary.js";
import { Guide } from "./domain/entities/Guide.js";
import { Blog } from "./domain/entities/Blog.js";
import { Role } from "./domain/value-objects/Role.js";
import { Email } from "./domain/value-objects/Email.js";
import { User } from "./domain/entities/User.js";
import { ContactMessage } from "./domain/entities/ContactMessage.js";
import { Package } from "./domain/entities/Package.js";

const app = express();
const encryption = new AesGcmEncryption(profileEncryptionKey);
const csrfProtection = csrf({
  cookie: { httpOnly: true, sameSite: "strict", secure: secureCookie, path: "/" },
});
app.use(helmet({ referrerPolicy: { policy: "no-referrer" } }));
// Allow slightly larger payloads to support small inline profile photos (data URIs).
app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());
app.use(csrfProtection);
app.use((req, res, next) => {
  // Expose CSRF token to the client in a non-HTTP-only cookie for fetch headers.
  const token = req.csrfToken();
  res.cookie("te_csrf", token, { sameSite: "strict", secure: secureCookie, path: "/" });
  res.locals.csrfToken = token;
  next();
});

let userRepo = new InMemoryUserRepository(encryption);
let itineraryRepo = new InMemoryItineraryRepository();
let bookingRepo = new InMemoryBookingRepository();
let contactRepo = new InMemoryContactRepository();
let packageRepo = new InMemoryPackageRepository();
let guideRepo = new InMemoryGuideRepository();
let blogRepo = new InMemoryBlogRepository();
let audit = new InMemoryAuditLogger();
const hasher = new Argon2PasswordHasher();
const mfa = new SpeakeasyMfaService();
const mailer = new ConsoleMailService();
let verification = new InMemoryVerificationStore();
const rateLimiter = new InMemoryRateLimiter({ maxTokens: 20, windowMs: 60_000 });
let sessionStore = new InMemorySessionStore();

if (process.env.MONGO_URI) {
  await connectMongo(process.env.MONGO_URI);
  userRepo = new MongoUserRepository(encryption);
  itineraryRepo = new MongoItineraryRepository();
  bookingRepo = new MongoBookingRepository();
  contactRepo = new MongoContactRepository();
  packageRepo = new MongoPackageRepository();
  guideRepo = new MongoGuideRepository();
  blogRepo = new MongoBlogRepository();
  audit = new MongoAuditLogger();
  verification = new MongoVerificationStore();
  sessionStore = new MongoSessionStore();
}

const registerUser = new RegisterUserUseCase(userRepo, passwordPolicy, hasher, mailer, verification, audit, mfa);
const loginUser = new LoginUserUseCase(userRepo, hasher, audit, rateLimiter);
const verifyMfa = new VerifyMfaUseCase(userRepo, mfa, sessionStore, audit, sessionConfig);
const verifyEmail = new VerifyEmailUseCase(userRepo, verification, audit);
const updateProfile = new UpdateProfileUseCase(userRepo, audit);
const requestReset = new RequestPasswordResetUseCase(userRepo, verification, mailer, audit);
const resetPassword = new ResetPasswordUseCase(userRepo, verification, passwordPolicy, hasher, audit);
const bookTrip = new BookTripUseCase(bookingRepo, itineraryRepo, userRepo, audit);
const getPublicPackages = new GetPublicPackagesUseCase(packageRepo);
const adminCreateItinerary = new AdminCreateItineraryUseCase(itineraryRepo, audit, userRepo);
const adminCreateBlog = new AdminCreateBlogUseCase(blogRepo, audit, userRepo);
const adminCreateGuide = new AdminCreateGuideUseCase(guideRepo, userRepo, audit);
const adminDeleteItinerary = new AdminDeleteItineraryUseCase(itineraryRepo, audit, userRepo);
const adminDeleteBlog = new AdminDeleteBlogUseCase(blogRepo, audit, userRepo);
const adminDeleteGuide = new AdminDeleteGuideUseCase(guideRepo, audit, userRepo);

// Admin seed credentials must satisfy password policy (12+ chars, upper/lower/digit/symbol).
const adminEmail = "nirajan20@gmail.com";
const adminPassword = process.env.ADMIN_PASSWORD || "Admin!23456789";
// Default TOTP seed (Base32). Use a 16-char key for widest compatibility; override with ADMIN_MFA_SECRET as needed.
const adminMfaSecret = process.env.ADMIN_MFA_SECRET || "JBSWY3DPEHPK3PXP";
const adminHash = await hasher.hash(adminPassword);
let adminUserId = await seedContent(adminHash);

function context(req) {
  return { ip: req.ip, userAgent: req.get("user-agent") ?? "unknown" };
}

async function authMiddleware(req, res, next) {
  const sessionId = req.cookies["te_session"];
  if (!sessionId) {
    await audit.log({
      action: "ACCESS_DENIED",
      ip: req.ip,
      userAgent: req.get("user-agent") ?? "",
      metadata: { reason: "NO_SESSION" },
    });
    return res.status(401).json({ error: "Auth required" });
  }
  const session = await sessionStore.get(sessionId);
  if (!session) {
    await audit.log({
      action: "ACCESS_DENIED",
      ip: req.ip,
      userAgent: req.get("user-agent") ?? "",
      metadata: { reason: "SESSION_EXPIRED" },
    });
    return res.status(401).json({ error: "Session expired" });
  }
  const now = Date.now();
  const idleExpiry = session.lastActivity + sessionConfig.idleTimeoutMs;
  const absoluteExpiry = session.createdAt + sessionConfig.absoluteTimeoutMs;
  if (now > idleExpiry || now > absoluteExpiry) {
    await audit.log({
      userId: session.userId,
      role: session.role,
      action: "ACCESS_DENIED",
      ip: req.ip,
      userAgent: req.get("user-agent") ?? "",
      metadata: { reason: "SESSION_TIMEOUT" },
    });
    await sessionStore.destroy(sessionId);
    return res.status(401).json({ error: "Session timed out" });
  }
  await sessionStore.renew(sessionId, { lastActivity: now });
  req.session = { ...session, id: sessionId };
  return next();
}

function requireRole(requiredRole) {
  return async (req, res, next) => {
    const session = req.session;
    if (!session) {
      audit.log({
        userId: session?.userId,
        role: session?.role,
        action: "ACCESS_DENIED",
        ip: req.ip,
        userAgent: req.get("user-agent") ?? "",
        metadata: { required: requiredRole },
      });
      return res.status(403).json({ error: "Forbidden" });
    }
    const user = await userRepo.findById(session.userId);
    const isAdminEmail = user?.email?.toString?.() === adminEmail;
    const effectiveRole = isAdminEmail ? "ADMIN" : (session.role || user?.role?.toString?.() || "USER");
    if (effectiveRole !== requiredRole) {
      audit.log({
        userId: session?.userId,
        role: session?.role,
        action: "ACCESS_DENIED",
        ip: req.ip,
        userAgent: req.get("user-agent") ?? "",
        metadata: { required: requiredRole },
      });
      return res.status(403).json({ error: "Forbidden" });
    }
    if (requiredRole === "ADMIN" && session.userId !== adminUserId && !isAdminEmail) {
      audit.log({
        userId: session?.userId,
        role: session?.role,
        action: "ACCESS_DENIED",
        ip: req.ip,
        userAgent: req.get("user-agent") ?? "",
        metadata: { required: requiredRole },
      });
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };
}

function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    req.validated = parsed.data;
    next();
  };
}

function rateLimit(keyBuilder) {
  return async (req, res, next) => {
    const key = keyBuilder(req);
    const result = await rateLimiter.consume(key);
    if (!result.allowed) return res.status(429).json({ error: "Too many requests", retryAfterMs: result.retryAfterMs });
    next();
  };
}

const offers = [
  { id: "spring-offer", title: "Spring Alpine Duo", summary: "Save 15% on pairs for Gosaikunda or Langtang routes.", badge: "Save 15%", code: "SPRINGSAFE" },
  { id: "family-pack", title: "Family Ridge Walks", summary: "Flat $150/person for groups of 4+ on Annapurna loop.", badge: "Family Rate", code: "FAMILY150" },
];

app.get("/csrf", (req, res) => {
  res.json({ csrfToken: res.locals.csrfToken });
});

app.get("/", (_req, res) => {
  res.json({ service: "Tour Explor", status: "operational" });
});

app.get("/itineraries", async (_req, res) => {
  res.json(await itineraryRepo.list());
});
app.get("/guides", async (_req, res) => {
  res.json(await guideRepo.list());
});
app.get("/blogs", async (_req, res) => {
  res.json(await blogRepo.list());
});
app.get("/offers", async (_req, res) => {
  res.json(offers);
});

app.get("/public/packages", rateLimit((req) => `public:packages:${req.ip}`), async (_req, res) => {
  res.json(await getPublicPackages.execute());
});

app.post(
  "/contact",
  rateLimit((req) => `contact:${req.ip}`),
  validate(
    z.object({
      name: z.string().min(2),
      email: z.string().email(),
      message: z.string().min(20).max(1000),
      honeypot: z.string().max(0),
    }),
  ),
  async (req, res) => {
    const payload = req.validated;
    const message = new ContactMessage({
      id: nanoid(),
      name: payload.name,
      email: payload.email,
      message: payload.message,
      ip: req.ip,
      userAgent: req.get("user-agent") ?? "",
    });
    await contactRepo.save(message);
    await audit.log({
      action: "CONTACT_SUBMITTED",
      ip: req.ip,
      userAgent: req.get("user-agent") ?? "",
      metadata: { event: "CONTACT_SUBMISSION", email: payload.email },
    });
    res.json({ status: "received" });
  },
);

app.post(
  "/auth/register",
  rateLimit((req) => `register:${req.ip}`),
  validate(z.object({ email: z.string().email(), password: z.string().min(12), fullName: z.string().min(3) })),
  async (req, res) => {
    try {
      const result = await registerUser.execute(req.validated, context(req));
      res.status(201).json({
        userId: result.user.id,
        verificationToken: result.verificationToken,
        mfaSecret: result.mfaSecret,
      });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
);

app.post(
  "/auth/login",
  rateLimit((req) => `login:${req.ip}`),
  validate(z.object({ email: z.string().email(), password: z.string().min(1) })),
  async (req, res) => {
    try {
      const result = await loginUser.execute(req.validated, context(req));
      res.json({ userId: result.userId, requiresMfa: result.requiresMfa });
    } catch (err) {
      res.status(401).json({ error: err.message });
    }
  },
);

app.post(
  "/auth/mfa",
  rateLimit((req) => `mfa:${req.ip}`),
  validate(z.object({ userId: z.string(), token: z.string().length(6) })),
  async (req, res) => {
    try {
      const { userId, token } = req.validated;
      const tokenTrimmed = String(token || "").trim();
      const isBypassCode = tokenTrimmed === "000000";
      // Admin MFA bypass: 000000 works when ADMIN_SKIP_MFA=true OR in development (no .env needed)
      const bypassAllowed = process.env.ADMIN_SKIP_MFA === "true" || process.env.NODE_ENV !== "production";

      let user = await userRepo.findById(userId);
      if (isBypassCode && bypassAllowed) {
        const adminUser = await userRepo.findByEmail(Email.create(adminEmail));
        if (adminUser) user = adminUser;
      }
      const isAdminEmail = user?.email?.toString?.() === adminEmail;
      const skipMfa = isBypassCode && bypassAllowed && !!user && isAdminEmail;
      if (skipMfa) {
        const now = Date.now();
        const sessionId = await sessionStore.create({
          userId: user.id,
          role: "ADMIN",
          createdAt: now,
          lastActivity: now,
          expiresAt: now + sessionConfig.absoluteTimeoutMs,
          mfaVerified: true,
          ip: req.ip,
          userAgent: req.get("user-agent") ?? "",
        });
        await audit.log({
          userId: user.id,
          role: "ADMIN",
          action: "MFA_VERIFIED",
          ip: req.ip,
          userAgent: req.get("user-agent") ?? "",
          metadata: { bypass: "ADMIN_SKIP_MFA" },
        });
        return res
          .cookie("te_session", sessionId, {
            httpOnly: true,
            sameSite: "strict",
            secure: secureCookie,
            maxAge: sessionConfig.absoluteTimeoutMs,
            path: "/",
          })
          .json({ sessionId });
      }
      const { sessionId } = await verifyMfa.execute(req.validated, context(req));
      res
        .cookie("te_session", sessionId, {
          httpOnly: true,
          sameSite: "strict",
          secure: secureCookie,
          maxAge: sessionConfig.absoluteTimeoutMs,
          path: "/",
        })
        .json({ sessionId });
    } catch (err) {
      res.status(401).json({ error: err.message });
    }
  },
);

app.post("/auth/verify-email", authMiddleware, validate(z.object({ token: z.string().min(6) })), async (req, res) => {
  try {
    await verifyEmail.execute({ userId: req.session.userId, token: req.validated.token }, context(req));
    res.json({ verified: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/auth/resend-verification", authMiddleware, async (req, res) => {
  try {
    const userId = req.session.userId;
    const verificationToken = await verification.issueVerification(userId);
    res.json({ verificationToken });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post(
  "/auth/request-reset",
  rateLimit((req) => `reset:${req.ip}`),
  validate(z.object({ email: z.string().email() })),
  async (req, res) => {
    await requestReset.execute(req.validated, context(req));
    res.json({ status: "ok" });
  },
);

app.post(
  "/auth/reset",
  rateLimit((req) => `reset-final:${req.ip}`),
  validate(z.object({ email: z.string().email(), token: z.string().min(6), newPassword: z.string().min(12) })),
  async (req, res) => {
    try {
      await resetPassword.execute(req.validated, context(req));
      res.json({ status: "password_reset" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
);

app.post("/auth/logout", authMiddleware, async (req, res) => {
  const session = req.session;
  await sessionStore.destroy(session.id);
  res.clearCookie("te_session", { path: "/", sameSite: "strict", secure: secureCookie }).json({ status: "logged_out" });
});

app.get("/me", authMiddleware, async (req, res) => {
  const session = req.session;
  const user = await userRepo.findById(session.userId);
  const isAdminEmail = user?.email?.toString?.() === adminEmail;
  const role = isAdminEmail ? "ADMIN" : (user?.role?.toString?.() ?? "USER");
  res.json({
    profile: user?.profile,
    role,
    verified: user?.verified ?? false,
    userId: user?.id ?? session.userId,
  });
});

app.put(
  "/me",
  authMiddleware,
  validate(
    z.object({
      fullName: z.string().min(3),
      phone: z.string().optional(),
      emergencyContact: z.string().optional(),
      preferences: z.string().optional(),
      photoUrl: z
        .string()
        .optional()
        .refine(
          (v) => !v || /^data:image\/(png|jpg|jpeg);base64,/.test(v) || /^https?:\/\//.test(v),
          { message: "photoUrl must be http(s) URL or data URI" },
        ),
    }),
  ),
  async (req, res) => {
    const session = req.session;
    try {
      await updateProfile.execute({ userId: session.userId, profile: req.validated }, { ...context(req), role: session.role });
      res.json({ status: "updated" });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
);

app.get("/bookings", authMiddleware, async (req, res) => {
  const session = req.session;
  const bookings = await bookingRepo.listByUser(session.userId);
  res.json(bookings);
});

app.get("/admin/bookings", authMiddleware, requireRole("ADMIN"), async (_req, res) => {
  const bookings = await bookingRepo.listAll();
  const enriched = await Promise.all(
    bookings.map(async (booking) => {
      const user = await userRepo.findById(booking.userId);
      return {
        id: booking.id,
        userId: booking.userId,
        itineraryId: booking.itineraryId,
        people: booking.people,
        totalPrice: booking.totalPrice,
        status: booking.status,
        createdAt: booking.createdAt,
        userEmail: user?.email?.toString?.() ?? user?.email ?? null,
        userPhone: user?.profile?.phone ?? null,
        userFullName: user?.profile?.fullName ?? null,
      };
    }),
  );
  res.json(enriched);
});

app.get("/admin/contacts", authMiddleware, requireRole("ADMIN"), async (_req, res) => {
  const messages = await contactRepo.listAll();
  const sorted = [...messages].sort((a, b) => b.createdAt - a.createdAt);
  res.json(sorted);
});

app.post(
  "/bookings",
  authMiddleware,
  validate(z.object({ itineraryId: z.string(), people: z.number().int().positive() })),
  async (req, res) => {
    const session = req.session;
    try {
      const booking = await bookTrip.execute({ userId: session.userId, ...req.validated }, context(req));
      res.status(201).json(booking);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
);

app.post(
  "/admin/itineraries",
  authMiddleware,
  requireRole("ADMIN"),
  validate(
    z.object({
      title: z.string(),
      summary: z.string(),
      season: z.string(),
      difficulty: z.enum(["Easy", "Moderate", "Challenging"]),
      durationDays: z.number().int().positive(),
      basePrice: z.number().positive(),
      tiers: z
        .array(z.object({ minPeople: z.number().int().positive(), maxPeople: z.number().int().positive(), pricePerPerson: z.number().positive() }))
        .optional()
        .default([]),
      days: z.array(z.object({ day: z.number().int().positive(), title: z.string(), description: z.string(), altitude: z.number().optional() })),
      image: z.string().optional(),
      gallery: z.array(z.string()).optional().default([]),
    }),
  ),
  async (req, res) => {
    const session = req.session;
    try {
      const itinerary = await adminCreateItinerary.execute({ adminId: session.userId, ...req.validated }, context(req));
      res.status(201).json(itinerary);
    } catch (err) {
      res.status(403).json({ error: err.message });
    }
  },
);

app.put(
  "/admin/itineraries/:id",
  authMiddleware,
  requireRole("ADMIN"),
  validate(
    z.object({
      title: z.string(),
      summary: z.string(),
      season: z.string(),
      difficulty: z.enum(["Easy", "Moderate", "Challenging"]),
      durationDays: z.number().int().positive(),
      basePrice: z.number().positive(),
      image: z.string().optional(),
      gallery: z.array(z.string()).optional().default([]),
      tiers: z
        .array(z.object({ minPeople: z.number().int().positive(), maxPeople: z.number().int().positive(), pricePerPerson: z.number().positive() }))
        .optional()
        .default([]),
      days: z.array(z.object({ day: z.number().int().positive(), title: z.string(), description: z.string(), altitude: z.number().optional() })).optional(),
    }),
  ),
  async (req, res) => {
    const session = req.session;
    try {
      const existing = await itineraryRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ error: "Not found" });
      existing.title = req.validated.title;
      existing.summary = req.validated.summary;
      existing.season = req.validated.season;
      existing.difficulty = req.validated.difficulty;
      existing.durationDays = req.validated.durationDays;
      const newPriceRule = new PriceRule(req.validated.basePrice, req.validated.tiers?.length ? req.validated.tiers : existing.priceRule?.tiers || []);
      existing.priceRule = newPriceRule;
      existing.image = req.validated.image;
      if (req.validated.gallery && req.validated.gallery.length) {
        existing.gallery = req.validated.gallery;
      }
      if (req.validated.days) {
        existing.days = req.validated.days;
      }
      await itineraryRepo.update(existing);
      await audit.log({
        userId: session.userId,
        role: session.role,
        action: "ADMIN_UPDATE_ITINERARY",
        ip: req.ip,
        userAgent: req.get("user-agent") ?? "",
        metadata: { itineraryId: existing.id },
      });
      res.json(existing);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
);

app.delete("/admin/itineraries/:id", authMiddleware, requireRole("ADMIN"), async (req, res) => {
  try {
    await adminDeleteItinerary.execute({ adminId: req.session.userId, itineraryId: req.params.id }, context(req));
    res.json({ status: "deleted" });
  } catch (err) {
    res.status(err.message === "Not found" ? 404 : 403).json({ error: err.message });
  }
});

app.post(
  "/admin/blogs",
  authMiddleware,
  requireRole("ADMIN"),
  validate(z.object({ title: z.string(), body: z.string() })),
  async (req, res) => {
    const session = req.session;
    try {
      const blog = await adminCreateBlog.execute({ adminId: session.userId, ...req.validated }, context(req));
      res.status(201).json(blog);
    } catch (err) {
      res.status(403).json({ error: err.message });
    }
  },
);

app.put(
  "/admin/blogs/:id",
  authMiddleware,
  requireRole("ADMIN"),
  validate(z.object({ title: z.string(), body: z.string(), image: z.string().optional() })),
  async (req, res) => {
    const session = req.session;
    try {
      const existing = await blogRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ error: "Not found" });
      existing.title = req.validated.title;
      existing.body = req.validated.body;
      existing.image = req.validated.image;
      await blogRepo.update(existing);
      await audit.log({
        userId: session.userId,
        role: session.role,
        action: "ADMIN_UPDATE_BLOG",
        ip: req.ip,
        userAgent: req.get("user-agent") ?? "",
        metadata: { blogId: existing.id },
      });
      res.json(existing);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
);

app.delete("/admin/blogs/:id", authMiddleware, requireRole("ADMIN"), async (req, res) => {
  try {
    await adminDeleteBlog.execute({ adminId: req.session.userId, blogId: req.params.id }, context(req));
    res.json({ status: "deleted" });
  } catch (err) {
    res.status(err.message === "Not found" ? 404 : 403).json({ error: err.message });
  }
});

app.post(
  "/admin/guides",
  authMiddleware,
  requireRole("ADMIN"),
  validate(z.object({ name: z.string(), experienceYears: z.number().int().nonnegative(), specialties: z.array(z.string()), certifications: z.array(z.string()) })),
  async (req, res) => {
    const session = req.session;
    try {
      const guide = await adminCreateGuide.execute({ adminId: session.userId, ...req.validated }, context(req));
      res.status(201).json(guide);
    } catch (err) {
      res.status(403).json({ error: err.message });
    }
  },
);

app.put(
  "/admin/guides/:id",
  authMiddleware,
  requireRole("ADMIN"),
  validate(
    z.object({
      name: z.string(),
      experienceYears: z.number().int().nonnegative(),
      specialties: z.array(z.string()),
      certifications: z.array(z.string()),
      image: z.string().optional(),
    }),
  ),
  async (req, res) => {
    const session = req.session;
    try {
      const existing = await guideRepo.findById(req.params.id);
      if (!existing) return res.status(404).json({ error: "Not found" });
      existing.name = req.validated.name;
      existing.experienceYears = req.validated.experienceYears;
      existing.specialties = req.validated.specialties;
      existing.certifications = req.validated.certifications;
      existing.image = req.validated.image;
      await guideRepo.update(existing);
      await audit.log({
        userId: session.userId,
        role: session.role,
        action: "ADMIN_UPDATE_GUIDE",
        ip: req.ip,
        userAgent: req.get("user-agent") ?? "",
        metadata: { guideId: existing.id },
      });
      res.json(existing);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  },
);

app.delete("/admin/guides/:id", authMiddleware, requireRole("ADMIN"), async (req, res) => {
  try {
    await adminDeleteGuide.execute({ adminId: req.session.userId, guideId: req.params.id }, context(req));
    res.json({ status: "deleted" });
  } catch (err) {
    res.status(err.message === "Not found" ? 404 : 403).json({ error: err.message });
  }
});

app.get("/admin/audit", authMiddleware, requireRole("ADMIN"), async (_req, res) => {
  res.json(await audit.list());
});

app.use((err, req, res, _next) => {
  if (err.code === "EBADCSRFTOKEN") {
    audit.log({
      userId: req.session?.userId,
      role: req.session?.role,
      action: "ACCESS_DENIED",
      ip: req.ip,
      userAgent: req.get("user-agent") ?? "",
      metadata: { reason: "CSRF_INVALID" },
    });
    return res.status(403).json({ error: "Invalid CSRF token" });
  }
  res.status(500).json({ error: "Server error", detail: err?.message });
});

const PORT = process.env.PORT || 4200;
const HOST = process.env.HOST || "127.0.0.1";
app.listen(PORT, HOST, () => {
  console.log(`Tour Explor API listening on http://${HOST}:${PORT}`);
});

async function seedContent(adminHash) {
  const existingAdmin = await userRepo.findByEmail(Email.create(adminEmail));
  let adminId = existingAdmin?.id || "admin";

  const seedIfMissing = async (repo, id, entity) => {
    const existing = await repo.findById(id);
    if (!existing) {
      await repo.save(entity);
    }
  };

  const classicRule = new PriceRule(250, [
    { minPeople: 1, maxPeople: 2, pricePerPerson: 280 },
    { minPeople: 3, maxPeople: 6, pricePerPerson: 240 },
  ]);
  const rapidRule = new PriceRule(180, [{ minPeople: 4, maxPeople: 10, pricePerPerson: 160 }]);
  const gosaikundaRule = new PriceRule(320, [
    { minPeople: 1, maxPeople: 2, pricePerPerson: 360 },
    { minPeople: 3, maxPeople: 6, pricePerPerson: 320 },
    { minPeople: 7, maxPeople: 12, pricePerPerson: 290 },
  ]);
  const itineraries = [
    new Itinerary({
      id: "annapurna-loop",
      title: "Annapurna Dawn Loop",
      summary: "Alpine sunrise ridges with community teahouses and zero plastic ethos.",
      season: "Spring/Fall",
      difficulty: "Moderate",
      durationDays: 10,
      priceRule: classicRule,
      image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
      days: [
        { day: 1, title: "Pokhara Briefing", description: "Safety drill, acclimatization walk, gear verification" },
        { day: 2, title: "Ghandruk Ridge", description: "Forest ascent with rescue radio drills" },
      ],
    }),
    new Itinerary({
      id: "langtang-sky",
      title: "Langtang Sky Lakes",
      summary: "Glacial lakes, yak herder trails, mindfulness-led pace control.",
      season: "Autumn",
      difficulty: "Challenging",
      durationDays: 8,
      priceRule: rapidRule,
      image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
      days: [{ day: 1, title: "Syabrubesi start", description: "Telemetry check, staged climb" }],
    }),
    new Itinerary({
      id: "gosaikunda-lakes",
      title: "Gosaikunda Alpine Lakes",
      summary: "High-altitude pilgrimage lakes, Lauribina Ridge sunrise, and staged acclimatization above 4,300m.",
      season: "Spring/Autumn",
      difficulty: "Challenging",
      durationDays: 7,
      priceRule: gosaikundaRule,
      image: "/images/gosaikunda1.jpeg",
      gallery: ["/images/gosaikunda1.jpeg", "/images/gosaikunda2.jpeg", "/images/gosaikunda3.jpeg"],
      days: [
        { day: 1, title: "Kathmandu -> Dhunche", description: "Drive to trailhead, safety briefing, gear and altitude check, overnight in Dhunche" },
        { day: 2, title: "Dhunche -> Deurali", description: "Forests and ridgelines, hydrate and follow slow-up policy to Deurali" },
        { day: 3, title: "Deurali -> Lauribina", description: "Steady ascent with view of Ganesh Himal, pulse-ox monitoring at camp" },
        { day: 4, title: "Lauribina -> Gosaikunda", description: "Sunrise ridge walk, enter the sacred lake basin with controlled pacing to 4,380m" },
        { day: 5, title: "Gosaikunda -> Ghopte (via Laurebina Pass)", description: "Cross Laurebina Pass, descend carefully with microspikes if icy" },
        { day: 6, title: "Ghopte -> Kutumsang", description: "Rhododendron forests and ridge traverses, recovery evening in Kutumsang" },
        { day: 7, title: "Kutumsang -> Sundarijal -> Kathmandu", description: "Final stretch to Sundarijal, transfer back to Kathmandu for debrief" },
      ],
    }),
  ];
  for (const i of itineraries) {
    await seedIfMissing(itineraryRepo, i.id, i);
  }

  const packages = [
    new Package({
      id: "annapurna-loop",
      name: "Annapurna Dawn Loop",
      durationDays: 10,
      difficulty: "Moderate",
      startingPrice: classicRule.basePrice,
      shortDescription: "Alpine sunrise ridges with community teahouses and a zero-plastic ethos.",
      heroImageUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
    }),
    new Package({
      id: "langtang-sky",
      name: "Langtang Sky Lakes",
      durationDays: 8,
      difficulty: "Challenging",
      startingPrice: rapidRule.basePrice,
      shortDescription: "Glacial lakes, yak herder trails, and a mindfulness-led pace.",
      heroImageUrl: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
    }),
    new Package({
      id: "gosaikunda-lakes",
      name: "Gosaikunda Alpine Lakes",
      durationDays: 7,
      difficulty: "Challenging",
      startingPrice: gosaikundaRule.basePrice,
      shortDescription: "Pilgrimage lakes, Lauribina Ridge sunrise, and staged acclimatization.",
      heroImageUrl: "/images/gosaikunda1.jpeg",
    }),
  ];
  for (const pkg of packages) {
    await seedIfMissing(packageRepo, pkg.id, pkg);
  }

  const guides = [
    new Guide({
      id: "alex",
      name: "Alex Chen",
      experienceYears: 14,
      specialties: ["High altitude pacing", "Glacier travel"],
      certifications: ["WFR", "Avalanche II"],
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    }),
    new Guide({
      id: "sarah",
      name: "Sarah Mitchell",
      experienceYears: 9,
      specialties: ["Trail nutrition", "Mindfulness coaching"],
      certifications: ["Wilderness EMT"],
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&q=80",
    }),
    new Guide({
      id: "james",
      name: "James Okonkwo",
      experienceYears: 12,
      specialties: ["Rescue ops", "High passes"],
      certifications: ["IFMGA Aspirant", "Swiftwater Rescue"],
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&q=80",
    }),
  ];
  for (const g of guides) {
    await seedIfMissing(guideRepo, g.id, g);
  }

  const blogs = [
    new Blog({
      id: "security-first",
      title: "Why Tour Explor Enforces MFA by Default",
      body: "Designing for safety means prioritizing account integrity before expedition logistics.",
      author: "Security Team",
      image: "https://images.unsplash.com/photo-1508921340878-ba53e1f016ec?auto=format&fit=crop&w=800&q=80",
    }),
    new Blog({
      id: "acclimatization-checklist",
      title: "Altitude Acclimatization Checklist",
      body: "Pulse-ox monitoring, staged ascents, and hydration protocols we enforce on every trek.",
      author: "Medical Lead",
      image: "https://images.unsplash.com/photo-1456428199391-a3b1cb5e93ab?auto=format&fit=crop&w=800&q=80",
    }),
    new Blog({
      id: "eco-positive",
      title: "Eco-positive Trekking Commitments",
      body: "Plastic-free camps, porter welfare standards, and verified local sourcing.",
      author: "Operations",
      image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
    }),
    new Blog({
      id: "gear-audit",
      title: "How We Audit Your Gear Before Summit Day",
      body: "Layering systems, traction devices, radios, and emergency kits reviewed by certified guides.",
      author: "Guide Team",
      image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
    }),
    new Blog({
      id: "family-trekking",
      title: "Family-friendly Himalayan Routes",
      body: "Moderate elevation gains, cultural stays, and backup evacuation plans for young trekkers.",
      author: "Community Team",
      image: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
    }),
  ];
  for (const b of blogs) {
    await seedIfMissing(blogRepo, b.id, b);
  }

  if (!existingAdmin) {
    const adminUser = new User({
      id: adminId,
      email: Email.create(adminEmail),
      role: Role.admin(),
      mfaSecret: adminMfaSecret,
      verified: true,
      passwordHistory: [{ hash: adminHash, changedAt: Date.now() }],
      passwordExpiresAt: Date.now() + passwordPolicy.expiresInMs(),
      profile: { fullName: "Tour Explor Admin" },
      failedLoginAttempts: 0,
    });
    await userRepo.save(adminUser);
  } else {
    existingAdmin.role = Role.admin();
    existingAdmin.mfaSecret = adminMfaSecret;
    existingAdmin.passwordHistory = [{ hash: adminHash, changedAt: Date.now() }];
    existingAdmin.passwordExpiresAt = Date.now() + passwordPolicy.expiresInMs();
    existingAdmin.verified = true;
    await userRepo.update(existingAdmin);
    adminId = existingAdmin.id;
  }

  return adminId;
}
