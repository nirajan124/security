# Tour Explore – Security Documentation

---

## TABLE OF CONTENTS

1. Table of Abbreviations
2. Introduction & System Design  
   - 2.1 Introduction  
   - 2.2 Layout of the System  
3. Software and Technology Stack  
   - 3.1 Frontend Technologies  
   - 3.2 Backend Technologies  
   - 3.3 Deployment and Configuration Security  
4. Security by Design Principles  
5. Security Features  
6. Securing Tour Explore  
   - E1) Security of Passwords  
   - E2) Audit Trail  
   - E3) Authentication and Role-Based Access Control  
   - E4) Session Management and CSRF Protection  
   - E5) Encrypted Information Storage  
   - E6) Supplementary Security Strategies  
7. Audit and Inspections of Internal Security  
8. Proof of Concept Demonstration  
9. Conclusion and Future Work  
10. References  

---

## Table of Abbreviations

| Abbreviation | Meaning |
|--------------|---------|
| MFA         | Multi-Factor Authentication |
| TOTP        | Time-based One-Time Password |
| RBAC        | Role-Based Access Control |
| CSRF        | Cross-Site Request Forgery |
| XSS         | Cross-Site Scripting |
| API         | Application Programming Interface |
| SPA         | Single-Page Application |
| KDF         | Key Derivation Function |
| AES-GCM     | Advanced Encryption Standard – Galois/Counter Mode |
| OWASP       | Open Web Application Security Project |

---

## 1. Introduction & System Design

### 1.1 Introduction

Web applications that offer user accounts and booking flows are exposed to threats such as credential stuffing, brute-force logins, session hijacking, and privilege escalation. These risks increase when systems expose public endpoints and support authenticated transactions and admin actions. To remain secure, web applications must be designed from the start to preserve confidentiality, integrity, and availability in access control.

**Tour Explore** is a tour and experience booking platform built with a security-first approach. The application lets unauthenticated users browse tours, itineraries, guides, blogs, and offers. Booking and administrative actions are limited to authenticated and authorized users; admin users have additional privileges to manage content, review contacts, manage bookings, and view system audit activity.

Security is built into the development lifecycle from the beginning. Strong authentication, enforced password policies, and **multi-factor authentication (MFA)**—including **QR code setup for Google Authenticator**—add multiple layers of protection. Passwords are hashed with a memory-hard key derivation function; role-based access control restricts privileged operations; and rate limiting, session management, and CSRF protection reduce the impact of common web attacks. User profile data is protected through encryption, with accountability and traceability via audit logging.

Overall, Tour Explore applies security-by-design and layered defences to deliver a robust, maintainable web application and a practical basis for secure application development.

### 1.2 Layout of the System

Tour Explore uses a **clean architecture** model with four logical layers: presentation, application, domain, and infrastructure. This separation reduces coupling and limits the impact of security issues.

- **Presentation layer:** A single-page application (SPA) built with **React** and **Vite** for user interaction and secure communication with the backend APIs. The **UI has been updated** for clarity and usability, and **QR code integration** allows users to enrol MFA easily with Google Authenticator or other TOTP apps.

- **Application layer:** Use-case driven logic for authentication, booking, and management actions (e.g. LoginUser, RegisterUser, VerifyMfa, BookTrip, AdminCreateItinerary).

- **Domain layer:** Framework- and database-agnostic definitions of core entities: User, Booking, Package, Guide, Blog, Itinerary, ContactMessage, AuditLog, and value objects such as Email, PasswordPolicy, Price, Role.

- **Infrastructure layer:** Implementations for persistence (in-memory and MongoDB), encryption (AES-256-GCM), session and verification stores, MFA (Speakeasy TOTP), password hashing, and audit logging.

Public API endpoints expose only non-sensitive data needed for browsing. All other endpoints require authenticated sessions and role-based access, supporting the principle of least privilege and a clear security posture.

---

## 2. Software and Technology Stack

### 2.1 Frontend Technologies

The frontend is implemented as a **single-page application** with **React** and **Vite**. React’s component-based structure supports modular development and reduces duplication. The interface is designed for clarity and accessibility, with consistent navigation, readable typography (e.g. DM Sans, Outfit), and a coherent colour scheme.

**Security-related aspects:**

- React’s default escaping helps mitigate cross-site scripting (XSS) by preventing untrusted data from being executed as code.
- Dynamic content from public APIs is sanitized before rendering (e.g. stripping `<` and `>` where appropriate).
- **QR code for MFA:** After registration, users are shown a **QR code** (generated with `qrcode.react`) that encodes the TOTP secret in the standard `otpauth://totp/...` format. Users can scan it with **Google Authenticator** or any TOTP-compatible app to complete MFA setup.

