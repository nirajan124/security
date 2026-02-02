# Tour Explor

Secure, clean-architecture tour and experience booking website. MFA-first authentication, RBAC, audited admin actions, and rate-limited contact intake. Curated tours worldwide—from mountain treks to cultural experiences.

## Structure (Clean Architecture)
- `frontend/` – Public landing UI (Open Sans, forest palette) with secure contact form.
- `backend/src/domain/` – Entities and value objects (User, Itinerary, Booking, Guide, Blog, AuditLog).
- `backend/src/application/` – Use cases + ports (repositories, MFA, mail, crypto, sessions).
- `backend/src/infrastructure/` – In-memory adapters (persistence, security, audit, mail).
- `backend/src/index.js` – Presentation layer (Express controllers, validation, rate limits, session guards).

## Security Defaults
- Argon2id password hashing; policy: 12+ chars, mixed case, digit, symbol; history=5; 90-day expiry.
- MFA via TOTP; email verification required before booking.
- Rate limits per IP/account; lockout after repeated failures; honeypot on contact form.
- HttpOnly, SameSite=strict, Secure cookies; idle + absolute session timeouts; audit logging for sensitive events.
- AES-256-GCM encryption helper ready for sensitive fields when persistence is added.

## Running
Dependencies are listed in `backend/package.json`. From `backend/`, install (`npm install`), then `npm run dev` (plain Node via `server.js`). The API seeds demo itineraries/guides/blogs and an admin account.

### Quick start (local dev)
1) Backend: `cd backend && npm install && npm run dev`
2) Frontend: `cd frontend && npm install && npm run dev`
3) Visit `http://localhost:5173`

### MongoDB (optional)
- Set `MONGO_URI` (and optionally `MONGO_DB`) to use MongoDB instead of in-memory stores. On start, the app connects and repositories/sessions/verifications/audit logs persist to Mongo.
- If `MONGO_URI` is unset, the app falls back to in-memory (non-persistent) storage.

Frontend now uses Vite + React (`frontend/`). Run `npm install` then `npm run dev` to start the client (proxy targets http://127.0.0.1:4200 API).

### Environment files
- Backend: `backend/.env.example`
- Frontend: `frontend/.env.example`

### Tests
From `backend/`, run:
```
npm test
```

## Admin login (demo)
- Email: `nirajan20@gmail.com`
- Password: `Admin!23456789` (override via `ADMIN_PASSWORD` env before start to rotate; meets policy)
- MFA secret (TOTP): `JBSWY3DPEHPK3PXP` (override via `ADMIN_MFA_SECRET`)
Login flow: POST `/auth/login` then `/auth/mfa` with the TOTP token; cookie `te_session` is issued on success.

### How to open the admin panel (easiest: skip MFA)
1. **Backend**: In `backend/` create or edit `.env` and add: `ADMIN_SKIP_MFA=true`
2. **Restart the backend** so it loads the new env.
3. **Frontend**: Go to `http://localhost:5173/login`
4. Log in with **nirajan20@gmail.com** and password **Admin!23456789**
5. When asked for **MFA Token**, enter **000000** (six zeros) and submit.
6. You should be logged in. Click **ADMIN** in the top menu or go to `http://localhost:5173/admin`

### Using real MFA for admin
Add the TOTP secret `JBSWY3DPEHPK3PXP` to an authenticator app (e.g. Google Authenticator) as "Tour Explor Admin", then use the 6-digit code when prompted. Do not set `ADMIN_SKIP_MFA=true` in production.

## Documentation
- `SECURITY_TESTING.md` – Checklist, known vulnerabilities, demo flow.
- `COMMIT_PLAN.md` – Suggested 50+ commit breakdown reflecting security work.
- `docs/AUTH_FLOW.md` – Registration/login/verification steps.
- `docs/ENVIRONMENT.md` – Environment variables overview.
- `docs/MONGO_COMPASS.md` – How to connect with MongoDB Compass.