### 2.2 Backend Technologies

The backend is built with **Node.js** and **Express**. Express middlewares provide layered security: authentication and authorization checks, rate limiting, and CSRF protection. The application can use **in-memory storage** for development or **MongoDB** for production; sensitive profile fields can be encrypted before persistence. MFA is implemented with **Speakeasy** (TOTP); password hashing uses a memory-hard KDF with configurable policy (length, complexity, history, expiration).

### 2.3 Deployment and Configuration Security

Sensitive and critical configuration (e.g. encryption keys, session secrets, MFA secrets, database URIs) is kept in **environment variables**, not in source code. Session cookies use **HttpOnly** and **SameSite=strict**; the **Secure** flag is set when HTTPS is used. These settings help mitigate session hijacking and CSRF.

**Table 1: Technology Stack and Associated Security Purpose**

| Technology / Component | Security Purpose |
|------------------------|------------------|
| React + Vite           | SPA with XSS-aware rendering; fast, auditable build |
| qrcode.react           | QR code for secure MFA enrolment (Google Authenticator) |
| Node.js + Express      | Server-side validation, middleware-based security |
| Helmet                 | Secure HTTP headers |
| csurf                  | CSRF token validation for state-changing requests |
| Speakeasy              | TOTP-based MFA (e.g. Google Authenticator) |
| Scrypt / Argon2        | Memory-hard password hashing |
| AES-256-GCM            | Encryption of sensitive data at rest |
| MongoDB (optional)     | Persistent storage with encrypted sensitive fields |
| Environment variables  | Secrets and configuration outside source control |

---

## 3. Security by Design Principles

Security is treated as a core design requirement from the start and in every design decision. The approach follows:

- **Least privilege:** Users and roles get only the access needed for their function.
- **Defence in depth:** Multiple controls (password policy, MFA, sessions, RBAC, rate limits, audit) protect against single-point failure.
- **Secure by default:** Strong defaults (e.g. password policy, session timeouts, secure cookies) unless explicitly overridden for a controlled environment.

Clean architecture keeps infrastructure separate from business logic so that security policies (e.g. hashing, encryption, session checks) are enforced in a few well-defined places rather than scattered across the UI.

---

## 4. Security Features

Tour Explore implements the following security features:

- Password policies: hashing with memory-hard KDF, password history, and expiration (e.g. 90 days).
- Bookings require multi-factor authentication (TOTP); **QR code** simplifies setup with Google Authenticator.
- Administrative functions are restricted by role (e.g. ADMIN-only routes).
- Session cookies are HttpOnly, SameSite=strict, and Secure when applicable; sessions expire (idle and absolute).
- CSRF tokens protect state-changing requests.
- Authentication and public endpoints are rate-limited; progressive lockout after repeated failures.
- Sensitive profile information can be stored encrypted (AES-256-GCM).
- User and admin actions are audited and logged.
- Input is validated and sanitized before use (e.g. Zod on backend, sanitization on frontend).

**Table 2: Implemented Security Features Checklist**

| Feature                          | Implemented |
|----------------------------------|-------------|
| Password hashing (KDF)            | Yes         |
| Password history & expiration    | Yes         |
| MFA (TOTP) + QR code             | Yes         |
| Role-based access control        | Yes         |
| Secure session cookies           | Yes         |
| Session expiration               | Yes         |
| CSRF protection                  | Yes         |
| Rate limiting                    | Yes         |
| Encrypted sensitive storage      | Yes (ready) |
| Audit logging                    | Yes         |
| Input validation & sanitization   | Yes         |

---

## 5. Securing Tour Explore

### E1) Security of Passwords

User passwords are hashed using a **memory-hard key derivation function** (scrypt with strong parameters: N=2^14, r=8, p=1), with a **per-password random salt**. This design resists GPU-based brute-force attacks by increasing memory and CPU cost.

In addition:

- **Strict password complexity:** Minimum length (e.g. 12 characters), with uppercase, lowercase, digit, and symbol required (configurable via `PasswordPolicy`).
- **Password history:** Recently used passwords are blocked on reset (e.g. last 5).
- **Password expiration:** Credentials expire (e.g. 90 days); users must rotate before continuing to use the account.

**[INSERT SCREENSHOT 1: Registration / sign-up form showing password requirements (e.g. “12+ chars, A-Z, a-z, 0-9, symbol”).]**  
*Suggested caption: Sign-up form with enforced password policy.*

---

### E2) Audit Trail

The application maintains **audit logs** for security-sensitive events, including:

- Login attempts (success and failure)
- MFA-verified logins
- Profile creation and updates
- Administrative content changes (itineraries, guides, blogs, etc.)
- Access denied (e.g. unauthorized admin access)

Each entry typically includes timestamp, user identifier, action type, and relevant metadata. Administrators can view audit logs from the admin dashboard.

**[INSERT SCREENSHOT 2: Admin dashboard – Audit Logs section showing sample entries (action, user ID, date/time).]**  
*Suggested caption: Audit trail in the admin panel.*

---

### E3) Authentication and Role-Based Access Control

Users authenticate with **email and password**, then complete **MFA (TOTP)** for sensitive actions (e.g. before booking). **QR code** enrolment is provided so users can add “Tour Explore” (or “Tour Explor”) to **Google Authenticator** or another TOTP app in one scan.

Administrative routes are restricted to users with the **ADMIN** role. Middleware enforces authorization; privilege escalation and unauthorized access are blocked and can be logged (e.g. ACCESS_DENIED in the audit trail).

**[INSERT SCREENSHOT 3: Login page with email/password fields and MFA token input.]**  
*Suggested caption: Login flow with MFA step.*

**[INSERT SCREENSHOT 4: MFA setup modal showing QR code for Google Authenticator and optional manual secret.]**  
*Suggested caption: QR code for Google Authenticator during MFA setup (post-registration).*

---

### E4) Session Management and CSRF Protection

Sessions are **server-side** and bound to **HttpOnly cookies**. Session expiration is enforced (e.g. 15 minutes idle, 8 hours absolute) to reduce the window for misuse. On MFA success, the session is established or rotated and the cookie is set with secure attributes.

**CSRF protection** is implemented using tokens (e.g. via `csurf`). State-changing requests must include a valid CSRF token, which ties the request to a trusted client session.

**[INSERT SCREENSHOT 5: Browser DevTools – Application/Storage tab showing session cookie with HttpOnly, SameSite, and (if HTTPS) Secure attributes.]**  
*Suggested caption: Session cookie security attributes.*

---

### E5) Encrypted Information Storage

Sensitive user profile fields are encrypted (e.g. using **AES-256-GCM**) before being stored. A symmetric key is derived from a secret held in an environment variable, so plaintext is not stored in the database. If the database is exposed, sensitive data remains protected without the application’s encryption key. Keys are managed via environment variables and are not committed to source control.

---

### E6) Supplementary Security Strategies

Additional safeguards include:

- **Rate limiting** on authentication, registration, and contact endpoints to reduce brute-force and abuse.
- **Progressive lockout** after repeated failed logins (e.g. 5 failures).
- Public APIs expose only the **minimal fields** needed for browsing.
- The **contact form** includes a honeypot field and minimum message length to filter automated spam.

**Table 3: Threats and Mitigations Mapping**

| Threat / Risk              | Mitigation(s)                                      |
|---------------------------|----------------------------------------------------|
| Credential stuffing       | Strong password policy, MFA, rate limiting         |
| Brute-force login         | Rate limiting, lockout, MFA                        |
| Session hijacking         | HttpOnly, Secure, SameSite cookies; timeouts       |
| CSRF                      | CSRF tokens on state-changing requests            |
| Privilege escalation      | RBAC, admin-only routes, audit logging            |
| Data exposure             | Encryption at rest, minimal API responses         |
| Automated spam / bots     | Honeypot, validation, rate limiting on contact    |

---

## 6. Audit and Inspections of Internal Security

Internal security was tested to find and address weaknesses. Tests included:

- **Repeated login failures** – lockout and rate limiting behaviour.
- **Requests without valid CSRF token** – rejection of state-changing operations.
- **Unauthorized access to admin routes** – 403 and audit log entries (e.g. ACCESS_DENIED).
- **Excessive requests** to public or auth endpoints – rate limiting and appropriate responses.

Findings were addressed through stricter validation, middleware enforcement, and rate limiting. Audit logs were reviewed to confirm that security-relevant events (logins, MFA, profile updates, admin actions, access denied) are recorded and traceable.

**Table 4: Logged Security Events in Tour Explore**

| Event Type        | Logged | Example Metadata / Notes        |
|-------------------|--------|----------------------------------|
| Login success     | Yes    | User ID, timestamp              |
| Login failure     | Yes    | Identifier, reason               |
| MFA success/fail  | Yes    | User ID, outcome                 |
| Profile update    | Yes    | User ID, fields changed         |
| Admin CRUD        | Yes    | Admin ID, resource, action       |
| Access denied      | Yes    | User ID, route, role             |
| Booking           | Yes    | User ID, itinerary, amount       |

---

## 7. Proof of Concept Demonstration

A **proof of concept demonstration** can cover:

1. **Secure registration** – password policy, email verification, and MFA setup with **QR code** (Google Authenticator).
2. **Login and MFA** – email/password then TOTP code; session cookie issued on success.
3. **Role-based access** – admin panel and routes only for ADMIN; USER gets 403 and audit entry.
4. **Audit trail** – performing actions and showing corresponding entries in the admin audit view.
5. **Booking flow** – requirement for verified account and MFA before confirming a booking.

**[INSERT SCREENSHOT 6: Homepage / landing page of Tour Explore.]**  
*Suggested caption: Tour Explore homepage.*

**[INSERT SCREENSHOT 7: Admin panel overview (e.g. Overview or Bookings/Contacts/Itineraries).]**  
*Suggested caption: Admin dashboard.*

**Optional:** Add a **YouTube link** to a short screen recording of the above flows, and a **GitHub or project repository link** if the code is published.

---

## 8. Conclusion and Future Work

Tour Explore shows how a web application can be built with **security by design**, focusing on confidentiality, integrity, and availability. It uses layered defences—password policy, MFA with **QR code for Google Authenticator**, RBAC, secure sessions, CSRF protection, rate limiting, encryption, and audit logging—to resist common web threats.

**Enhancements for the future could include:**

- Integration of third-party payment gateways with PCI-aware handling.
- Automated security testing in CI/CD (e.g. OWASP ZAP, dependency checks).
- Stronger anomaly detection for suspicious login or booking patterns.
- Optional support for WebAuthn / passkeys alongside or instead of TOTP.

---

## 9. References

- OWASP Foundation (2021) *OWASP Top Ten Web Application Security Risks*. Available at: https://owasp.org/www-project-top-ten/
- PortSwigger (2023) *Cross-Site Request Forgery (CSRF)*. Web Security Academy. Available at: https://portswigger.net/web-security/csrf
- PortSwigger (2023) *Cross-Site Scripting (XSS)*. Web Security Academy. Available at: https://portswigger.net/web-security/cross-site-scripting
- Argon2 / RFC 9106 (2021) *Argon2: The Memory-Hard Function for Password Hashing and Other Applications*. Available at: https://www.rfc-editor.org/rfc/rfc9106.html
- OWASP Foundation (2022) *Authentication Cheat Sheet*. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP Foundation (2022) *Session Management Cheat Sheet*. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP Foundation (2022) *Access Control Cheat Sheet*. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Access_Control_Cheat_Sheet.html

---

## Appendix A: Screenshot Guide

Use this guide to capture and insert the screenshots referenced in the document.

| # | Where to capture | What to show | File suggestion |
|---|------------------|--------------|------------------|
| 1 | **Sign-up page** (`/signup` or `/auth`) | Full sign-up form with password requirements visible (e.g. “12+ chars, A-Z, a-z, 0-9, symbol”) | `screenshot-01-signup-password-policy.png` |
| 2 | **Admin panel** → Audit Logs | Audit log list with at least a few entries (action, user ID, date/time) | `screenshot-02-audit-trail.png` |
| 3 | **Login page** (`/login`) | Login form with email, password, and MFA token field (after first login step) | `screenshot-03-login-mfa.png` |
| 4 | **MFA setup modal** (after new user sign-up) | Modal with QR code for Google Authenticator and optional manual secret | `screenshot-04-qr-code-google-authenticator.png` |
| 5 | **Browser DevTools** → Application → Cookies | Session cookie (`te_session` or similar) with HttpOnly, SameSite, Secure (if HTTPS) | `screenshot-05-session-cookie.png` |
| 6 | **Homepage** (`/`) | Full landing page / hero and navigation | `screenshot-06-homepage.png` |
| 7 | **Admin panel** (`/admin`) | Overview or any admin section (Bookings, Contacts, Itineraries, etc.) | `screenshot-07-admin-dashboard.png` |

**How to add screenshots to this document**

1. Save each image in a folder (e.g. `docs/screenshots/`).
2. In the Markdown file, replace each `[INSERT SCREENSHOT N: ...]` line with:
   ```markdown
   ![Caption](screenshots/screenshot-0N-description.png)
   ```
3. To export to PDF: use a Markdown-to-PDF tool (e.g. Pandoc, VS Code “Markdown PDF” extension) or paste the content into Word/Google Docs and insert the images, then export as PDF.

---

*End of document.*
